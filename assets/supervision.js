/* ============================================================
   NPL MONITORING PLATFORM — «Предписания и запросы»
   НИЗОМ, п. 8: право Службы ЦБ давать банкам обязательные
   предписания и запрашивать сведения у банков, судов, БПИ, ТПП
   и госорганов (единое окно / ЭДО).

   Модуль самостоятельный: читает живое состояние ENGINE, хранит
   свой реестр в localStorage ('npl_supervision'), отрисовывает
   раздел через window.SUPERVISION.render(el, ctx).
   В ENGINE ничего не пишет — детерминизм движка не затрагивается.
   ============================================================ */
(function () {
  'use strict';
  const ENG = window.ENGINE;
  const DB = window.DB;
  if (!ENG || !DB) return;
  const { BANKS, STAGES } = DB;

  /* ---------------- утилиты ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, a, b, c) => { const m = n % 100; if (m >= 11 && m <= 14) return c; const l = n % 10; return l === 1 ? a : (l >= 2 && l <= 4 ? b : c); };
  const daysWord = (n) => `${n} ${plural(n, 'день', 'дня', 'дней')}`;
  const pct = (v, d) => (v * 100).toFixed(d == null ? 1 : d) + '%';
  const bankOf = (id) => BANKS.find(b => b.id === id) || { id, name: id, short: id };
  const today = () => ENG.world.meta.day;
  const dateOf = (day) => { const d = ENG.dayToDate(day); return d ? new Date(d).toLocaleDateString('ru-RU') : '—'; };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const toast = (m) => { if (window.__toast) window.__toast(m); };

  const IC = {
    gavel: '<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10"/><path d="m16 16 6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    check: '<circle cx="12" cy="12" r="9.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="M12 22s8-3.6 8-10V5.4L12 2 4 5.4V12c0 6.4 8 10 8 10z"/>'
  };
  const icon = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;

  /* стили раздела живут здесь же, чтобы не делить styles.css с другими правками */
  if (typeof document !== 'undefined' && document.head && !document.getElementById('supStyles')) {
    const st = document.createElement('style'); st.id = 'supStyles';
    st.textContent = `
.sup-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.sup-head .sub{margin-bottom:0}
.sup-toggle{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--text-2);cursor:pointer;white-space:nowrap}
.sup-toggle input{width:16px;height:16px;accent-color:var(--primary)}
.sup-answer{margin-top:4px;font-size:12px;color:var(--green)}
.sup-link{color:var(--primary);font-weight:650;text-decoration:none;white-space:nowrap}
.sup-link:hover{text-decoration:underline}
.sup-journal{display:flex;flex-direction:column;gap:8px;max-height:340px;overflow-y:auto}
.sup-jrow{display:grid;grid-template-columns:8px 86px 1fr;gap:10px;align-items:baseline;font-size:13px}
.sup-jrow i{width:8px;height:8px;border-radius:50%;align-self:center}
.sup-form{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.sup-form label{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:650;color:var(--text-2)}
.sup-form label.wide{grid-column:1/-1}
.sup-form select,.sup-form input,.sup-form textarea{padding:9px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--surface);color:var(--text);font:inherit;font-size:13px;font-weight:500}
.sup-form select:focus,.sup-form input:focus,.sup-form textarea:focus{outline:none;border-color:var(--primary)}
.sup-form textarea{resize:vertical}
.sup-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}
.sup-kv{display:flex;flex-direction:column;gap:12px}
.sup-kv>div{display:grid;grid-template-columns:190px 1fr;gap:12px;font-size:13.5px}
.sup-kv span{color:var(--text-3)}
.sup-h4{margin:20px 0 10px;font-size:14px}
@media (max-width:640px){.sup-form{grid-template-columns:1fr}.sup-kv>div{grid-template-columns:1fr;gap:2px}.sup-jrow{grid-template-columns:8px 1fr}.sup-jrow .mut{grid-column:2}.sup-jrow span:last-child{grid-column:2}}`;
    document.head.appendChild(st);
  }

  /* ---------------- нормативы → основания для предписаний ---------------- */
  // breach(k) — нарушен ли норматив; term — срок исполнения, дней симуляции
  const RULES = [
    // пороги откалиброваны прогоном движка 0–240 дней: срабатывают у 1–4 банков из 10, а не у всех
    { id: 'npl', key: 'npl.ratioValue', fmt: 'pct', op: '>', limit: 0.15, term: 30,
      title: 'Доля NPL выше порога', order: 'Представить и исполнить план оздоровления кредитного портфеля, снизить долю NPL' },
    { id: 'collateral', key: 'collateral.coverage', fmt: 'pct', op: '<', limit: 0.65, term: 15,
      title: 'Недостаточное обеспечение NPL залогом', order: 'Довести покрытие проблемной задолженности залогом до нормативного уровня, провести переоценку залогов' },
    { id: 'recovery', key: 'recovery.rate', fmt: 'pct', op: '<', limit: 0.60, term: 30,
      title: 'Низкий уровень возврата средств', order: 'Представить план повышения эффективности взыскания (recovery rate)' },
    { id: 'sla', key: 'sla.compliance', fmt: 'pct', op: '<', limit: 0.70, term: 15,
      title: 'Нарушение сроков взыскания', order: 'Устранить нарушения сроков этапов принудительного взыскания' },
    { id: 'redefault', key: 'restruct.redefaultRate', fmt: 'pct', op: '>', limit: 0.35, term: 30,
      title: 'Высокий повторный дефолт после реструктуризации', order: 'Пересмотреть политику реструктуризации и критерии отбора заёмщиков' },
    { id: 'watch', key: 'stage2.share', fmt: 'pct', op: '>', limit: 0.27, term: 15,
      title: 'Рост потенциально проблемных кредитов (Stage 2)', order: 'Усилить мониторинг Stage 2 и представить меры по недопущению перехода в NPL' },
    { id: 'hhi', key: 'concentration.hhi', fmt: 'int', op: '>', limit: 1350, term: 30,
      title: 'Отраслевая концентрация риска', order: 'Снизить концентрацию кредитного риска по отраслям (HHI)' }
  ];
  const RULE = {}; RULES.forEach(r => RULE[r.id] = r);
  const fmtMetric = (r, v) => v == null || isNaN(v) ? '—' : (r.fmt === 'pct' ? pct(v) : String(Math.round(v)));
  const isBreach = (r, v) => v != null && !isNaN(v) && (r.op === '>' ? v > r.limit : v < r.limit);

  /* ---------------- адресаты запросов ---------------- */
  const GOV = [
    { id: 'cadastre', name: 'Агентство кадастра' },
    { id: 'tax', name: 'Налоговый комитет' },
    { id: 'justice', name: 'Министерство юстиции' },
    { id: 'traffic', name: 'МВД (регистрация транспорта)' }
  ];
  const ORG_LABEL = { tpp: 'ТПП', court: 'Суд', bpi: 'БПИ' };
  const TOPICS = [
    'Финансовое состояние заёмщика', 'Документы по залогу', 'Статус судебного дела',
    'Ход исполнительного производства', 'Регистрация имущества', 'План реструктуризации',
    'Причины возникновения просрочки', 'Иной запрос'
  ];
  function recipientLabel(to) {
    if (to.kind === 'bank') return bankOf(to.id).short;
    if (to.kind === 'gov') { const g = GOV.find(x => x.id === to.id); return g ? g.name : to.id; }
    return ORG_LABEL[to.kind] || to.kind;
  }

  /* ---------------- хранилище ---------------- */
  const LS = 'npl_supervision';
  const fresh = () => ({ v: 1, lastDay: 0, nextOrd: 1, nextReq: 1, auto: true, orders: [], requests: [], breachSince: {}, log: [], lastAutoReq: -999 });
  let S = fresh();
  try {
    const raw = JSON.parse(localStorage.getItem(LS));
    if (raw && raw.v === 1) S = Object.assign(fresh(), raw);
  } catch (e) { }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } };
  // meta — кого касается запись: { bank } для предписаний, { toKind, toId } для запросов.
  // По ней журнал фильтруется по ролям (без meta запись видит только ЦБ).
  const logEv = (text, kind, meta) => { S.log.push(Object.assign({ day: today(), text, kind: kind || 'info' }, meta)); if (S.log.length > 400) S.log.splice(0, S.log.length - 400); };
  const reqMeta = (to) => ({ toKind: to.kind, toId: to.id || null });
  function logVisible(e, scope) {
    if (scope.role === 'cb') return true;
    if (scope.role === 'bank') return e.bank === scope.bank || (e.toKind === 'bank' && e.toId === scope.bank);
    return e.toKind === scope.role;
  }
  const ordersInScope = (scope) => S.orders.filter(o => !scope.bank || o.bank === scope.bank);

  /* ---------------- предписания ---------------- */
  function issueOrder(bankId, ruleId, auto) {
    const r = RULE[ruleId]; const k = ENG.kpis(bankId) || {};
    const exists = S.orders.find(o => o.bank === bankId && o.rule === ruleId && isOpen(o));
    if (exists) return exists;
    const d = today();
    const o = {
      id: 'ПР-' + String(S.nextOrd++).padStart(4, '0'), bank: bankId, rule: ruleId,
      metricAtIssue: k[r.key], issuedDay: d, dueDay: d + r.term, status: 'issued', cycle: 0,
      auto: !!auto, history: [{ day: d, text: auto ? 'Выдано автоматически (нарушение ≥ 7 дней)' : 'Выдано Службой ЦБ' }]
    };
    o.reportAt = d + 5 + (hash(o.id) % 25);
    S.orders.push(o);
    logEv(`${o.id}: предписание ${bankOf(bankId).short} — ${r.title.toLowerCase()}`, 'order', { bank: bankId });
    return o;
  }
  const isOpen = (o) => ['issued', 'reported', 'overdue', 'sanction'].includes(o.status);
  function setOrder(o, status, text) {
    o.status = status; o.history.push({ day: today(), text });
    if (!isOpen(o)) o.closedDay = today();
    logEv(`${o.id} (${bankOf(o.bank).short}): ${text.toLowerCase()}`, status === 'executed' ? 'ok' : (status === 'overdue' || status === 'sanction' ? 'bad' : 'info'), { bank: o.bank });
  }

  /* ---------------- запросы сведений ---------------- */
  function createRequest(to, topic, text, term, loanId, auto) {
    const d = today();
    const id = 'ЗС-' + String(S.nextReq++).padStart(4, '0');
    // ответ «другой стороны» моделируется детерминированно: часть ответов приходит с опозданием
    const autoDay = d + 1 + (hash(id + topic) % (term + 5));
    const q = { id, to, topic, text: text || '', term, loanId: loanId || null, createdDay: d, dueDay: d + term, autoDay, status: 'open', auto: !!auto };
    S.requests.push(q);
    logEv(`${id}: запрос «${topic}» → ${recipientLabel(to)}`, 'req', reqMeta(to));
    return q;
  }
  function answerRequest(q, text, manual) {
    const d = today(); const late = d > q.dueDay;
    q.status = 'answered'; q.answeredDay = d; q.late = late;
    q.answer = text || (manual ? 'Ответ направлен' : 'Сведения представлены через ЭДО');
    logEv(`${q.id}: получен ответ — ${recipientLabel(q.to)}${late ? ' (с опозданием)' : ''}`, late ? 'bad' : 'ok', reqMeta(q.to));
  }

  /* ---------------- жизненный цикл: пересчёт по дням движка ---------------- */
  function evaluate() {
    const d = today();
    if (d < S.lastDay) { S = Object.assign(fresh(), { auto: S.auto }); }   // сброс симуляции
    S.lastDay = d;

    // 1) нарушения нормативов по банкам
    for (const b of BANKS) {
      const k = ENG.kpis(b.id) || {};
      for (const r of RULES) {
        const key = b.id + ':' + r.id;
        if (isBreach(r, k[r.key])) {
          if (S.breachSince[key] == null) S.breachSince[key] = d;
          if (S.auto && d - S.breachSince[key] >= 7) issueOrder(b.id, r.id, true);
        } else delete S.breachSince[key];
      }
    }
    // 2) статусы предписаний
    for (const o of S.orders) {
      if (!isOpen(o)) continue;
      const r = RULE[o.rule]; const v = (ENG.kpis(o.bank) || {})[r.key];
      if (!isBreach(r, v)) { setOrder(o, 'executed', `Нарушение устранено: ${fmtMetric(r, v)}`); continue; }
      if (o.status === 'issued' && d > o.dueDay) setOrder(o, 'overdue', 'Срок исполнения истёк');
      // банк отчитывается через ЭДО (модель): через 5–29 дней после выдачи / возврата
      if (['issued', 'overdue', 'sanction'].includes(o.status) && o.reportAt != null && d >= o.reportAt) {
        o.reportedText = 'Отчёт об исполнении (ЭДО): меры приняты, эффект ожидается';
        o.reportedDay = d; o.reportAt = null;
        setOrder(o, 'reported', 'Банк представил отчёт об исполнении');
      }
      // отчёт не подтверждается данными мониторинга 20 дней — возврат банку с новым сроком
      if (o.status === 'reported' && o.reportedDay != null && d - o.reportedDay >= 20) {
        o.cycle = (o.cycle || 0) + 1; o.dueDay = d + 15;
        o.reportAt = d + 5 + (hash(o.id + ':' + o.cycle) % 25);
        setOrder(o, 'issued', `Отчёт не подтверждён данными мониторинга — возвращено, новый срок ${dateOf(o.dueDay)}`);
      }
    }
    // 3) автозапросы: по самым «застрявшим» делам в суде и БПИ — раз в 10 дней
    if (S.auto && d - S.lastAutoReq >= 10) {
      S.lastAutoReq = d;
      const stuck = Object.values(ENG.world.npl)
        .filter(l => l.stageId !== 'closed')
        .map(l => { const st = STAGES[l.stageIdx]; return { l, st, over: st && st.sla > 0 ? l.daysInStage - st.sla : 0 }; })
        .filter(x => x.over > 0);
      // по одному кредиту не чаще раза в 30 дней — берём следующий по просрочке
      const recent = (loanId) => S.requests.some(q => q.loanId === loanId && (q.status !== 'answered' || d - q.createdDay < 30));
      const pickTop = (orgs) => stuck.filter(x => orgs.includes(x.st.org) && !recent(x.l.id)).sort((a, b) => b.over - a.over)[0];
      const c = pickTop(['court']), p = pickTop(['bpi']);
      if (c) createRequest({ kind: 'court' }, 'Статус судебного дела', `Превышение срока этапа «${c.st.short}» на ${daysWord(c.over)}`, 5, c.l.id, true);
      if (p) createRequest({ kind: 'bpi' }, 'Ход исполнительного производства', `Превышение срока этапа «${p.st.short}» на ${daysWord(p.over)}`, 5, p.l.id, true);
    }
    // 4) запросы: просрочка и модельные ответы
    for (const q of S.requests) {
      if (q.status === 'answered') continue;
      if (d >= q.autoDay) { answerRequest(q, null, false); continue; }
      if (q.status === 'open' && d > q.dueDay) { q.status = 'overdue'; logEv(`${q.id}: просрочен ответ — ${recipientLabel(q.to)}`, 'bad', reqMeta(q.to)); }
    }
    // ограничение размера реестра
    if (S.orders.length > 400) S.orders = S.orders.filter(isOpen).concat(S.orders.filter(o => !isOpen(o)).slice(-300));
    if (S.requests.length > 400) S.requests = S.requests.filter(q => q.status !== 'answered').concat(S.requests.filter(q => q.status === 'answered').slice(-300));
    save();
  }

  let evalTimer = null;
  ENG.bus.on('tick', () => {
    if (evalTimer) return;
    evalTimer = setTimeout(() => { evalTimer = null; evaluate(); }, 300);
  });
  // первичный пересчёт — не при загрузке скрипта (ENGINE.init() вызывается позже, в app.js),
  // а при первой отрисовке раздела или первом тике движка

  /* ---------------- метрики Службы ---------------- */
  function stats(scope) {
    const ords = S.orders.filter(o => !scope.bank || o.bank === scope.bank);
    const reqs = S.requests.filter(q => inbox(q, scope) || scope.role === 'cb');
    const closed = ords.filter(o => o.status === 'executed');
    const onTime = closed.filter(o => o.closedDay <= o.dueDay).length;
    const ans = reqs.filter(q => q.status === 'answered');
    const avgResp = ans.length ? ans.reduce((x, q) => x + (q.answeredDay - q.createdDay), 0) / ans.length : 0;
    return {
      open: ords.filter(isOpen).length,
      overdue: ords.filter(o => o.status === 'overdue' || o.status === 'sanction').length,
      executed: closed.length, onTimeRate: closed.length ? onTime / closed.length : 0,
      reqOpen: reqs.filter(q => q.status !== 'answered').length,
      reqOverdue: reqs.filter(q => q.status === 'overdue').length,
      avgResp, reqAnswered: ans.length
    };
  }
  function inbox(q, scope) {
    if (scope.role === 'bank') return q.to.kind === 'bank' && q.to.id === scope.bank;
    if (['tpp', 'court', 'bpi'].includes(scope.role)) return q.to.kind === scope.role;
    return false;
  }

  /* ---------------- отрисовка ---------------- */
  const ui = { tab: 'orders', ordFilter: 'open', reqFilter: 'open' };
  const ORD_ST = {
    issued: ['Выдано', 'var(--blue-soft)', 'var(--blue)'],
    reported: ['Отчёт на проверке', 'var(--violet-soft)', 'var(--violet)'],
    overdue: ['Просрочено', 'var(--red-soft)', 'var(--red)'],
    sanction: ['Меры воздействия', 'var(--red-soft)', 'var(--red)'],
    executed: ['Исполнено', 'var(--green-soft)', 'var(--green)'],
    withdrawn: ['Отозвано', 'var(--bg-soft)', 'var(--text-3)']
  };
  const REQ_ST = {
    open: ['Ожидает ответа', 'var(--blue-soft)', 'var(--blue)'],
    overdue: ['Просрочен', 'var(--red-soft)', 'var(--red)'],
    answered: ['Получен ответ', 'var(--green-soft)', 'var(--green)']
  };
  const badge = (m, s) => { const x = m[s] || [s, 'var(--bg-soft)', 'var(--text-3)']; return `<span class="pill" style="background:${x[1]};color:${x[2]}"><i class="pd"></i>${esc(x[0])}</span>`; };
  const left = (due) => { const n = due - today(); return n >= 0 ? `<span class="mut">ещё ${daysWord(n)}</span>` : `<span style="color:var(--red);font-weight:650">−${daysWord(-n)}</span>`; };
  const kpiCard = (ic, color, label, val, foot) => `
    <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--${color}-soft);color:var(--${color})">${icon(ic, 19)}</div><span class="k-label">${esc(label)}</span></div>
    <div class="k-val">${val}</div>${foot ? `<div class="k-foot">${foot}</div>` : ''}</div>`;

  function vViolations(scope) {
    const banks = scope.bank ? BANKS.filter(b => b.id === scope.bank) : BANKS;
    const rows = [];
    for (const b of banks) {
      const k = ENG.kpis(b.id) || {};
      for (const r of RULES) {
        if (!isBreach(r, k[r.key])) continue;
        const since = S.breachSince[b.id + ':' + r.id];
        const ord = S.orders.find(o => o.bank === b.id && o.rule === r.id && isOpen(o));
        rows.push({ b, r, v: k[r.key], since, ord });
      }
    }
    rows.sort((a, b) => (a.ord ? 1 : 0) - (b.ord ? 1 : 0) || (a.since || 0) - (b.since || 0));
    return `
    <div class="card mt anim">
      <div class="sup-head"><div><h3>Нарушения нормативов</h3><div class="sub">Выявляются автоматически по живым KPI банков · основание для предписания</div></div>
      ${scope.role === 'cb' ? `<label class="sup-toggle"><input type="checkbox" id="supAuto" ${S.auto ? 'checked' : ''}> Автовыдача через 7 дней</label>` : ''}</div>
      ${rows.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Банк</th><th>Норматив</th><th>Факт</th><th>Порог</th><th>Длится</th><th></th></tr></thead>
        <tbody>${rows.map(x => `<tr>
          <td class="b">${esc(x.b.short)}</td>
          <td>${esc(x.r.title)}</td>
          <td><b style="color:var(--red)">${fmtMetric(x.r, x.v)}</b></td>
          <td class="mut">${x.r.op} ${fmtMetric(x.r, x.r.limit)}</td>
          <td>${x.since != null ? daysWord(today() - x.since) : '—'}</td>
          <td style="white-space:nowrap">${x.ord ? `<span class="mut">${esc(x.ord.id)} · ${badge(ORD_ST, x.ord.status)}</span>` :
            (scope.role === 'cb' ? `<button class="btn small" data-sup-issue="${x.b.id}|${x.r.id}">${icon('gavel', 14)} Выдать предписание</button>` : '<span class="mut">предписание не выдано</span>')}</td>
        </tr>`).join('')}</tbody></table></div>` : '<div class="empty">Нарушений нормативов нет</div>'}
    </div>`;
  }

  function vOrders(scope) {
    let ords = S.orders.filter(o => !scope.bank || o.bank === scope.bank);
    if (ui.ordFilter === 'open') ords = ords.filter(isOpen);
    else if (ui.ordFilter === 'overdue') ords = ords.filter(o => o.status === 'overdue' || o.status === 'sanction');
    else if (ui.ordFilter === 'closed') ords = ords.filter(o => !isOpen(o));
    ords = ords.slice().sort((a, b) => b.issuedDay - a.issuedDay || (b.id > a.id ? 1 : -1)).slice(0, 60);
    const f = (id, l) => `<button class="tab${ui.ordFilter === id ? ' sel' : ''}" data-sup-of="${id}">${l}</button>`;
    return `
    <div class="card mt anim">
      <div class="sup-head"><div><h3>Обязательные предписания</h3><div class="sub">Срок, статус исполнения, отчёты банков и меры воздействия</div></div>
      <button class="btn small" id="supCsv">${icon('download', 14)} CSV</button></div>
      <div class="tabs">${f('open', 'Действующие')}${f('overdue', 'Просроченные')}${f('closed', 'Закрытые')}${f('all', 'Все')}</div>
      ${ords.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>№</th><th>Банк</th><th>Требование</th><th>Выдано</th><th>Срок</th><th>Статус</th><th></th></tr></thead>
        <tbody>${ords.map(o => { const r = RULE[o.rule]; return `<tr>
          <td class="b" style="white-space:nowrap">${esc(o.id)}</td>
          <td>${esc(bankOf(o.bank).short)}</td>
          <td><div>${esc(r.order)}</div><div class="mut">при выдаче: ${fmtMetric(r, o.metricAtIssue)} (${r.op} ${fmtMetric(r, r.limit)})${o.auto ? ' · авто' : ''}</div></td>
          <td style="white-space:nowrap">${dateOf(o.issuedDay)}</td>
          <td style="white-space:nowrap">${dateOf(o.dueDay)}<br>${isOpen(o) ? left(o.dueDay) : ''}</td>
          <td>${badge(ORD_ST, o.status)}</td>
          <td style="white-space:nowrap">${orderActions(o, scope)}</td>
        </tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Нет предписаний в этой категории</div>'}
    </div>`;
  }
  function orderActions(o, scope) {
    const a = [`<button class="btn small" data-sup-ord="${o.id}">Карточка</button>`];
    if (scope.role === 'cb') {
      if (o.status === 'reported') a.push(`<button class="btn small" data-sup-accept="${o.id}">${icon('check', 14)} Принять</button>`);
      if (o.status === 'overdue') a.push(`<button class="btn small" data-sup-sanction="${o.id}">${icon('shield', 14)} Меры</button>`);
    }
    if (scope.role === 'bank' && (o.status === 'issued' || o.status === 'overdue' || o.status === 'sanction'))
      a.push(`<button class="btn small" data-sup-report="${o.id}">${icon('send', 14)} Отчитаться</button>`);
    return a.join(' ');
  }

  function vRequests(scope) {
    let reqs = scope.role === 'cb' ? S.requests : S.requests.filter(q => inbox(q, scope));
    if (ui.reqFilter === 'open') reqs = reqs.filter(q => q.status !== 'answered');
    else if (ui.reqFilter === 'overdue') reqs = reqs.filter(q => q.status === 'overdue');
    else if (ui.reqFilter === 'answered') reqs = reqs.filter(q => q.status === 'answered');
    reqs = reqs.slice().sort((a, b) => b.createdDay - a.createdDay || (b.id > a.id ? 1 : -1)).slice(0, 60);
    const f = (id, l) => `<button class="tab${ui.reqFilter === id ? ' sel' : ''}" data-sup-rf="${id}">${l}</button>`;
    return `
    <div class="card mt anim">
      <div class="sup-head"><div><h3>${scope.role === 'cb' ? 'Запросы сведений' : 'Входящие запросы Службы ЦБ'}</h3>
        <div class="sub">${scope.role === 'cb' ? 'Банки, ТПП, суды, БПИ и госорганы · единое окно / ЭДО' : 'Ответ — в установленный срок через ЭДО'}</div></div>
      ${scope.role === 'cb' ? `<button class="btn small primary" id="supNewReq">${icon('plus', 14)} Новый запрос</button>` : ''}</div>
      <div class="tabs">${f('open', 'Ожидают ответа')}${f('overdue', 'Просроченные')}${f('answered', 'С ответом')}${f('all', 'Все')}</div>
      ${reqs.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>№</th>${scope.role === 'cb' ? '<th>Адресат</th>' : ''}<th>Тема</th><th>Кредит</th><th>Отправлен</th><th>Срок</th><th>Статус</th><th></th></tr></thead>
        <tbody>${reqs.map(q => `<tr>
          <td class="b" style="white-space:nowrap">${esc(q.id)}</td>
          ${scope.role === 'cb' ? `<td>${esc(recipientLabel(q.to))}</td>` : ''}
          <td><div>${esc(q.topic)}</div>${q.text ? `<div class="mut">${esc(q.text)}</div>` : ''}${q.answer ? `<div class="sup-answer">↳ ${esc(q.answer)}</div>` : ''}</td>
          <td>${q.loanId ? `<a href="#/loans/${encodeURIComponent(q.loanId)}" class="sup-link">${esc(q.loanId)}</a>` : '<span class="mut">—</span>'}</td>
          <td style="white-space:nowrap">${dateOf(q.createdDay)}</td>
          <td style="white-space:nowrap">${dateOf(q.dueDay)}<br>${q.status !== 'answered' ? left(q.dueDay) : (q.late ? '<span style="color:var(--red)">с опозданием</span>' : '<span class="mut">в срок</span>')}</td>
          <td>${badge(REQ_ST, q.status)}</td>
          <td>${q.status !== 'answered' && scope.role !== 'cb' ? `<button class="btn small" data-sup-answer="${q.id}">${icon('send', 14)} Ответить</button>` : ''}</td>
        </tr>`).join('')}</tbody></table></div>` : '<div class="empty">Запросов нет</div>'}
    </div>`;
  }

  function vDiscipline() {
    const rows = BANKS.map(b => {
      const o = S.orders.filter(x => x.bank === b.id);
      const q = S.requests.filter(x => x.to.kind === 'bank' && x.to.id === b.id);
      const ex = o.filter(x => x.status === 'executed');
      return {
        b, open: o.filter(isOpen).length, overdue: o.filter(x => x.status === 'overdue' || x.status === 'sanction').length,
        sanction: o.filter(x => x.status === 'sanction').length,
        onTime: ex.length ? ex.filter(x => x.closedDay <= x.dueDay).length / ex.length : null,
        reqLate: q.filter(x => x.status === 'overdue' || x.late).length
      };
    }).map(r => Object.assign(r, { score: r.overdue * 3 + r.sanction * 4 + r.open + r.reqLate * 2 }))
      .sort((a, b) => b.score - a.score);
    return `
    <div class="card mt anim">
      <h3>Исполнительская дисциплина банков</h3><div class="sub">Чем выше балл — тем больше внимания требует банк</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Банк</th><th>Действующие</th><th>Просрочено</th><th>Меры</th><th>Исполнено в срок</th><th>Просроч. ответы</th><th>Балл</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td class="b">${esc(r.b.name)}</td><td>${r.open}</td>
          <td>${r.overdue ? `<b style="color:var(--red)">${r.overdue}</b>` : 0}</td><td>${r.sanction}</td>
          <td>${r.onTime == null ? '<span class="mut">—</span>' : pct(r.onTime, 0)}</td><td>${r.reqLate}</td>
          <td><b>${r.score}</b></td></tr>`).join('')}</tbody></table></div>
    </div>`;
  }

  function vJournal(scope) {
    const items = S.log.filter(e => logVisible(e, scope)).slice(-14).reverse();
    const col = { ok: 'var(--green)', bad: 'var(--red)', order: 'var(--primary)', req: 'var(--teal)', info: 'var(--text-3)' };
    return `
    <div class="card mt anim">
      <h3>Журнал Службы</h3><div class="sub">Последние действия по предписаниям и запросам</div>
      ${items.length ? `<div class="sup-journal">${items.map(e => `<div class="sup-jrow"><i style="background:${col[e.kind] || col.info}"></i><span class="mut">${dateOf(e.day)}</span><span>${esc(e.text)}</span></div>`).join('')}</div>` : '<div class="empty">Пока пусто</div>'}
    </div>`;
  }

  function view(scope) {
    const st = stats(scope);
    const isCb = scope.role === 'cb', isBank = scope.role === 'bank';
    const orgOnly = !isCb && !isBank;
    const head = `
    <div class="page-head">
      <div><h1>Предписания и запросы</h1>
      <p>НИЗОМ, п. 8 — обязательные предписания банкам и запросы сведений у банков, судов, БПИ, ТПП и госорганов${isBank ? ` · ${esc(bankOf(scope.bank).name)}` : ''}</p></div>
    </div>`;
    const kpis = orgOnly ? `
    <div class="grid g-3 anim">
      ${kpiCard('inbox', 'blue', 'Ожидают ответа', st.reqOpen)}
      ${kpiCard('alert', 'red', 'Просрочены', st.reqOverdue)}
      ${kpiCard('clock', 'teal', 'Ср. время ответа', st.reqAnswered ? st.avgResp.toFixed(1) + ' <small>дн.</small>' : '—')}
    </div>` : `
    <div class="grid g-4 anim">
      ${kpiCard('gavel', 'primary', 'Действующие предписания', st.open, st.overdue ? `<span style="color:var(--red);font-weight:650">${st.overdue} просрочено</span>` : 'просрочек нет')}
      ${kpiCard('check', 'green', 'Исполнено в срок', st.executed ? pct(st.onTimeRate, 0) : '—', `исполнено всего: ${st.executed}`)}
      ${kpiCard('send', 'teal', isCb ? 'Запросы без ответа' : 'Входящие запросы', st.reqOpen, st.reqOverdue ? `<span style="color:var(--red);font-weight:650">${st.reqOverdue} просрочено</span>` : 'в пределах срока')}
      ${kpiCard('clock', 'amber', 'Ср. время ответа', st.reqAnswered ? st.avgResp.toFixed(1) + ' <small>дн.</small>' : '—', `ответов: ${st.reqAnswered}`)}
    </div>`;
    if (orgOnly) return head + kpis + vRequests(scope) + vJournal(scope);
    const tabs = `<div class="tabs mt">
      <button class="tab${ui.tab === 'orders' ? ' sel' : ''}" data-sup-tab="orders">Предписания</button>
      <button class="tab${ui.tab === 'requests' ? ' sel' : ''}" data-sup-tab="requests">Запросы сведений</button>
      ${isCb ? `<button class="tab${ui.tab === 'discipline' ? ' sel' : ''}" data-sup-tab="discipline">Дисциплина банков</button>` : ''}
    </div>`;
    let body = '';
    if (ui.tab === 'requests') body = vRequests(scope);
    else if (ui.tab === 'discipline' && isCb) body = vDiscipline();
    else body = vViolations(scope) + vOrders(scope);
    return head + kpis + tabs + body + vJournal(scope);
  }

  /* ---------------- модальные окна ---------------- */
  function modal(title, sub, body, onOk, okLabel) {
    if (window.__closeModal) window.__closeModal();
    const back = document.createElement('div');
    back.className = 'modal-back'; back.id = 'modalBack';
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head"><div><h3>${esc(title)}</h3>${sub ? `<small>${esc(sub)}</small>` : ''}</div><button class="modal-x" data-x aria-label="Закрыть">✕</button></div>
      ${body}
      ${onOk ? `<div class="sup-actions"><button class="btn" data-x>Отмена</button><button class="btn primary" data-ok>${esc(okLabel || 'Готово')}</button></div>` : ''}
    </div>`;
    const close = () => back.remove();
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-x]')) close(); });
    const ok = back.querySelector('[data-ok]');
    if (ok) ok.addEventListener('click', () => { if (onOk(back) !== false) close(); });
    document.body.appendChild(back);
    const first = back.querySelector('select, textarea, input'); if (first) first.focus();
    return back;
  }

  function orderCard(o) {
    const r = RULE[o.rule]; const v = (ENG.kpis(o.bank) || {})[r.key];
    modal(`Предписание ${o.id}`, `${bankOf(o.bank).name} · ${ORD_ST[o.status][0]}`, `
      <div class="sup-kv">
        <div><span>Основание</span><b>${esc(r.title)}</b></div>
        <div><span>Требование</span><b>${esc(r.order)}</b></div>
        <div><span>Показатель при выдаче / сейчас</span><b>${fmtMetric(r, o.metricAtIssue)} → ${fmtMetric(r, v)} (порог ${r.op} ${fmtMetric(r, r.limit)})</b></div>
        <div><span>Выдано / срок</span><b>${dateOf(o.issuedDay)} → ${dateOf(o.dueDay)}</b></div>
        ${o.reportedText ? `<div><span>Отчёт банка</span><b>${esc(o.reportedText)}</b></div>` : ''}
      </div>
      <h4 class="sup-h4">История</h4>
      <div class="sup-journal">${o.history.map(h => `<div class="sup-jrow"><i style="background:var(--primary)"></i><span class="mut">${dateOf(h.day)}</span><span>${esc(h.text)}</span></div>`).join('')}</div>`);
  }

  function newRequestForm(rerender) {
    const loanIds = Object.values(ENG.world.npl).filter(l => l.stageId !== 'closed').slice(0, 400).map(l => l.id);
    modal('Новый запрос сведений', 'НИЗОМ п. 8 — запрос у банков, судов, БПИ, ТПП и госорганов', `
      <div class="sup-form">
        <label>Адресат<select id="sfTo">
          <optgroup label="Коммерческие банки">${BANKS.map(b => `<option value="bank|${b.id}">${esc(b.name)}</option>`).join('')}</optgroup>
          <optgroup label="Участники процесса"><option value="tpp|">ТПП</option><option value="court|">Суд</option><option value="bpi|">БПИ</option></optgroup>
          <optgroup label="Госорганы">${GOV.map(g => `<option value="gov|${g.id}">${esc(g.name)}</option>`).join('')}</optgroup>
        </select></label>
        <label>Тема<select id="sfTopic">${TOPICS.map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
        <label>Кредит (необязательно)<input id="sfLoan" list="sfLoans" placeholder="например, ${esc(loanIds[0] || '')}"><datalist id="sfLoans">${loanIds.map(i => `<option value="${esc(i)}">`).join('')}</datalist></label>
        <label>Срок ответа<select id="sfTerm"><option value="3">3 дня</option><option value="5" selected>5 дней</option><option value="10">10 дней</option><option value="15">15 дней</option></select></label>
        <label class="wide">Содержание<textarea id="sfText" rows="3" placeholder="Какие сведения требуются"></textarea></label>
      </div>`, (m) => {
      const [kind, id] = m.querySelector('#sfTo').value.split('|');
      const loan = m.querySelector('#sfLoan').value.trim();
      if (loan && !ENG.world.npl[loan]) { toast('Кредит не найден: ' + loan); return false; }
      const q = createRequest({ kind, id: id || null }, m.querySelector('#sfTopic').value, m.querySelector('#sfText').value.trim(), +m.querySelector('#sfTerm').value, loan || null, false);
      save(); toast(`Запрос ${q.id} отправлен: ${recipientLabel(q.to)}`); rerender();
    }, 'Отправить');
  }

  /* ---------------- CSV ---------------- */
  function csvOrders(scope) {
    const head = ['№', 'Банк', 'Основание', 'Требование', 'Выдано', 'Срок', 'Статус', 'Показатель при выдаче'];
    const rows = ordersInScope(scope).map(o => { const r = RULE[o.rule]; return [o.id, bankOf(o.bank).name, r.title, r.order, dateOf(o.issuedDay), dateOf(o.dueDay), ORD_ST[o.status][0], fmtMetric(r, o.metricAtIssue)]; });
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = '﻿' + [head, ...rows].map(r => r.map(q).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'npl-predpisaniya.csv'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------------- монтирование ---------------- */
  function render(el, ctx) {
    const scope = { role: ctx.role, bank: ctx.role === 'bank' ? ctx.bankId : null };
    const rerender = () => render(el, ctx);
    if (S.lastDay !== today()) evaluate();
    el.innerHTML = view(scope);
    const root = el;
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(n => n.addEventListener('click', () => fn(n)));
    on('[data-sup-tab]', n => { ui.tab = n.dataset.supTab; rerender(); });
    on('[data-sup-of]', n => { ui.ordFilter = n.dataset.supOf; rerender(); });
    on('[data-sup-rf]', n => { ui.reqFilter = n.dataset.supRf; rerender(); });
    on('[data-sup-issue]', n => {
      const [b, r] = n.dataset.supIssue.split('|');
      const o = issueOrder(b, r, false); save(); toast(`Предписание ${o.id} направлено в ${bankOf(b).short}`); rerender();
    });
    on('[data-sup-ord]', n => { const o = S.orders.find(x => x.id === n.dataset.supOrd); if (o) orderCard(o); });
    on('[data-sup-accept]', n => { const o = S.orders.find(x => x.id === n.dataset.supAccept); if (o) { setOrder(o, 'executed', 'Отчёт принят Службой ЦБ'); save(); toast(`${o.id}: исполнение принято`); rerender(); } });
    on('[data-sup-sanction]', n => {
      const o = S.orders.find(x => x.id === n.dataset.supSanction); if (!o) return;
      modal(`Меры воздействия · ${o.id}`, bankOf(o.bank).name, `
        <div class="sup-form"><label class="wide">Мера<select id="sfSan">
          <option>Штраф в соответствии с законодательством</option>
          <option>Ограничение отдельных банковских операций</option>
          <option>Требование о замене руководителя подразделения</option>
          <option>Внеплановая проверка</option></select></label></div>`,
        (m) => { const v = m.querySelector('#sfSan').value; o.dueDay = today() + 15; o.cycle = (o.cycle || 0) + 1; o.reportAt = today() + 5 + (hash(o.id + ':' + o.cycle) % 10); setOrder(o, 'sanction', `Применена мера: ${v.toLowerCase()}; новый срок ${dateOf(o.dueDay)}`); save(); toast(`${o.id}: применены меры воздействия`); rerender(); }, 'Применить');
    });
    on('[data-sup-report]', n => {
      const o = S.orders.find(x => x.id === n.dataset.supReport); if (!o) return;
      modal(`Отчёт об исполнении · ${o.id}`, RULE[o.rule].order, `
        <div class="sup-form"><label class="wide">Принятые меры<textarea id="sfRep" rows="4" placeholder="Опишите принятые меры и сроки"></textarea></label></div>`,
        (m) => { const t = m.querySelector('#sfRep').value.trim(); if (!t) { toast('Опишите принятые меры'); return false; } o.reportedText = t; o.reportedDay = today(); o.reportAt = null; setOrder(o, 'reported', 'Банк представил отчёт об исполнении'); save(); toast(`${o.id}: отчёт направлен в Службу ЦБ`); rerender(); }, 'Отправить отчёт');
    });
    on('[data-sup-answer]', n => {
      const q = S.requests.find(x => x.id === n.dataset.supAnswer); if (!q) return;
      modal(`Ответ на запрос ${q.id}`, q.topic + (q.loanId ? ' · ' + q.loanId : ''), `
        ${q.text ? `<p class="mut" style="margin-bottom:12px">${esc(q.text)}</p>` : ''}
        <div class="sup-form"><label class="wide">Ответ<textarea id="sfAns" rows="4" placeholder="Сведения по запросу"></textarea></label></div>`,
        (m) => { const t = m.querySelector('#sfAns').value.trim(); if (!t) { toast('Введите текст ответа'); return false; } answerRequest(q, t, true); save(); toast(`${q.id}: ответ направлен`); rerender(); }, 'Отправить');
    });
    const nr = root.querySelector('#supNewReq'); if (nr) nr.addEventListener('click', () => newRequestForm(rerender));
    const csv = root.querySelector('#supCsv'); if (csv) csv.addEventListener('click', () => csvOrders(scope));
    const auto = root.querySelector('#supAuto');
    if (auto) auto.addEventListener('change', () => { S.auto = auto.checked; save(); toast(S.auto ? 'Автовыдача предписаний включена' : 'Автовыдача предписаний выключена'); });
  }

  /* счётчик для бейджа в меню: просроченные предписания / входящие запросы */
  function badgeCount(ctx) {
    const scope = { role: ctx.role, bank: ctx.role === 'bank' ? ctx.bankId : null };
    const st = stats(scope);
    return ctx.role === 'cb' ? st.overdue + st.reqOverdue : (ctx.role === 'bank' ? st.overdue + st.reqOpen : st.reqOpen);
  }

  window.SUPERVISION = { render, evaluate, badgeCount, RULES, _state: () => S, _reset: () => { S = fresh(); save(); } };
})();
