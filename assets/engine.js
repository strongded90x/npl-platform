/* ============================================================
   NPL MONITORING PLATFORM — движок симуляции (engine)
   Детерминированный, посуточный, событийный. window.ENGINE.

   Модель основана на НИЗОМ ЦБ: помимо процесса взыскания (NPL,
   90+ дней) движок моделирует ПОТЕНЦИАЛЬНО проблемные кредиты
   (IFRS-9 stage 1/2/3), здоровье заёмщиков, реструктуризацию,
   отраслевые шоки и считает надзорные KPI в реальном времени.

   Загружается ПОСЛЕ data.js и ДО app.js.
   ============================================================ */
(function () {
  'use strict';
  const DB = window.DB;
  const { NOW, STAGES, SIDX, BANKS, REGIONS, LOANS, PROPERTIES, AUCTION_LOTS, PROP_TYPES, PASSPORT_FIELDS, SECTORS } = DB;

  /* ---------------- константы ---------------- */
  const DAY_MS = 86400000;
  const LOG_CAP = 500;
  const HIST_CAP = 90;
  const MAX_TICKS_PER_FRAME = 40;
  const ENGINE_SEED = 20260613;     // отличается от seed data.js (20260612)
  const MAX_REPLAY = 4000;
  const CLOSED_CAP = 600;           // окно недавно закрытых кредитов в памяти (защита от роста)
  const TARGET_S1 = 716, TARGET_S2 = 182;   // популяция «здоровых» / «под наблюдением»
  const HIST_KEYS = ['npl.ratioValue', 'stage2.share', 'coverage.ratio', 'recovery.rate', 'cure.rate', 'concentration.hhi', 'restruct.successRate'];

  /* ---------------- ГПСЧ / утилиты ---------------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(a, b) {
    let h = (a ^ 0x9E3779B9) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0;
    h = Math.imul(h ^ b, 0xC2B2AE35) >>> 0;
    return (h ^ (h >>> 13)) >>> 0;
  }
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  const sgn = (x) => x > 0 ? 1 : x < 0 ? -1 : 0;
  const RI = (r, min, max) => Math.floor(r() * (max - min + 1)) + min;
  const PICK = (r, arr) => arr[Math.floor(r() * arr.length)];
  const stepRng = (day) => mulberry32(hash2(ENGINE_SEED, day));
  const dayToDate = (d) => new Date(world.meta.epoch + d * DAY_MS);

  /* отраслевые базовые уровни здоровья / риска */
  const SECTOR_BASELINE = {}, SECTOR_RISK = {}, SECTOR_LABEL = {};
  SECTORS.forEach(s => {
    SECTOR_BASELINE[s.id] = clamp(Math.round(82 - s.baseRisk * 48), 42, 78);
    SECTOR_RISK[s.id] = s.baseRisk;
    SECTOR_LABEL[s.id] = s.label;
  });
  function pickSector(r) {
    let x = r();
    for (const s of SECTORS) { if (x < s.weight) return s.id; x -= s.weight; }
    return SECTORS[0].id;
  }

  /* пулы имён для новых заёмщиков */
  const SURNAMES = ['Каримов', 'Рахимов', 'Усманов', 'Ахмедов', 'Юлдашев', 'Назаров', 'Исмаилов',
    'Турсунов', 'Абдуллаев', 'Хасанов', 'Мирзаев', 'Шарипов', 'Эргашев', 'Саидов', 'Холматов',
    'Камилов', 'Рустамов', 'Алимов', 'Бекмуродов', 'Тошпулатов'];
  const INITIALS = ['А.', 'Б.', 'Д.', 'Ж.', 'З.', 'И.', 'К.', 'М.', 'Н.', 'О.', 'Р.', 'С.', 'Т.', 'У.', 'Ф.', 'Х.', 'Ш.', 'Э.'];
  const FIRM_FORMS = ['ООО', 'ЧП', 'АО', 'СП ООО', 'ФХ'];
  const FIRM_NAMES = ['Agro Invest', 'Buxoro Textile', 'Zarafshon Logistics', 'Samarkand Plaza', 'Mega Build',
    'Oltin Don', 'Fergana Fruits', 'Turon Metall', 'Silk Road Trade', 'Chust Mebel', 'Navoi Energo',
    'Andijon Agro', 'Imkon Servis', 'Baraka Savdo', 'Yangi Qurilish', 'Orzu Tekstil', 'Nur Klaster',
    'Istiqbol Trans', 'Diyor Paxta', 'Vodiy Parranda', 'Sement Invest', 'Olmos Plast', 'Marokand Sut', 'Temur Stroy'];
  const makeName = (r, type) => type === 'fiz'
    ? PICK(r, SURNAMES) + ' ' + PICK(r, INITIALS) + ' ' + PICK(r, INITIALS)
    : PICK(r, FIRM_FORMS) + ' «' + PICK(r, FIRM_NAMES) + '»';

  /* ---------------- состояние мира ---------------- */
  const ZERO_STATS = {
    defaults: 0, ewHits: 0, ewTotal: 0, curesS2toS1: 0,
    closedTotal: 0, recoveredTotal: 0, closedAmtTotal: 0, curedTotal: 0, resolveSum: 0, resolveN: 0
  };
  const world = {
    meta: { seed: ENGINE_SEED, epoch: NOW.getTime(), day: 0, version: 3, genesisHash: 0 },
    borrowers: {}, preNpl: {}, npl: {}, restruct: {},
    macro: { shock: {} },
    log: [], seq: 0, kpi: null, prevKpi: null, hist: {},
    nextLoanNo: 0, nextBorrowerNo: 0, nextRstNo: 0, nextPropNo: 0, nextLotNo: 0,
    closedQueue: [], redefaultCount: {}, stats: Object.assign({}, ZERO_STATS)
  };

  /* снимок исходного seed (для reset) — захватываем до любых мутаций */
  const SEED_LOANS = structuredClone(LOANS);
  const SEED_PROPS = structuredClone(PROPERTIES);
  const SEED_LOTS = structuredClone(AUCTION_LOTS);

  /* ---------------- риск-расчёты (IFRS-9 / ECL) ---------------- */
  function pdFromHealth(h, dscr, sectorRisk, ccr) {
    const w = (100 - h) / 100;
    return clamp(0.004 + 0.45 * (1 - clamp(dscr / 2, 0, 1)) * w + 0.20 * w * w
      + 0.04 * sectorRisk - 0.03 * (ccr > 1 ? 1 : 0), 0.002, 0.97);
  }
  const lgdFrom = (ccr) => clamp(0.85 - 0.55 * Math.min(ccr, 1), 0.10, 0.85);

  function recomputeRisk(l, b) {
    l.ead = l.amount;
    l.ccr = l.collateralValue / l.ead;
    l.pd = pdFromHealth(b.health, b.dscr, SECTOR_RISK[l.sector] || 0.25, l.ccr);
    l.lgd = lgdFrom(l.ccr);
    l.ecl = l.ead * l.pd * l.lgd;
    const floor = l.ifrsStage === 3 ? 0.45 * l.ead
      : l.ifrsStage === 2 ? 0.10 * l.ead : 0.01 * l.ead;
    l.provision = Math.max(l.ecl, floor);
    l.coverage = l.provision / l.ead;
  }
  function ratingOf(l) {
    if (l.dpd >= 90 || l.pd >= 0.5) return 'red';
    if (l.dpd >= 31 || l.pd >= 0.2) return 'amber';
    if (l.dpd >= 1 || l.sicr) return 'yellow';
    return 'green';
  }
  const dpdBucketOf = (d) => d >= 90 ? '90+' : d >= 60 ? '60-89' : d >= 30 ? '30-59' : d >= 1 ? '1-29' : '0';
  function slaOverEng(l) {
    const st = STAGES[l.stageIdx];
    return st && st.sla > 0 && l.daysInStage > st.sla ? l.daysInStage - st.sla : 0;
  }

  /* ---------------- генезис ---------------- */
  function restoreSeedArrays() {
    LOANS.length = 0; structuredClone(SEED_LOANS).forEach(l => LOANS.push(l));
    PROPERTIES.length = 0; structuredClone(SEED_PROPS).forEach(p => PROPERTIES.push(p));
    AUCTION_LOTS.length = 0; structuredClone(SEED_LOTS).forEach(x => AUCTION_LOTS.push(x));
  }

  function buildGenesis() {
    restoreSeedArrays();
    world.borrowers = {}; world.preNpl = {}; world.npl = {}; world.restruct = {};
    world.macro = { shock: {} };
    world.log = []; world.seq = 0; world.kpi = null; world.prevKpi = null; world.hist = {};
    world.nextLoanNo = 0; world.nextBorrowerNo = 0; world.nextRstNo = 0;
    world.nextPropNo = PROPERTIES.length; world.nextLotNo = AUCTION_LOTS.length;
    world.closedQueue = []; world.redefaultCount = {};
    world.stats = Object.assign({}, ZERO_STATS);
    world.meta.day = 0;

    const r = mulberry32(ENGINE_SEED);

    /* 1. существующие NPL (stage-3) — расширяем на месте + создаём заёмщиков */
    const base = [...LOANS].sort((a, b) => a.id < b.id ? -1 : 1);
    base.forEach(l => {
      const bId = 'BR-' + String(++world.nextBorrowerNo).padStart(4, '0');
      const sector = pickSector(r);
      const isClosed = l.stageId === 'closed';
      const baseline = RI(r, 22, 44);
      const health = isClosed ? RI(r, 35, 68) : RI(r, 6, 42);
      const b = {
        id: bId, name: l.borrower, type: l.type, sector, region: l.region, baseline,
        isStateOwned: (r() < 0.16 && ['agro', 'energy', 'construction'].includes(sector)) || r() < 0.05,
        health, dscr: clamp(0.6 + health / 45, 0.2, 3), dscrTrend: 0,
        currentRatio: 0.8 + r() * 0.6, leverage: 2 + r() * 4,
        pd12m: 0, trend: 0, cashflowTrend: 'down', onWatch: false,
        loanIds: [l.id], _prevDscr: 0.6 + health / 45
      };
      world.borrowers[bId] = b;
      l.borrowerId = bId; l.sector = sector;
      l.ifrsStage = 3; l.sicr = true; l.watchRating = 'red';
      l.dpd = l.overdueDays || 90; l.maxDpd = l.dpd; l.dpdBucket = '90+';
      const prop = l.propId ? PROPERTIES.find(p => p.id === l.propId) : null;
      l.collateralValue = (prop && prop.value) || Math.round(l.amount * (RI(r, 55, 85) / 100));
      l.ead = l.amount; l.ccr = l.collateralValue / l.ead;
      recomputeRisk(l, b);
      b.pd12m = l.pd;
      l.enteredDay = -(l.daysInStage || 0);
      l.stageEnteredAt = dayToDate(l.enteredDay);
      l.bornDay = isClosed ? -(RI(r, 120, 700)) : -(Math.max(0, (l.overdueDays || 90) - 90) + RI(r, 1, 40));
      l.restructured = false; l.restructureId = null; l.inRestructuring = false;
      l.slaBreached = !isClosed && slaOverEng(l) > 0;
      if (isClosed) {
        l.resolvedAt = -(RI(r, 1, 80));
        l.daysToResolve = Math.max(120, l.resolvedAt - l.bornDay);
        const s = world.stats;
        s.closedTotal++; s.recoveredTotal += l.recovered || 0; s.closedAmtTotal += l.amount;
        if (l.outcome === 'voluntary' || l.outcome === 'restructured') s.curedTotal++;
        s.resolveSum += l.daysToResolve; s.resolveN++;
        world.closedQueue.push(l.id);
        delete world.borrowers[bId];   // закрытый кредит — заёмщик не нужен в активной модели
      }
      world.npl[l.id] = l;
    });

    /* 2. свежая популяция: stage-1 (здоровые) + stage-2 (под наблюдением) — НЕ в DB.LOANS */
    for (let i = 0; i < TARGET_S1; i++) makePreNpl(r, 1, 0);
    for (let i = 0; i < TARGET_S2; i++) makePreNpl(r, 2, 0);

    world.meta.genesisHash = hash2(LOANS.length, PROPERTIES.length);
    world.kpi = computeKpi(null);
    HIST_KEYS.forEach(k => { world.hist[k] = [world.kpi[k]]; });
  }

  function makePreNpl(r, stage, day) {
    const type = r() < 0.45 ? 'fiz' : 'yur';
    const sector = pickSector(r);
    const bank = PICK(r, BANKS).id;
    const region = PICK(r, REGIONS);
    const amount = type === 'fiz' ? RI(r, 60, 2200) * 1e6 : RI(r, 500, 48000) * 1e6;
    const id = 'CR-2026-' + String(++world.nextLoanNo).padStart(4, '0');
    const bId = 'BR-' + String(++world.nextBorrowerNo).padStart(4, '0');
    const weak = stage === 2 || r() < 0.18;
    const baseline = weak ? RI(r, 34, 47) : clamp(Math.round((SECTOR_BASELINE[sector] || 60) + (r() - 0.5) * 16), 52, 86);
    const baseHealth = stage === 2 ? clamp(baseline + RI(r, -6, 6), 30, 52) : clamp(baseline + RI(r, -6, 8), 48, 92);
    const b = {
      id: bId, name: makeName(r, type), type, sector, region, baseline,
      isStateOwned: r() < 0.12, health: baseHealth, dscr: clamp(0.6 + baseHealth / 45, 0.2, 3),
      dscrTrend: 0, currentRatio: 0.9 + r() * 0.8, leverage: 2 + r() * 3,
      pd12m: 0, trend: 0, cashflowTrend: 'flat', onWatch: stage === 2,
      loanIds: [id], _prevDscr: clamp(0.6 + baseHealth / 45, 0.2, 3)
    };
    world.borrowers[bId] = b;
    const collateralValue = Math.round(amount * (RI(r, 55, 90) / 100));
    const l = {
      id, type, bank, region, amount, borrower: b.name,
      contract: 'КД-' + RI(r, 2019, 2025) + '/' + RI(r, 100, 9999), rate: RI(r, 14, 26),
      overdueDays: 0, stageIdx: null, stageId: null, daysInStage: 0, stageEnteredAt: null,
      detectedAt: null, history: [], outcome: null, court: null, enforcement: null,
      propId: null, lotId: null, borrowerId: bId, sector, enteredDay: null, bornDay: null,
      ifrsStage: stage, watchRating: 'green', sicr: false,
      dpd: stage === 2 ? RI(r, 5, 60) : 0, dpdBucket: '0', maxDpd: 0,
      pd: 0, lgd: 0, ead: amount, ecl: 0, provision: 0, coverage: 0,
      collateralValue, ccr: collateralValue / amount,
      restructured: false, restructureId: null, originDay: day,
      becameStage2Day: stage === 2 ? day : null
    };
    l.maxDpd = l.dpd; l.sicr = l.dpd > 30; l.dpdBucket = dpdBucketOf(l.dpd);
    recomputeRisk(l, b); b.pd12m = l.pd; l.watchRating = ratingOf(l);
    world.preNpl[id] = l;
    return l;
  }

  /* ---------------- переходы (FSM) ---------------- */
  function onEnterStage(l, day, E, r) {
    // Начальный портфель может содержать кредит на этапе writ без номера листа.
    if (!l.enforcement && (l.stageId === 'writ' || l.stageId === 'bpiCheck')) {
      l.enforcement = { writNo: 'ИЛ-2026-' + RI(r, 10000, 99999), caseNo: null, voluntaryLeft: null };
    }
    switch (l.stageId) {
      case 'court':
        l.court = {
          type: l.type === 'fiz' ? 'Гражданский суд' : 'Экономический суд',
          caseNo: (l.type === 'fiz' ? '2-' : '4-') + RI(r, 10, 17) + '-' + RI(r, 1000, 9999) + '/2026',
          instance: 'Первая инстанция', hearing: dayToDate(day + RI(r, 2, 28))
        };
        break;
      case 'writ':
        if (l.court) { l.court.instance = 'Решение вынесено'; l.court.hearing = null; }
        break;
      case 'bpiOpen': if (l.enforcement) l.enforcement.caseNo = 'ИД-2026-' + RI(r, 10000, 99999); break;
      case 'notify': if (l.enforcement) l.enforcement.voluntaryLeft = 15; break;
      case 'auction1': ensureProperty(l, r, 'auction'); openLot(l, 1, day, r); break;
      case 'auction2': ensureProperty(l, r, 'auction'); openLot(l, 2, day, r); break;
      case 'accept': { const p = PROPERTIES.find(x => x.id === l.propId); if (p) p.status = 'balance'; break; }
    }
  }

  function moveToStage(l, targetIdx, day, E, r) {
    if (STAGES[targetIdx].id === 'closed') {
      const p = l.propId && PROPERTIES.find(x => x.id === l.propId);
      closeLoan(l, 'balance', day, E, p ? p.value : Math.round(l.amount * 0.6));
      return;
    }
    l.history.push({ stage: l.stageId, days: Math.max(1, day - l.enteredDay), date: dayToDate(l.enteredDay) });
    l.stageIdx = targetIdx; l.stageId = STAGES[targetIdx].id;
    l.enteredDay = day; l.stageEnteredAt = dayToDate(day); l.daysInStage = 0; l.slaBreached = false;
    onEnterStage(l, day, E, r);
    E('stage:advance', { id: l.id, borrower: l.borrower, stage: l.stageId, stageTitle: STAGES[targetIdx].title, bank: l.bank });
  }
  const advanceStage = (l, day, E, r) => moveToStage(l, l.stageIdx + 1, day, E, r);

  function closeLoan(l, outcome, day, E, recovered) {
    l.history.push({ stage: l.stageId, days: Math.max(1, day - l.enteredDay), date: dayToDate(l.enteredDay) });
    l.stageId = 'closed'; l.stageIdx = SIDX.closed; l.daysInStage = 0; l.outcome = outcome;
    l.closedAt = dayToDate(day); l.resolvedAt = day; l.recovered = recovered; l.inRestructuring = false;
    if (l.bornDay != null) l.daysToResolve = Math.max(1, day - l.bornDay);
    // накопительная статистика (не зависит от вытеснения старых закрытых из памяти)
    const s = world.stats;
    s.closedTotal++; s.recoveredTotal += recovered || 0; s.closedAmtTotal += l.amount;
    if (outcome === 'voluntary' || outcome === 'restructured') s.curedTotal++;
    if (l.daysToResolve != null) { s.resolveSum += l.daysToResolve; s.resolveN++; }
    if (l.borrowerId) delete world.borrowers[l.borrowerId];   // заёмщик 1:1 — освобождаем
    E('loan:closed', { id: l.id, borrower: l.borrower, outcome, recovered, bank: l.bank });
    evictClosed(l.id);
  }

  // вытеснение давно закрытых кредитов из памяти (окно CLOSED_CAP), чтобы коллекции не росли бесконечно
  function evictClosed(id) {
    world.closedQueue.push(id);
    while (world.closedQueue.length > CLOSED_CAP) {
      const oldId = world.closedQueue.shift();
      const ol = world.npl[oldId];
      if (!ol) continue;
      delete world.npl[oldId];
      const i = LOANS.indexOf(ol); if (i >= 0) LOANS.splice(i, 1);
      for (let k = AUCTION_LOTS.length - 1; k >= 0; k--) if (AUCTION_LOTS[k].loanId === oldId) AUCTION_LOTS.splice(k, 1);
      // имущество: принятое на баланс остаётся в реестре ЦБ; реализованное — убираем
      if (ol.propId) {
        const p = PROPERTIES.find(x => x.id === ol.propId);
        if (p && p.status !== 'balance') { const pi = PROPERTIES.indexOf(p); if (pi >= 0) PROPERTIES.splice(pi, 1); }
      }
    }
  }

  function ensureProperty(l, r, status) {
    if (l.propId) { const ex = PROPERTIES.find(p => p.id === l.propId); if (ex) return ex; }
    const t = PICK(r, PROP_TYPES);
    const completeness = r() < 0.55 ? 100 : RI(r, 55, 95);
    const missing = [];
    if (completeness < 100) {
      const n = RI(r, 1, 3); const pool = PASSPORT_FIELDS.slice();
      for (let i = 0; i < n; i++) missing.push(pool.splice(RI(r, 0, pool.length - 1), 1)[0]);
    }
    const value = l.collateralValue || Math.round(l.amount * (RI(r, 55, 85) / 100));
    const p = {
      id: 'OBJ-' + String(++world.nextPropNo).padStart(3, '0'),
      loanId: l.id, bank: l.bank, region: l.region, type: t.id, typeLabel: t.label, icon: t.icon, grad: t.grad,
      title: t.label + ', ' + l.region.replace('обл.', 'область').replace('г. ', ''),
      area: t.id === 'land' ? RI(r, 500, 25000) : RI(r, 45, 4200),
      landPlot: (t.id === 'house' || t.id === 'plant' || t.id === 'land') ? RI(r, 4, 120) / 10 : null,
      year: (t.id === 'auto' || t.id === 'equip') ? RI(r, 2008, 2024) : RI(r, 1975, 2023),
      power: (t.id === 'plant' || t.id === 'equip') ? RI(r, 50, 1200) + ' кВт' : null,
      condition: PICK(r, ['Отличное', 'Хорошее', 'Удовлетворительное', 'Требует ремонта']),
      account: PICK(r, ['16701', '16703', '16705']),
      cadastre: (completeness === 100 || !missing.includes('Кадастровый номер'))
        ? RI(r, 10, 14) + ':' + String(RI(r, 1, 9)).padStart(2, '0') + ':' + String(RI(r, 1, 99)).padStart(2, '0') + ':' + String(RI(r, 100, 9999)).padStart(4, '0')
        : null,
      value, completeness, missing, status, photos: RI(r, 0, 6),
      docs: completeness === 100 ? 'Полный комплект' : 'Частично', onMarket: false, marketMode: null
    };
    p.onMarket = r() < 0.8; p.marketMode = p.onMarket ? (r() < 0.75 ? 'Продажа' : 'Аренда') : null;
    PROPERTIES.push(p); l.propId = p.id;
    return p;
  }

  function openLot(l, iter, day, r) {
    const prop = PROPERTIES.find(p => p.id === l.propId); if (!prop) return null;
    const startPrice = Math.round(prop.value * 0.92);
    const price = iter === 2 ? Math.round(startPrice * 0.75) : startPrice;
    const total = iter === 2 ? 30 : 15;
    const lot = {
      id: 'LOT-' + String(++world.nextLotNo).padStart(3, '0'),
      loanId: l.id, propId: prop.id, title: prop.title, icon: prop.icon, grad: prop.grad,
      typeLabel: prop.typeLabel, region: prop.region, bank: l.bank, iteration: iter,
      startPrice, price, totalDays: total, openDay: day, daysLeft: total,
      bids: 0, topBid: 0, status: 'active', soldPrice: null, endDate: dayToDate(day + total)
    };
    AUCTION_LOTS.push(lot); l.lotId = lot.id;
    return lot;
  }

  function openRestructuring(l, day, E, r) {
    const b = world.borrowers[l.borrowerId];
    const type = PICK(r, ['grace', 'maturity_ext', 'rate_cut', 'haircut', 'refinance']);
    const cureMonths = RI(r, 4, 9);
    const rst = {
      id: 'RST-' + String(++world.nextRstNo).padStart(4, '0'), loanId: l.id, borrowerId: l.borrowerId,
      day, type, forborne: true, cureMonths, monitorDay: day + cureMonths * 30,
      status: 'active', redefaultedAt: null,
      probSuccess: clamp(0.46 + (b.health - 35) / 110, 0.3, 0.8),
      amountBefore: l.amount, amountAfter: type === 'haircut' ? Math.round(l.amount * 0.85) : l.amount,
      prudentialOk: l.ccr >= 0.6 && b.dscr >= 0.8
    };
    world.restruct[rst.id] = rst;
    // реструктуризация облегчает долговую нагрузку — заёмщик получает шанс на восстановление
    b.baseline = clamp(b.baseline + 12, 22, 70);
    l.restructured = true; l.restructureId = rst.id; l.inRestructuring = true;
    E('restructure:open', { id: l.id, borrower: l.borrower, type, bank: l.bank });
  }

  function migrateToNpl(l, day, E) {
    delete world.preNpl[l.id];
    const b = world.borrowers[l.borrowerId];
    if (l.ifrsStage === 2 || (l.becameStage2Day != null && day - l.becameStage2Day <= 90)) world.stats.ewHits++;
    world.stats.ewTotal++; world.stats.defaults++;
    l.ifrsStage = 3; l.bornDay = day; l.stageIdx = 0; l.stageId = 'detect';
    l.enteredDay = day; l.stageEnteredAt = dayToDate(day); l.daysInStage = 0;
    l.dpd = 90; l.overdueDays = 90; l.maxDpd = Math.max(l.maxDpd || 0, 90); l.dpdBucket = '90+';
    l.detectedAt = dayToDate(day); l.history = []; l.court = null; l.enforcement = null;
    l.propId = null; l.lotId = null; l.outcome = null; l.slaBreached = false; l.sicr = true;
    recomputeRisk(l, b); l.watchRating = 'red';
    world.npl[l.id] = l; LOANS.push(l);
    E('npl:born', { id: l.id, borrower: l.borrower, amount: l.amount, sector: l.sector, bank: l.bank });
  }

  const advanceProb = (ratio, sla) => clamp((0.22 + 0.6 * ratio) / (sla || 12), 0.002, 0.45);

  /* ---------------- такт (один день) ---------------- */
  let silent = false;

  function tick() {
    const day = ++world.meta.day;
    const r = stepRng(day);
    const ev = [];
    const E = (type, p) => ev.push(Object.assign({ seq: ++world.seq, day, type }, p));

    /* 1. макро-шоки (затухание + редкий новый шок) */
    for (const s of SECTORS) {
      if (world.macro.shock[s.id]) {
        world.macro.shock[s.id] *= 0.92;
        if (Math.abs(world.macro.shock[s.id]) < 0.2) world.macro.shock[s.id] = 0;
      }
    }
    if (r() < 1 / 60) {
      const s = PICK(r, SECTORS);
      world.macro.shock[s.id] = (world.macro.shock[s.id] || 0) - RI(r, 3, 7);
      E('macro:shock', { sector: s.id, label: s.label });
    }

    /* 2. дрейф здоровья заёмщиков (возврат к среднему + шум + шок) */
    for (const id of Object.keys(world.borrowers)) {
      const b = world.borrowers[id];
      const baseline = b.baseline != null ? b.baseline : (SECTOR_BASELINE[b.sector] || 55);
      const shock = world.macro.shock[b.sector] || 0;
      const next = clamp(b.health + (baseline - b.health) * 0.05 + (r() - 0.5) * 3 + shock, 1, 99);
      b.trend = sgn(next - b.health); b.health = next;
      b.dscr = clamp(0.6 + b.health / 45 + (r() - 0.5) * 0.1, 0.2, 3.0);
      b.dscrTrend = b.dscr - (b._prevDscr != null ? b._prevDscr : b.dscr); b._prevDscr = b.dscr;
      b.cashflowTrend = b.trend > 0 ? 'up' : b.trend < 0 ? 'down' : 'flat';
      b.pd12m = pdFromHealth(b.health, b.dscr, SECTOR_RISK[b.sector] || 0.25, 1);
    }

    /* 3. потенциальные кредиты: DPD, миграция IFRS-9 stage 1/2/3 */
    for (const id of Object.keys(world.preNpl)) {
      const l = world.preNpl[id]; const b = world.borrowers[l.borrowerId];
      if (b.health < 38) l.dpd++;
      else if (b.health >= 46 && l.dpd > 0 && r() < 0.4) l.dpd = Math.max(0, l.dpd - RI(r, 1, 3));
      l.maxDpd = Math.max(l.maxDpd || 0, l.dpd); l.dpdBucket = dpdBucketOf(l.dpd);
      const prev = l.ifrsStage;
      l.pd = pdFromHealth(b.health, b.dscr, SECTOR_RISK[l.sector] || 0.25, l.ccr || 1);
      l.sicr = l.dpd > 30 || l.pd >= 0.10 || b.dscr < 1.0;
      const cls = l.dpd >= 90 ? 3 : (l.sicr || l.dpd >= 31 || l.pd >= 0.10) ? 2 : 1;
      l.ifrsStage = Math.min(cls, 2);
      recomputeRisk(l, b); l.watchRating = ratingOf(l); b.pd12m = l.pd;
      if (prev === 1 && l.ifrsStage === 2) {
        l.becameStage2Day = day; b.onWatch = true;
        E('ifrs9:sicr', { id: l.id, borrower: l.borrower, sector: l.sector, pd: l.pd, bank: l.bank });
      } else if (prev === 2 && l.ifrsStage === 1) {
        b.onWatch = false; world.stats.curesS2toS1++; l.becameStage2Day = null;
        E('ifrs9:cure', { id: l.id, borrower: l.borrower, bank: l.bank });
      }
      // миграция в NPL: из Stage 2 (по PD) либо внезапный дефолт из Stage 1 (не пойман ранним предупреждением)
      if (l.dpd >= 90 || (l.ifrsStage === 2 && r() < l.pd * 0.018) || (l.ifrsStage === 1 && r() < 0.00016)) migrateToNpl(l, day, E);
    }

    /* 4. NPL: продвижение по этапам взыскания
       (порядок ключей детерминирован порядком создания — .sort() не нужен) */
    for (const id of Object.keys(world.npl)) {
      const l = world.npl[id];
      if (!l || l.stageId === 'closed') continue;
      if (l.inRestructuring) continue;            // реструктуризация: часы этапа и SLA на паузе
      l.overdueDays++;
      l.daysInStage = day - l.enteredDay;
      const st = STAGES[l.stageIdx];
      if (st && st.sla > 0 && !l.slaBreached && l.daysInStage > st.sla) {
        l.slaBreached = true;
        E('sla:breach', { id: l.id, borrower: l.borrower, stage: st.short, over: l.daysInStage - st.sla, bank: l.bank });
      }

      /* аукционы обрабатываются отдельно (шаг 5) */
      if (l.stageId === 'auction1' || l.stageId === 'auction2') continue;

      const b = world.borrowers[l.borrowerId];
      if (l.stageId === 'court' && l.court) {
        const frac = l.daysInStage / (st.sla || 60);
        l.court.instance = frac < 0.33 ? 'Первая инстанция' : frac < 0.6 ? 'Апелляция' : frac < 0.9 ? 'Кассация' : 'Решение вынесено';
      }
      if (l.stageId === 'notify' && l.enforcement) {
        l.enforcement.voluntaryLeft = Math.max(0, 15 - l.daysInStage);
        if (l.enforcement.voluntaryLeft > 0) {
          if (r() < 0.02) closeLoan(l, 'voluntary', day, E, l.amount);
          continue;
        }
      }
      /* реструктуризация на ранних этапах (форбиренс восстанавливающемуся заёмщику) */
      if (!l.restructured && b && b.health > 40 && r() < 0.012 &&
        ['detect', 'classify', 'request', 'tppCheck'].includes(l.stageId)) {
        openRestructuring(l, day, E, r); continue;
      }
      if (r() < advanceProb(st.sla > 0 ? l.daysInStage / st.sla : 1, st.sla)) advanceStage(l, day, E, r);
    }

    /* 5. аукционы: ставки и разрешение лотов */
    for (const id of Object.keys(world.npl)) {
      const l = world.npl[id];
      if (!l || (l.stageId !== 'auction1' && l.stageId !== 'auction2')) continue;
      const lot = AUCTION_LOTS.find(x => x.id === l.lotId);
      if (!lot || lot.status !== 'active') { moveToStage(l, SIDX.letter, day, E, r); continue; }
      lot.daysLeft = Math.max(0, lot.totalDays - (day - lot.openDay));
      const lambda = lot.iteration === 2 ? 0.22 : 0.14;
      if (r() < lambda) {
        lot.bids++;
        lot.topBid = Math.max(lot.topBid, Math.round(lot.price * (1 + RI(r, 0, 18) / 100)));
        E('auction:bid', { id: l.id, lot: lot.id, bids: lot.bids, bank: l.bank });
      }
      if (lot.daysLeft <= 0) {
        const sellProb = (lot.iteration === 2 ? 0.62 : 0.46) + Math.min(0.3, lot.bids * 0.05);
        if (r() < sellProb) {
          lot.status = 'sold'; lot.soldPrice = lot.topBid || Math.round(lot.price * (1 + RI(r, 0, 12) / 100));
          lot.endDate = dayToDate(day);
          const prop = PROPERTIES.find(p => p.id === lot.propId); if (prop) prop.status = 'sold';
          E('auction:sold', { id: l.id, lot: lot.id, price: lot.soldPrice, bank: l.bank });
          closeLoan(l, 'sold', day, E, lot.soldPrice);
        } else if (lot.iteration === 1) {
          lot.status = 'relisted'; lot.endDate = dayToDate(day);   // ушёл на итерацию II, не «не реализовано»
          moveToStage(l, SIDX.auction2, day, E, r);
          E('auction:relist', { id: l.id, bank: l.bank });
        } else {
          lot.status = 'not_sold'; lot.endDate = dayToDate(day);
          moveToStage(l, SIDX.letter, day, E, r);
          E('auction:notsold', { id: l.id, bank: l.bank });
        }
      }
    }

    /* 6. мониторинг реструктуризаций */
    for (const id of Object.keys(world.restruct)) {
      const rst = world.restruct[id]; if (rst.status !== 'active') continue;
      if (day < rst.monitorDay) continue;
      const l = world.npl[rst.loanId]; const b = world.borrowers[rst.borrowerId];
      if (r() < rst.probSuccess) {
        rst.status = 'cured';
        if (l) closeLoan(l, 'restructured', day, E, l.amount);
        E('restructure:cured', { id: rst.loanId, type: rst.type, bank: l ? l.bank : null });
      } else if (r() < 0.65) {
        rst.status = 'redefaulted'; rst.redefaultedAt = day;
        if (l) {
          l.inRestructuring = false;
          const c = world.redefaultCount[l.id] || 0;
          if (c < 2) { world.redefaultCount[l.id] = c + 1; moveToStage(l, 0, day, E, r); }
          else closeLoan(l, 'balance', day, E, Math.round(l.amount * 0.5));
        }
        E('restructure:redefault', { id: rst.loanId, type: rst.type, bank: l ? l.bank : null });
      } else {
        rst.monitorDay = day + 90;   // продление наблюдения
      }
    }

    /* 7. новые кредиты под мониторинг — пополнение пула до целевого (стабилизация) */
    const TARGET = TARGET_S1 + TARGET_S2;
    let toAdd = Math.max(0, Math.round((TARGET - Object.keys(world.preNpl).length) * 0.05));
    if (r() < 0.3) toAdd++;
    toAdd = Math.min(toAdd, 8);
    for (let i = 0; i < toAdd; i++) {
      const l = makePreNpl(r, r() < 0.78 ? 1 : 2, day);
      if (i === 0) E('preNpl:new', { id: l.id, borrower: l.borrower, sector: l.sector, bank: l.bank });
    }

    /* 8. финализация */
    world.prevKpi = world.kpi; world.kpi = computeKpi(null);
    HIST_KEYS.forEach(k => {
      const h = world.hist[k] || (world.hist[k] = []);
      h.push(world.kpi[k]); if (h.length > HIST_CAP) h.shift();
    });
    for (const e of ev) world.log.push(e);
    while (world.log.length > LOG_CAP) world.log.shift();

    if (!silent) {
      bus.emit('tick', { day, events: ev, kpi: world.kpi });
      for (const e of ev) { bus.emit('event', e); bus.emit('event:' + e.type, e); }
    }
    return ev;
  }

  /* ---------------- KPI ---------------- */
  function computeKpi(bankId) {
    const ok = bankId ? (l => l.bank === bankId) : (() => true);
    const pre = Object.values(world.preNpl).filter(ok);
    const allNpl = Object.values(world.npl).filter(ok);
    const activeNpl = allNpl.filter(l => l.stageId !== 'closed');
    const closed = allNpl.filter(l => l.stageId === 'closed');
    const s1 = pre.filter(l => l.ifrsStage === 1), s2 = pre.filter(l => l.ifrsStage === 2);
    const ead = l => l.ead || l.amount;
    const sum = (a, f) => a.reduce((x, l) => x + f(l), 0);
    const stagedTotal = s1.length + s2.length + activeNpl.length || 1;
    const totalEad = sum(pre, ead) + sum(activeNpl, ead) || 1;
    const s3Ead = sum(activeNpl, ead), s3prov = sum(activeNpl, l => l.provision || 0);
    const s3coll = sum(activeNpl, l => l.collateralValue || 0);
    const eclAll = sum(pre, l => l.ecl || 0) + sum(activeNpl, l => l.ecl || 0);
    const s = world.stats;
    const closedAmt = sum(closed, l => l.amount), closedRec = sum(closed, l => l.recovered || 0);
    const cured = closed.filter(l => l.outcome === 'voluntary' || l.outcome === 'restructured').length;
    const resolved = closed.filter(l => l.daysToResolve != null);
    // в разрезе ЦБ — накопительная статистика (устойчива к вытеснению старых закрытых из памяти);
    // в разрезе банка — по окну недавно закрытых, оставшихся в памяти
    const kClosedCount = bankId ? closed.length : s.closedTotal;
    const kRecovered = bankId ? closedRec : s.recoveredTotal;
    const kRecRate = bankId ? (closedAmt ? closedRec / closedAmt : 0) : (s.closedAmtTotal ? s.recoveredTotal / s.closedAmtTotal : 0);
    const kCureRate = bankId ? (closed.length ? cured / closed.length : 0) : (s.closedTotal ? s.curedTotal / s.closedTotal : 0);
    const kResolve = bankId ? (resolved.length ? sum(resolved, l => l.daysToResolve) / resolved.length : 0) : (s.resolveN ? s.resolveSum / s.resolveN : 0);
    const slaActive = activeNpl.filter(l => { const st = STAGES[l.stageIdx]; return st && st.sla > 0; });
    const breaches = slaActive.filter(l => slaOverEng(l) > 0);
    const rsts = Object.values(world.restruct).filter(rst => { const l = world.npl[rst.loanId]; return l ? ok(l) : !bankId; });
    const rc = rsts.filter(x => x.status === 'cured').length, rd = rsts.filter(x => x.status === 'redefaulted').length, ra = rsts.filter(x => x.status === 'active').length;
    const bySec = {}; [...pre, ...activeNpl].forEach(l => { bySec[l.sector] = (bySec[l.sector] || 0) + ead(l); });
    let hhi = 0; for (const s in bySec) { const sh = bySec[s] / totalEad; hhi += sh * sh; }

    return {
      'portfolio.activeCount': activeNpl.length,
      'portfolio.activeDebt': sum(activeNpl, l => l.amount),
      'portfolio.closedCount': kClosedCount,
      'portfolio.recovered': kRecovered,
      'portfolio.totalLoans': pre.length + activeNpl.length,
      'npl.ratioValue': s3Ead / totalEad,
      'npl.ratioCount': activeNpl.length / stagedTotal,
      'stage1.share': s1.length / stagedTotal,
      'stage2.share': s2.length / stagedTotal,
      'stage3.share': activeNpl.length / stagedTotal,
      'stage1.count': s1.length, 'stage2.count': s2.length, 'stage3.count': activeNpl.length,
      'stage3.value': s3Ead,
      'coverage.ratio': s3Ead ? s3prov / s3Ead : 0,
      'ecl.total': eclAll, 'ecl.rate': eclAll / totalEad,
      'collateral.coverage': s3Ead ? s3coll / s3Ead : 0,
      'recovery.rate': kRecRate,
      'cure.rate': kCureRate,
      'restruct.successRate': (rc + rd) ? rc / (rc + rd) : 0,
      'restruct.redefaultRate': (rc + rd) ? rd / (rc + rd) : 0,
      'restruct.activeCount': ra,
      'resolve.avgDays': kResolve,
      'sla.compliance': slaActive.length ? 1 - breaches.length / slaActive.length : 1,
      'sla.breaches': breaches.length,
      'concentration.hhi': Math.round(hhi * 10000),
      'ew.hitRate': world.stats.ewTotal ? world.stats.ewHits / world.stats.ewTotal : 0,
      'watch.count': s2.length,
      'inCourt': activeNpl.filter(l => ['court', 'writ'].includes(l.stageId)).length,
      'inBpi': activeNpl.filter(l => ['bpiCheck', 'bpiOpen', 'notify'].includes(l.stageId)).length,
      'onAuction': activeNpl.filter(l => ['auction1', 'auction2'].includes(l.stageId)).length,
      'onBalance': PROPERTIES.filter(p => p.status === 'balance' && (!bankId || p.bank === bankId)).length
    };
  }

  /* ---------------- селекторы для представлений ---------------- */
  const inScope = (bankId) => (l) => !bankId || l.bank === bankId;

  function watchlist(bankId) {
    return Object.values(world.preNpl)
      .filter(l => l.ifrsStage === 2 && inScope(bankId)(l))
      .map(l => ({ l, b: world.borrowers[l.borrowerId] }))
      .sort((a, b) => b.l.pd - a.l.pd);
  }
  function staging(bankId) {
    const pre = Object.values(world.preNpl).filter(inScope(bankId));
    const npl = Object.values(world.npl).filter(l => l.stageId !== 'closed' && inScope(bankId)(l));
    const sum = (a) => a.reduce((x, l) => x + (l.ead || l.amount), 0);
    const s1 = pre.filter(l => l.ifrsStage === 1), s2 = pre.filter(l => l.ifrsStage === 2);
    return {
      s1: { count: s1.length, value: sum(s1) },
      s2: { count: s2.length, value: sum(s2) },
      s3: { count: npl.length, value: sum(npl) }
    };
  }
  function bySector(bankId) {
    const pre = Object.values(world.preNpl).filter(inScope(bankId));
    const npl = Object.values(world.npl).filter(l => l.stageId !== 'closed' && inScope(bankId)(l));
    const all = [...pre, ...npl];
    const totalEad = all.reduce((x, l) => x + (l.ead || l.amount), 0) || 1;
    return SECTORS.map(s => {
      const ls = all.filter(l => l.sector === s.id);
      const npls = npl.filter(l => l.sector === s.id);
      const ead = ls.reduce((x, l) => x + (l.ead || l.amount), 0);
      const nplEad = npls.reduce((x, l) => x + (l.ead || l.amount), 0);
      return {
        id: s.id, label: s.label, driver: s.driver,
        ead, nplEad, count: ls.length, nplCount: npls.length,
        s2: ls.filter(l => l.ifrsStage === 2).length, s3: npls.length,
        ratio: ead ? nplEad / ead : 0, share: ead / totalEad
      };
    }).sort((a, b) => b.ead - a.ead);
  }
  function byRegion(bankId) {
    const pre = Object.values(world.preNpl).filter(inScope(bankId));
    const npl = Object.values(world.npl).filter(l => l.stageId !== 'closed' && inScope(bankId)(l));
    const all = [...pre, ...npl];
    return REGIONS.map(rg => {
      const ls = all.filter(l => l.region === rg);
      const npls = npl.filter(l => l.region === rg);
      const ead = ls.reduce((x, l) => x + (l.ead || l.amount), 0);
      const nplEad = npls.reduce((x, l) => x + (l.ead || l.amount), 0);
      return { region: rg, ead, nplEad, count: ls.length, nplCount: npls.length, ratio: ead ? nplEad / ead : 0 };
    }).filter(x => x.count > 0).sort((a, b) => b.ead - a.ead);
  }
  const RST_TYPE_LABEL = { grace: 'Кредитные каникулы', maturity_ext: 'Продление срока', rate_cut: 'Снижение ставки', haircut: 'Списание части долга', refinance: 'Рефинансирование' };
  function restructurings(bankId) {
    const rsts = Object.values(world.restruct).filter(rst => {
      const l = world.npl[rst.loanId]; return l ? inScope(bankId)(l) : !bankId;
    });
    const byType = Object.keys(RST_TYPE_LABEL).map(t => ({ type: t, label: RST_TYPE_LABEL[t], count: rsts.filter(x => x.type === t).length }));
    return {
      total: rsts.length,
      active: rsts.filter(x => x.status === 'active').length,
      cured: rsts.filter(x => x.status === 'cured').length,
      redefaulted: rsts.filter(x => x.status === 'redefaulted').length,
      byType,
      rows: rsts.map(rst => ({ rst, l: world.npl[rst.loanId], b: world.borrowers[rst.borrowerId] }))
        .sort((a, b) => b.rst.day - a.rst.day)
    };
  }
  // банки/заёмщики с государственным участием (НИЗОМ, задача 7)
  function stateOwned(bankId) {
    const act = [...Object.values(world.preNpl), ...Object.values(world.npl).filter(l => l.stageId !== 'closed')].filter(inScope(bankId));
    const ead = l => l.ead || l.amount;
    const so = act.filter(l => { const b = world.borrowers[l.borrowerId]; return b && b.isStateOwned; });
    const totEad = act.reduce((x, l) => x + ead(l), 0) || 1;
    const soEad = so.reduce((x, l) => x + ead(l), 0);
    const soNpl = so.filter(l => l.ifrsStage === 3);
    return {
      count: so.length, ead: soEad, share: soEad / totEad,
      nplCount: soNpl.length, nplRatio: soEad ? soNpl.reduce((x, l) => x + ead(l), 0) / soEad : 0
    };
  }
  function service() {
    return {
      kpi: world.kpi,
      borrowers: Object.keys(world.borrowers).length,
      watch: Object.values(world.preNpl).filter(l => l.ifrsStage === 2).length,
      restructActive: Object.values(world.restruct).filter(x => x.status === 'active').length,
      banks: BANKS.length, regions: byRegion(null).length
    };
  }

  /* ---------------- шина событий ---------------- */
  const bus = (() => {
    const m = new Map();
    const api = {
      on(t, fn) { if (!m.has(t)) m.set(t, new Set()); m.get(t).add(fn); return () => api.off(t, fn); },
      off(t, fn) { const s = m.get(t); if (s) s.delete(fn); },
      once(t, fn) { const off = api.on(t, e => { off(); fn(e); }); return off; },
      emit(t, e) {
        const s = m.get(t);
        if (s) for (const fn of [...s]) { try { fn(e); } catch (err) { console.error('[bus]', t, err); } }
        if (t !== '*') { const w = m.get('*'); if (w) for (const fn of [...w]) { try { fn(e); } catch (_) { } } }
      },
      clear() { m.clear(); }
    };
    return api;
  })();

  /* ---------------- часы ---------------- */
  let lastPersist = 0;
  function persist() {
    try {
      localStorage.setItem('npl_engine', JSON.stringify({
        seed: world.meta.seed, day: world.meta.day, speedIdx: clock.speedIdx,
        version: world.meta.version, genesisHash: world.meta.genesisHash
      }));
      lastPersist = world.meta.day;
    } catch (e) { }
  }
  const persistThrottled = () => { if (world.meta.day - lastPersist >= 4) persist(); };

  const hasRAF = typeof requestAnimationFrame === 'function' && typeof performance === 'object';
  const clock = {
    playing: false, speedIdx: 1,
    SPEEDS: [{ label: '×1', dps: 1 }, { label: '×4', dps: 4 }, { label: '×12', dps: 12 }, { label: '×52', dps: 52 }],
    _raf: null, _last: 0, _acc: 0, _timer: null,
    play() {
      if (this.playing) return; this.playing = true;
      if (hasRAF) { this._last = performance.now(); this._acc = 0; this._loop(); }
      else { this._timer = setInterval(() => { tick(); }, 250); }
      persist(); bus.emit('clock:state', this.snap());
    },
    pause() {
      if (!this.playing) return; this.playing = false;
      if (this._raf) cancelAnimationFrame(this._raf); this._raf = null;
      if (this._timer) clearInterval(this._timer); this._timer = null;
      persist(); bus.emit('clock:state', this.snap());
    },
    toggle() { this.playing ? this.pause() : this.play(); },
    setSpeed(i) { this.speedIdx = clamp(i, 0, this.SPEEDS.length - 1); persist(); bus.emit('clock:state', this.snap()); },
    stepOnce(n) { n = n || 1; const wasPlaying = this.playing; this.pause(); for (let k = 0; k < n; k++) tick(); persist(); bus.emit('clock:state', this.snap()); if (wasPlaying) this.play(); },
    reset() {
      this.pause(); try { localStorage.removeItem('npl_engine'); } catch (e) { }
      buildGenesis(); bus.emit('clock:state', this.snap());
      bus.emit('tick', { day: 0, events: [], kpi: world.kpi });
    },
    snap() { return { playing: this.playing, speed: this.SPEEDS[this.speedIdx].label, speedIdx: this.speedIdx, day: world.meta.day, date: dayToDate(world.meta.day) }; },
    _loop() {
      if (!this.playing) return;
      this._raf = requestAnimationFrame(t => {
        const dt = Math.min(0.25, (t - this._last) / 1000); this._last = t;
        this._acc += dt * this.SPEEDS[this.speedIdx].dps;
        let n = 0;
        while (this._acc >= 1 && n < MAX_TICKS_PER_FRAME) { tick(); this._acc -= 1; n++; }
        if (n) persistThrottled();
        this._loop();
      });
    }
  };

  function restore() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('npl_engine')); } catch (e) { }
    if (saved && saved.seed === world.meta.seed && saved.genesisHash === world.meta.genesisHash && saved.version === world.meta.version && saved.day > 0) {
      silent = true;
      const target = Math.min(saved.day, MAX_REPLAY);
      for (let d = 0; d < target; d++) tick();
      silent = false;
      clock.speedIdx = clamp(saved.speedIdx || 0, 0, clock.SPEEDS.length - 1);
      bus.emit('clock:state', clock.snap());
      bus.emit('tick', { day: world.meta.day, events: [], kpi: world.kpi });
    }
  }

  /* самопроверка детерминизма (для отладки): ENGINE._verify() */
  function _verify() {
    buildGenesis(); for (let i = 0; i < 120; i++) tick(); const a = JSON.stringify(world.kpi);
    buildGenesis(); for (let i = 0; i < 120; i++) tick(); const b = JSON.stringify(world.kpi);
    return a === b;
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', persist);
  }

  /* ---------------- публичный API ---------------- */
  window.ENGINE = {
    world, bus, clock, tick, dayToDate,
    SECTOR_LABEL, RST_TYPE_LABEL,
    init() { buildGenesis(); restore(); },
    kpis(bankId) { return bankId ? computeKpi(bankId) : world.kpi; },
    kpiHistory(key) { return world.hist[key] || []; },
    feed(n, types) {
      let log = world.log;
      if (types && types.length) log = log.filter(e => types.includes(e.type) || types.some(t => e.type.startsWith(t)));
      return log.slice(-(n || 40)).reverse();
    },
    watchlist, staging, bySector, byRegion, restructurings, service, stateOwned,
    _verify, VERSION: 3
  };
})();
