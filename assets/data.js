/* ============================================================
   NPL MONITORING PLATFORM — мок-данные
   Генерация детерминированная (seed), данные стабильны между
   перезагрузками страницы.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- seeded RNG ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(20260612);
  const ri = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const chance = (p) => rand() < p;

  const NOW = new Date();
  const DAY = 86400000;
  const daysAgo = (n) => new Date(NOW.getTime() - n * DAY);
  const daysAhead = (n) => new Date(NOW.getTime() + n * DAY);

  /* ---------- справочники ---------- */

  const ORGS = {
    bank:    { id: 'bank',    label: 'Коммерческий банк',        color: '#3b82f6', soft: 'rgba(59,130,246,.12)' },
    tpp:     { id: 'tpp',     label: 'Торгово-промышленная палата', color: '#8b5cf6', soft: 'rgba(139,92,246,.12)' },
    court:   { id: 'court',   label: 'Суд',                      color: '#f59e0b', soft: 'rgba(245,158,11,.14)' },
    bpi:     { id: 'bpi',     label: 'Бюро принудительного исполнения', color: '#f97316', soft: 'rgba(249,115,22,.13)' },
    auction: { id: 'auction', label: 'Е-Аукцион',                color: '#14b8a6', soft: 'rgba(20,184,166,.13)' },
    cb:      { id: 'cb',      label: 'Центральный банк',         color: '#6366f1', soft: 'rgba(99,102,241,.12)' },
    done:    { id: 'done',    label: 'Завершено',                color: '#22c55e', soft: 'rgba(34,197,94,.13)' }
  };

  /* Этапы процесса — нумерация по схеме платформы */
  const STAGES = [
    { id: 'detect',   num: '1',  org: 'bank',    title: 'Выявление проблемного кредита',      short: 'Выявление',          desc: 'Просрочка 90+ дней — банк инициирует процесс принудительного взыскания.', sla: 5 },
    { id: 'classify', num: '2',  org: 'bank',    title: 'Определение типа кредита',           short: 'Тип кредита',        desc: 'Платформа автоматически фильтрует данные проблемных кредитов.', sla: 2 },
    { id: 'request',  num: '3',  org: 'bank',    title: 'Формирование и отправка заявки',     short: 'Заявка в ТПП',       desc: 'Банк формирует электронную заявку и прикрепляет документы по кредиту.', sla: 3 },
    { id: 'tppCheck', num: '4',  org: 'tpp',     title: 'Проверка заявления',                 short: 'Проверка ТПП',       desc: 'ТПП осуществляет проверку полноты документов.', sla: 5 },
    { id: 'tppClaim', num: '5',  org: 'tpp',     title: 'Оформление заявления',               short: 'Оформление иска',    desc: 'ТПП оформляет электронное исковое заявление.', sla: 5 },
    { id: 'tppSend',  num: '6',  org: 'tpp',     title: 'Отправка заявления в суд',           short: 'Иск в суд',          desc: 'ТПП направляет исковое заявление в суд.', sla: 2 },
    { id: 'court',    num: '7',  org: 'court',   title: 'Рассмотрение дела',                  short: 'Суд',                desc: 'Физ. лицо — гражданский суд, юр. лицо — экономический суд. Первая инстанция → Апелляция → Кассация → Решение.', sla: 60 },
    { id: 'writ',     num: '8',  org: 'court',   title: 'Отправка исполнительного листа',     short: 'Исп. лист',          desc: 'По юр. лицу — обратно в банк для самостоятельного взыскания (15 дней), по физ. лицу — напрямую в БПИ.', sla: 15 },
    { id: 'bpiCheck', num: '14', org: 'bpi',     title: 'Рассмотрение исполнительного листа', short: 'Проверка листа',     desc: 'Проверяется достаточность данных для возбуждения исполнительного дела.', sla: 7 },
    { id: 'bpiOpen',  num: '15', org: 'bpi',     title: 'Возбуждение исполнительного дела',   short: 'Исп. дело',          desc: 'Формируется решение о возбуждении исполнительного дела в отношении заёмщика.', sla: 3 },
    { id: 'notify',   num: '16', org: 'bpi',     title: 'Уведомление заёмщика',               short: 'Уведомление',        desc: 'Предоставление 15 дней для добровольного закрытия долга.', sla: 15 },
    { id: 'auction1', num: '17', org: 'auction', title: 'Е-Аукцион — итерация I',             short: 'Аукцион I',          desc: 'Выставление изъятого имущества на аукцион сроком на 15 дней.', sla: 15 },
    { id: 'auction2', num: '17', org: 'auction', title: 'Е-Аукцион — итерация II',            short: 'Аукцион II',         desc: 'Повторный аукцион на 30 дней со снижением цены на 25%.', sla: 30 },
    { id: 'letter',   num: '18', org: 'auction', title: 'Направление письма в КБ',            short: 'Письмо в банк',      desc: 'Имущество не продано — письмо банку о принятии имущества на баланс в счёт погашения задолженности.', sla: 5 },
    { id: 'accept',   num: '19', org: 'bank',    title: 'Принятие имущества на баланс',       short: 'На балансе',         desc: 'После согласования имущество принимается на баланс банка (счета 16701, 16703 и т.д.).', sla: 10 },
    { id: 'registry', num: '20–21', org: 'cb',   title: 'Реестр и паспорт объекта',           short: 'Реестр',             desc: 'Единая база объектов: площадь, земельный участок, год постройки, мощность, состояние, документы, фото.', sla: 7 },
    { id: 'closed',   num: '✓',  org: 'done',    title: 'Кредит закрыт',                      short: 'Закрыт',             desc: 'Задолженность погашена либо имущество реализовано / принято на баланс.', sla: 0 }
  ];
  const SIDX = {}; STAGES.forEach((s, i) => SIDX[s.id] = i);

  const BANKS = [
    { id: 'nbu',   name: 'Национальный банк ВЭД',  short: 'НБУ' },
    { id: 'sqb',   name: 'Узпромстройбанк',        short: 'SQB' },
    { id: 'asaka', name: 'Банк «Асака»',           short: 'Асака' },
    { id: 'agro',  name: 'Агробанк',               short: 'Агробанк' },
    { id: 'ipoteka', name: 'Ипотека-банк',         short: 'Ипотека' },
    { id: 'xalq',  name: 'Халк банк',              short: 'Халк' },
    { id: 'mkb',   name: 'Микрокредитбанк',        short: 'МКБ' },
    { id: 'kapital', name: 'Капиталбанк',          short: 'Капитал' },
    { id: 'hamkor', name: 'Хамкорбанк',            short: 'Хамкор' },
    { id: 'trast', name: 'Трастбанк',              short: 'Траст' }
  ];

  const REGIONS = [
    'г. Ташкент', 'Ташкентская обл.', 'Андижанская обл.', 'Ферганская обл.',
    'Наманганская обл.', 'Самаркандская обл.', 'Бухарская обл.', 'Хорезмская обл.',
    'Кашкадарьинская обл.', 'Сурхандарьинская обл.', 'Джизакская обл.',
    'Сырдарьинская обл.', 'Навоийская обл.', 'Респ. Каракалпакстан'
  ];

  const SURNAMES = ['Каримов', 'Рахимов', 'Усманов', 'Ахмедов', 'Юлдашев', 'Назаров',
    'Исмаилов', 'Турсунов', 'Абдуллаев', 'Хасанов', 'Мирзаев', 'Шарипов', 'Эргашев',
    'Саидов', 'Холматов', 'Камилов', 'Рустамов', 'Алимов', 'Бекмуродов', 'Тошпулатов'];
  const INITIALS = ['А.', 'Б.', 'Д.', 'Ж.', 'З.', 'И.', 'К.', 'М.', 'Н.', 'О.', 'Р.', 'С.', 'Т.', 'У.', 'Ф.', 'Х.', 'Ш.', 'Э.'];

  const FIRM_FORMS = ['ООО', 'ЧП', 'АО', 'СП ООО', 'ФХ'];
  const FIRM_NAMES = ['Agro Invest', 'Buxoro Textile', 'Zarafshon Logistics', 'Samarkand Plaza',
    'Mega Build', 'Oltin Don', 'Fergana Fruits', 'Turon Metall', 'Silk Road Trade',
    'Chust Mebel', 'Navoi Energo', 'Andijon Agro', 'Imkon Servis', 'Baraka Savdo',
    'Yangi Qurilish', 'Orzu Tekstil', 'Nur Klaster', 'Istiqbol Trans', 'Diyor Paxta',
    'Vodiy Parranda', 'Sement Invest', 'Olmos Plast', 'Marokand Sut', 'Temur Stroy'];

  const PROP_TYPES = [
    { id: 'flat',   label: 'Квартира',                icon: '🏢', grad: ['#60a5fa', '#3b82f6'] },
    { id: 'house',  label: 'Жилой дом',               icon: '🏠', grad: ['#34d399', '#10b981'] },
    { id: 'office', label: 'Нежилое помещение',       icon: '🏬', grad: ['#a78bfa', '#8b5cf6'] },
    { id: 'plant',  label: 'Производственное здание', icon: '🏭', grad: ['#f59e0b', '#d97706'] },
    { id: 'land',   label: 'Земельный участок',       icon: '🌳', grad: ['#84cc16', '#65a30d'] },
    { id: 'auto',   label: 'Автотранспорт',           icon: '🚛', grad: ['#f87171', '#ef4444'] },
    { id: 'equip',  label: 'Оборудование',            icon: '⚙️', grad: ['#94a3b8', '#64748b'] },
    { id: 'shop',   label: 'Торговое помещение',      icon: '🏪', grad: ['#2dd4bf', '#14b8a6'] }
  ];

  const PASSPORT_FIELDS = [
    'Кадастровый номер', 'Площадь', 'Земельный участок', 'Год постройки / выпуска',
    'Мощность', 'Состояние', 'Правоустанавливающие документы', 'Фотографии', 'Оценочная стоимость'
  ];

  /* ---------- генерация кредитов ---------- */

  // распределение по этапам: [stageId, количество]
  const DIST = [
    ['detect', 6], ['classify', 4], ['request', 8], ['tppCheck', 9], ['tppClaim', 6],
    ['tppSend', 4], ['court', 18], ['writ', 7], ['bpiCheck', 6], ['bpiOpen', 5],
    ['notify', 8], ['auction1', 9], ['auction2', 6], ['letter', 4], ['accept', 6],
    ['registry', 5], ['closed', 19]
  ];

  function borrowerName(type) {
    if (type === 'fiz') return pick(SURNAMES) + ' ' + pick(INITIALS) + ' ' + pick(INITIALS);
    return pick(FIRM_FORMS) + ' «' + pick(FIRM_NAMES) + '»';
  }

  function loanAmount(type) {
    // суммы в сумах
    if (type === 'fiz') return ri(60, 2200) * 1e6;          // 60 млн – 2,2 млрд
    return ri(500, 48000) * 1e6;                            // 0,5 – 48 млрд
  }

  let seq = 0;
  const LOANS = [];
  const PROPERTIES = [];
  const AUCTION_LOTS = [];

  function makeProperty(loan, status) {
    const t = pick(PROP_TYPES);
    const completeness = chance(0.55) ? 100 : ri(55, 95);
    let missing = [];
    if (completeness < 100) {
      const n = ri(1, 3);
      const pool = PASSPORT_FIELDS.slice();
      for (let i = 0; i < n; i++) missing.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
    }
    const value = Math.round(loan.amount * (ri(55, 85) / 100));
    const p = {
      id: 'OBJ-' + String(PROPERTIES.length + 1).padStart(3, '0'),
      loanId: loan.id,
      bank: loan.bank,
      region: loan.region,
      type: t.id,
      typeLabel: t.label,
      icon: t.icon,
      grad: t.grad,
      title: t.label + ', ' + loan.region.replace('обл.', 'область').replace('г. ', ''),
      area: t.id === 'land' ? ri(500, 25000) : ri(45, 4200),       // м² / сотки условно
      landPlot: (t.id === 'house' || t.id === 'plant' || t.id === 'land') ? ri(4, 120) / 10 : null, // га
      year: (t.id === 'auto' || t.id === 'equip') ? ri(2008, 2024) : ri(1975, 2023),
      power: (t.id === 'plant' || t.id === 'equip') ? ri(50, 1200) + ' кВт' : null,
      condition: pick(['Отличное', 'Хорошее', 'Удовлетворительное', 'Требует ремонта']),
      account: pick(['16701', '16703', '16705']),
      cadastre: completeness === 100 || !missing.includes('Кадастровый номер')
        ? ri(10, 14) + ':' + String(ri(1, 9)).padStart(2, '0') + ':' + String(ri(1, 99)).padStart(2, '0') + ':' + String(ri(100, 9999)).padStart(4, '0')
        : null,
      value,
      completeness,
      missing,
      status, // 'auction' | 'balance' | 'sold' | 'market'
      photos: ri(0, 6),
      docs: completeness === 100 ? 'Полный комплект' : 'Частично'
    };
    PROPERTIES.push(p);
    return p;
  }

  function makeLot(loan, prop, iteration, status) {
    const startPrice = Math.round(prop.value * 0.92);
    const price = iteration === 2 ? Math.round(startPrice * 0.75) : startPrice;
    const total = iteration === 2 ? 30 : 15;
    const passed = status === 'active' ? ri(1, total - 1) : total;
    const lot = {
      id: 'LOT-' + String(AUCTION_LOTS.length + 1).padStart(3, '0'),
      loanId: loan.id,
      propId: prop.id,
      title: prop.title,
      icon: prop.icon,
      grad: prop.grad,
      typeLabel: prop.typeLabel,
      region: prop.region,
      bank: loan.bank,
      iteration,
      startPrice,
      price,
      totalDays: total,
      daysLeft: status === 'active' ? total - passed : 0,
      bids: status === 'sold' ? ri(2, 14) : (chance(0.5) ? ri(0, 4) : 0),
      status, // 'active' | 'not_sold' | 'sold'
      soldPrice: status === 'sold' ? Math.round(price * (1 + ri(0, 18) / 100)) : null,
      endDate: status === 'active' ? daysAhead(total - passed) : daysAgo(ri(2, 60))
    };
    AUCTION_LOTS.push(lot);
    return lot;
  }

  DIST.forEach(([stageId, count]) => {
    const sIdx = SIDX[stageId];
    for (let k = 0; k < count; k++) {
      seq++;
      const type = chance(0.45) ? 'fiz' : 'yur';
      const bank = pick(BANKS).id;
      const region = pick(REGIONS);
      const amount = loanAmount(type);
      const id = 'NPL-2026-' + String(seq).padStart(4, '0');

      // история: длительности пройденных этапов
      const history = [];
      let totalDays = 0;
      for (let i = 0; i < sIdx; i++) {
        const st = STAGES[i];
        if (st.id === 'closed') continue;
        // юр. лица после writ идут через банк, физ — напрямую; для простоты все проходят все этапы
        const dur = Math.max(1, Math.round(st.sla * (0.5 + rand() * 1.3)));
        history.push({ stage: st.id, days: dur });
        totalDays += dur;
      }
      const stage = STAGES[sIdx];
      const slaBase = stage.sla || 10;
      const daysInStage = stage.id === 'closed' ? 0
        : Math.max(1, Math.round(slaBase * (0.3 + rand() * (chance(0.28) ? 2.2 : 1.0))));
      totalDays += daysInStage;

      const detectedAt = daysAgo(totalDays + ri(0, 10));
      let cursor = new Date(detectedAt.getTime());
      history.forEach(h => { h.date = new Date(cursor.getTime()); cursor = new Date(cursor.getTime() + h.days * DAY); });
      const stageEnteredAt = cursor;

      const loan = {
        id, type, bank, region, amount,
        borrower: borrowerName(type),
        contract: 'КД-' + ri(2019, 2025) + '/' + ri(100, 9999),
        rate: ri(14, 26),
        overdueDays: 90 + totalDays + ri(0, 60),
        stageIdx: sIdx,
        stageId,
        daysInStage,
        stageEnteredAt,
        detectedAt,
        history,
        outcome: null,
        court: null, enforcement: null, propId: null, lotId: null
      };

      // судебные данные
      if (sIdx >= SIDX.court) {
        const inst = sIdx === SIDX.court ? pick(['Первая инстанция', 'Первая инстанция', 'Первая инстанция', 'Апелляция', 'Апелляция', 'Кассация']) : 'Решение вынесено';
        loan.court = {
          type: type === 'fiz' ? 'Гражданский суд' : 'Экономический суд',
          caseNo: (type === 'fiz' ? '2-' : '4-') + ri(10, 17) + '-' + ri(1000, 9999) + '/2026',
          instance: inst,
          hearing: sIdx === SIDX.court ? daysAhead(ri(2, 28)) : null
        };
      }
      // исполнительное производство
      if (sIdx >= SIDX.bpiCheck) {
        loan.enforcement = {
          writNo: 'ИЛ-2026-' + ri(10000, 99999),
          caseNo: sIdx >= SIDX.bpiOpen ? 'ИД-2026-' + ri(10000, 99999) : null,
          voluntaryLeft: stageId === 'notify' ? Math.max(0, 15 - daysInStage) : null
        };
      }
      // имущество и лоты
      if (sIdx >= SIDX.auction1 && stageId !== 'closed') {
        const propStatus = sIdx >= SIDX.accept ? 'balance' : 'auction';
        const prop = makeProperty(loan, propStatus);
        loan.propId = prop.id;
        if (stageId === 'auction1') loan.lotId = makeLot(loan, prop, 1, 'active').id;
        else if (stageId === 'auction2') loan.lotId = makeLot(loan, prop, 2, 'active').id;
        else if (stageId === 'letter') loan.lotId = makeLot(loan, prop, 2, 'not_sold').id;
        else if (chance(0.7)) loan.lotId = makeLot(loan, prop, pick([1, 2]), 'not_sold').id;
      }
      // закрытые кредиты
      if (stageId === 'closed') {
        const r = rand();
        loan.outcome = r < 0.4 ? 'voluntary' : (r < 0.75 ? 'sold' : 'balance');
        loan.closedAt = daysAgo(ri(3, 330));
        if (loan.outcome === 'sold') {
          const prop = makeProperty(loan, 'sold');
          loan.propId = prop.id;
          loan.lotId = makeLot(loan, prop, pick([1, 2]), 'sold').id;
          loan.recovered = AUCTION_LOTS[AUCTION_LOTS.length - 1].soldPrice;
        } else if (loan.outcome === 'balance') {
          const prop = makeProperty(loan, 'balance');
          loan.propId = prop.id;
          loan.recovered = prop.value;
        } else {
          loan.recovered = loan.amount;
        }
      }

      LOANS.push(loan);
    }
  });

  /* пометить часть объектов на балансе как доступные на витрине */
  PROPERTIES.forEach(p => {
    p.onMarket = (p.status === 'balance' || p.status === 'auction') && chance(0.8);
    p.marketMode = p.onMarket ? (chance(0.75) ? 'Продажа' : 'Аренда') : null;
  });

  /* ---------- динамика за 12 месяцев ---------- */
  const MONTH_NAMES = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MONTHLY = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() - i, 1);
    const base = 14 + Math.round(6 * Math.sin((11 - i) / 2.2));
    MONTHLY.push({
      label: MONTH_NAMES[d.getMonth()] + ' ’' + String(d.getFullYear()).slice(2),
      detected: base + ri(-3, 5),
      closed: Math.max(2, base - ri(3, 8)),
      recovered: ri(28, 95) * 1e9
    });
  }

  /* ---------- AS-IS / Эффекты (из схемы) ---------- */
  const AS_IS = [
    'Отсутствие единого сквозного статуса по каждому кредиту, исполнительному документу и объекту имущества',
    'Межведомственное взаимодействие осуществляется в разных информационных контурах',
    'Сведения запрашиваются, консолидируются, сверяются и обновляются вручную — это замедляет аналитику и создаёт риск ошибок',
    'Нет оперативного мониторинга статуса исковых заявлений',
    'Судебные и исполнительные этапы отслеживаются с задержкой, вручную, путём запроса информации',
    'Сложно контролировать сроки исполнения на каждом этапе',
    'Высокая зависимость от человеческого фактора',
    'Недостаточно прозрачности по поиску и выявлению имущества должника',
    'Отсутствие единой базы имущества, принятого на баланс банков',
    'Ручное формирование отчётности'
  ];
  const EFFECTS = [
    'Цифровизация всех этапов принудительного взыскания',
    'Сокращение сроков обмена информацией между организациями',
    'Снижение ручной работы по обработке документов для всех организаций',
    'Повышение прозрачности процессов взыскания',
    'Участники платформы видят полный путь проблемного кредита',
    'Контроль «узких мест» — где именно тормозится процесс взыскания',
    'Отслеживание нормативных и внутренних сроков, отправка оповещений',
    'Единый цифровой паспорт имущества',
    'Контроль имущества на балансе банков',
    'Управленческая аналитика для Центрального банка',
    'Автоматическое формирование отчётности и дашбордов в реальном времени'
  ];

  /* ---------- отрасли экономики (для анализа причин по НИЗОМ) ---------- */
  // weight — доля в портфеле; baseRisk — базовый уровень риска отрасли (0..1);
  // driver — типичная причина проблемной задолженности в отрасли.
  const SECTORS = [
    { id: 'agro',          label: 'Сельское хозяйство',        weight: .16, baseRisk: .34, driver: 'Сезонность, засуха и волатильность закупочных цен' },
    { id: 'construction',  label: 'Строительство',             weight: .14, baseRisk: .40, driver: 'Заморозка объектов, кассовые разрывы, рост себестоимости' },
    { id: 'trade',         label: 'Оптовая и розничная торговля', weight: .13, baseRisk: .28, driver: 'Падение спроса, дефицит оборотных средств' },
    { id: 'manufacturing', label: 'Обрабатывающая промышленность', weight: .11, baseRisk: .26, driver: 'Износ оборудования, перебои поставок сырья' },
    { id: 'textile',       label: 'Текстиль и швейная отрасль', weight: .08, baseRisk: .31, driver: 'Валютные риски, зависимость от экспортных контрактов' },
    { id: 'energy',        label: 'Энергетика',                weight: .07, baseRisk: .18, driver: 'Тарифное регулирование, длинный инвестиционный цикл' },
    { id: 'transport',     label: 'Транспорт и логистика',     weight: .07, baseRisk: .27, driver: 'Рост цен на ГСМ, простои автопарка' },
    { id: 'realestate',    label: 'Недвижимость и аренда',     weight: .06, baseRisk: .33, driver: 'Снижение арендных ставок, высокая долговая нагрузка' },
    { id: 'mining',        label: 'Горнодобыча',               weight: .05, baseRisk: .22, driver: 'Сырьевые циклы, колебания мировых цен' },
    { id: 'food',          label: 'Пищевая промышленность',    weight: .05, baseRisk: .24, driver: 'Рост цен на сырьё, узкая маржа' },
    { id: 'services',      label: 'Услуги и HoReCa',           weight: .05, baseRisk: .30, driver: 'Чувствительность к спросу, низкая капитализация' },
    { id: 'consumer',      label: 'Потребительские кредиты',   weight: .03, baseRisk: .21, driver: 'Снижение доходов, потеря работы заёмщиком' }
  ];

  /* ---------- роли ---------- */
  const ROLES = [
    { id: 'cb',       label: 'Центральный банк',  sub: 'Служба по проблемным кредитам и активам — владелец платформы, контроль и мониторинг', icon: 'cb' },
    { id: 'bank',     label: 'Коммерческий банк', sub: 'Инициирует взыскание по кредитам с просрочкой 90+ дней, принимает имущество на баланс', icon: 'bank' },
    { id: 'tpp',      label: 'ТПП',               sub: 'Формирует и направляет исковые заявления в электронном виде', icon: 'tpp' },
    { id: 'court',    label: 'Суд',               sub: 'Экономический и гражданский суды — рассмотрение исков, исполнительные листы', icon: 'court' },
    { id: 'bpi',      label: 'БПИ',               sub: 'Бюро принудительного исполнения — исполнительные действия и взыскание', icon: 'bpi' },
    { id: 'investor', label: 'Инвестор / клиент', sub: 'Витрина и маркетплейс — просмотр доступных объектов имущества', icon: 'investor' }
  ];

  window.DB = {
    NOW, ORGS, STAGES, SIDX, BANKS, REGIONS, LOANS, PROPERTIES, AUCTION_LOTS,
    MONTHLY, AS_IS, EFFECTS, ROLES, PROP_TYPES, PASSPORT_FIELDS, SECTORS
  };
})();
