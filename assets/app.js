/* ============================================================
   NPL MONITORING PLATFORM — приложение (SPA, vanilla JS)
   ============================================================ */
(function () {
  'use strict';
  const { NOW, ORGS, STAGES, SIDX, BANKS, REGIONS, LOANS, PROPERTIES, AUCTION_LOTS,
    MONTHLY, AS_IS, EFFECTS, ROLES } = window.DB;

  /* ================= ИКОНКИ (lucide-style) ================= */
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    loans: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/>',
    process: '<circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M5 8.4v2.1a3 3 0 0 0 3 3h1.5M19 8.4v2.1a3 3 0 0 1-3 3h-1.5"/>',
    court: '<path d="M3 21h18"/><path d="M5 21v-8M9.5 21v-8M14.5 21v-8M19 21v-8"/><path d="M12 3 3 9h18l-9-6z"/>',
    bpi: '<path d="M12 22s8-3.6 8-10V5.4L12 2 4 5.4V12c0 6.4 8 10 8 10z"/><path d="m9 11.6 2.1 2.1L15.4 9"/>',
    auction: '<path d="M13.6 3.2 20.8 10.4a2 2 0 0 1 0 2.8l-5.6 5.6a2 2 0 0 1-2.8 0L5.2 11.6V4.2a1 1 0 0 1 1-1h7.4z"/><circle cx="9" cy="8" r="1.4"/>',
    property: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9.5 21v-4h5v4"/>',
    market: '<path d="M6 2 3 6v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    reports: '<path d="M12 20V10M18 20V4M6 20v-6"/>',
    moderation: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path d="M14 2v6h6"/><path d="m9 14.5 2 2 4-4"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    check: '<circle cx="12" cy="12" r="9.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    money: '<circle cx="12" cy="12" r="9.5"/><path d="M14.8 9.2A3 3 0 0 0 9.6 10c0 3 5 1.5 5 4.5a3 3 0 0 1-5.3.9M12 6.5V8M12 16v1.5"/>',
    bank: '<path d="M3 21h18"/><path d="M5 21v-8M9.5 21v-8M14.5 21v-8M19 21v-8"/><path d="M12 3 3 9h18l-9-6z"/>',
    tpp: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    cb: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/><path d="M12 2.5v2M21.5 12h-2M12 21.5v-2M2.5 12h2"/>',
    investor: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>',
    play: '<path d="M7 4v16l13-8L7 4z"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    stepf: '<path d="M5 4l11 8-11 8z"/><path d="M19 5v14"/>',
    radar: '<path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6a6 6 0 1 0 6 6"/><circle cx="12" cy="12" r="1.6"/><path d="m12 12 7-7"/>',
    pie: '<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    gavel: '<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10"/><path d="m16 16 6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>'
  };
  const icon = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;

  /* ================= УТИЛИТЫ ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = new Intl.NumberFormat('ru-RU');

  function fmtMoney(n) {
    if (n == null) return '—';
    if (n >= 1e12) return (n / 1e12).toFixed(2).replace('.', ',') + ' трлн';
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',') + ' млрд';
    if (n >= 1e6) return Math.round(n / 1e6) + ' млн';
    return nf.format(n);
  }
  const fmtSum = (n) => fmtMoney(n) + ' сум';
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('ru-RU') : '—';
  const plural = (n, a, b, c) => { const m = n % 100; if (m >= 11 && m <= 14) return c; const l = n % 10; return l === 1 ? a : (l >= 2 && l <= 4 ? b : c); };
  const daysWord = (n) => `${n} ${plural(n, 'день', 'дня', 'дней')}`;

  const stageOf = (l) => STAGES[l.stageIdx];
  const orgOf = (l) => ORGS[stageOf(l).org];
  const bankOf = (id) => BANKS.find(b => b.id === id);
  const slaOver = (l) => { const s = stageOf(l); return s.sla > 0 && l.daysInStage > s.sla ? l.daysInStage - s.sla : 0; };

  function pill(l) {
    const s = stageOf(l), o = ORGS[s.org];
    return `<span class="pill" style="background:${o.soft};color:${o.color}"><i class="pd"></i>${esc(s.short)}</span>`;
  }
  function orgPill(orgId, text) {
    const o = ORGS[orgId];
    return `<span class="pill" style="background:${o.soft};color:${o.color}"><i class="pd"></i>${esc(text || o.label)}</span>`;
  }

  /* ================= СОСТОЯНИЕ ================= */
  const state = {
    role: null, bankId: null,
    notifOpen: false,
    filters: { q: '', bank: '', region: '', type: '', org: '' },
    page: 1, perPage: 12,
    marketType: '', reportTab: 'banks'
  };

  function myLoans() {
    let arr = LOANS;
    if (state.role === 'bank' && state.bankId) arr = arr.filter(l => l.bank === state.bankId);
    return arr;
  }
  function myProps() {
    let arr = PROPERTIES;
    if (state.role === 'bank' && state.bankId) arr = arr.filter(p => p.bank === state.bankId);
    return arr;
  }
  function myLots() {
    let arr = AUCTION_LOTS;
    if (state.role === 'bank' && state.bankId) arr = arr.filter(p => p.bank === state.bankId);
    return arr;
  }
  const alerts = () => myLoans().filter(l => slaOver(l) > 0).sort((a, b) => slaOver(b) - slaOver(a));

  /* ================= НАВИГАЦИЯ ПО РОЛЯМ ================= */
  const NAV = [
    { id: 'dashboard', label: 'Мониторинг', icon: 'dashboard', group: 'Разделы', roles: ['cb', 'bank', 'tpp', 'court', 'bpi'] },
    { id: 'loans', label: 'Кредиты NPL', icon: 'loans', group: 'Разделы', roles: ['cb', 'bank', 'tpp'] },
    { id: 'process', label: 'Карта процесса', icon: 'process', group: 'Разделы', roles: ['cb', 'bank', 'tpp', 'court', 'bpi'] },
    { id: 'court', label: 'Судебные дела', icon: 'court', group: 'Разделы', roles: ['cb', 'bank', 'tpp', 'court'] },
    { id: 'enforcement', label: 'Исполнение · БПИ', icon: 'bpi', group: 'Разделы', roles: ['cb', 'bank', 'bpi'] },
    { id: 'auction', label: 'Е-Аукцион', icon: 'auction', group: 'Разделы', roles: ['cb', 'bank', 'bpi', 'investor'] },
    { id: 'property', label: 'Реестр имущества', icon: 'property', group: 'Разделы', roles: ['cb', 'bank'] },
    { id: 'market', label: 'Витрина · Marketplace', icon: 'market', group: 'Разделы', roles: ['cb', 'bank', 'investor'] },
    // Надзор и аналитика — по НИЗОМ Службы мониторинга проблемных активов ЦБ
    { id: 'earlywarning', label: 'Раннее предупреждение', icon: 'radar', group: 'Надзор и аналитика', roles: ['cb', 'bank'] },
    { id: 'sectors', label: 'Отрасли и причины', icon: 'pie', group: 'Надзор и аналитика', roles: ['cb', 'bank'] },
    { id: 'restructuring', label: 'Реструктуризация', icon: 'refresh', group: 'Надзор и аналитика', roles: ['cb', 'bank'] },
    { id: 'reports', label: 'Отчётность', icon: 'reports', group: 'Надзор и аналитика', roles: ['cb', 'bank', 'tpp', 'court', 'bpi'] },
    { id: 'cb-service', label: 'Служба ЦБ', icon: 'building', group: 'Надзор и аналитика', roles: ['cb'] },
    { id: 'moderation', label: 'Модерация данных', icon: 'moderation', group: 'Надзор и аналитика', roles: ['cb'] },
    { id: 'supervision', label: 'Предписания и запросы', icon: 'gavel', group: 'Надзор и аналитика', roles: ['cb', 'bank', 'tpp', 'court', 'bpi'] }
  ];
  const NAV_GROUPS = ['Разделы', 'Надзор и аналитика'];
  const allowedNav = () => NAV.filter(n => n.roles.includes(state.role));
  const homeView = () => state.role === 'investor' ? 'market' : 'dashboard';

  /* ================= СЕССИЯ / ТЕМА ================= */
  function saveSession() { localStorage.setItem('npl_session', JSON.stringify({ role: state.role, bankId: state.bankId })); }
  function loadSession() {
    try { const s = JSON.parse(localStorage.getItem('npl_session')); if (s && s.role) { state.role = s.role; state.bankId = s.bankId; return true; } } catch (e) { }
    return false;
  }
  function applyTheme() {
    document.documentElement.dataset.theme = localStorage.getItem('npl_theme') || 'light';
  }
  function toggleTheme() {
    const cur = document.documentElement.dataset.theme;
    localStorage.setItem('npl_theme', cur === 'dark' ? 'light' : 'dark');
    applyTheme();
    const b = $('#themeBtn'); if (b) b.innerHTML = icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
  }

  /* ================= ТОСТЫ / МОДАЛКИ ================= */
  function toast(msg) {
    let w = $('.toast-wrap');
    if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; document.body.appendChild(w); }
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = icon('check', 17) + esc(msg);
    w.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 420); }, 3200);
  }
  function modal(html) {
    closeModal();
    const back = document.createElement('div');
    back.className = 'modal-back'; back.id = 'modalBack';
    back.innerHTML = `<div class="modal">${html}</div>`;
    back.addEventListener('click', e => { if (e.target === back) closeModal(); });
    document.body.appendChild(back);
  }
  function closeModal() { const m = $('#modalBack'); if (m) m.remove(); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); state.notifOpen = false; const np = $('.notif-pop'); if (np) np.remove(); } });
  window.__closeModal = closeModal;
  window.__toast = toast;

  /* ================= ГРАФИКИ ================= */
  function lineChart(series, labels, colors, h = 215) {
    const w = 640, padL = 42, padR = 12, padT = 14, padB = 28;
    const max = Math.max(...series.flat()) * 1.15 || 1;
    const iw = w - padL - padR, ih = h - padT - padB;
    const x = (i) => padL + (i / (labels.length - 1)) * iw;
    const y = (v) => padT + ih - (v / max) * ih;
    let grid = '', lbls = '';
    for (let g = 0; g <= 4; g++) {
      const gy = padT + (ih / 4) * g;
      grid += `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="var(--border)" stroke-dasharray="3 4"/>`;
      grid += `<text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="10" fill="var(--text-3)">${Math.round(max * (1 - g / 4))}</text>`;
    }
    labels.forEach((lb, i) => {
      if (i % 2 === 0) lbls += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="var(--text-3)">${esc(lb)}</text>`;
    });
    let paths = '';
    series.forEach((data, si) => {
      const pts = data.map((v, i) => [x(i), y(v)]);
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const cx = (pts[i - 1][0] + pts[i][0]) / 2;
        d += ` C ${cx} ${pts[i - 1][1]}, ${cx} ${pts[i][1]}, ${pts[i][0]} ${pts[i][1]}`;
      }
      if (si === 0) {
        paths += `<path d="${d} L ${pts[pts.length - 1][0]} ${padT + ih} L ${pts[0][0]} ${padT + ih} Z" fill="url(#lcg)" opacity=".8"/>`;
      }
      paths += `<path d="${d}" fill="none" stroke="${colors[si]}" stroke-width="2.4" stroke-linecap="round"/>`;
      pts.forEach(p => { paths += `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${colors[si]}" stroke="var(--surface)" stroke-width="1.5"/>`; });
    });
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">
      <defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${colors[0]}" stop-opacity=".22"/><stop offset="100%" stop-color="${colors[0]}" stop-opacity="0"/>
      </linearGradient></defs>${grid}${paths}${lbls}</svg>`;
  }

  function donut(items, size = 150) {
    const total = items.reduce((s, i) => s + i.value, 0) || 1;
    const r = 56, cx = 75, cy = 75, C = 2 * Math.PI * r;
    let off = 0, segs = '';
    items.forEach(it => {
      const frac = it.value / total;
      segs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="20"
        stroke-dasharray="${(frac * C - 1.8).toFixed(1)} ${C}" stroke-dashoffset="${(-off * C).toFixed(1)}"
        transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
      off += frac;
    });
    const legend = items.map(it =>
      `<div class="dl-row"><i style="background:${it.color}"></i><span>${esc(it.label)}</span><b>${it.value}</b></div>`).join('');
    return `<div class="donut-wrap">
      <svg width="${size}" height="${size}" viewBox="0 0 150 150">${segs}
        <text x="75" y="71" text-anchor="middle" font-size="23" font-weight="800" fill="var(--text)">${total}</text>
        <text x="75" y="89" text-anchor="middle" font-size="9.5" fill="var(--text-3)">КРЕДИТОВ</text>
      </svg>
      <div class="donut-legend">${legend}</div></div>`;
  }

  function hbars(items, color) {
    const max = Math.max(...items.map(i => i.value)) || 1;
    return items.map(it => `
      <div class="hbar-row">
        <div class="hb-label" title="${esc(it.label)}">${esc(it.label)}</div>
        <div class="bar" style="height:9px"><i style="width:${(it.value / max * 100).toFixed(1)}%;background:${it.color || color}"></i></div>
        <div class="hb-val">${esc(it.display != null ? it.display : it.value)}</div>
      </div>`).join('');
  }

  function funnel(items) {
    const max = Math.max(...items.map(i => i.value)) || 1;
    return items.map(it => `
      <div class="funnel-row">
        <div class="fn-label">${esc(it.label)}</div>
        <div class="fn-track"><div class="fn-bar" style="width:${Math.max(8, it.value / max * 100).toFixed(1)}%;background:${it.color}">${it.value}</div></div>
      </div>`).join('');
  }

  /* ================= ЛОГИН ================= */
  function renderLogin() {
    document.body.innerHTML = `
    <div class="login-screen"><div class="login-card">
      <div class="login-head">
        <div class="login-logo">NPL</div>
        <div>
          <div class="login-title">NPL <span>Monitoring Platform</span></div>
          <div style="font-size:12px;color:var(--text-3);font-weight:600;letter-spacing:.6px">ЕДИНАЯ ПЛАТФОРМА ВЗЫСКАНИЯ ПРОБЛЕМНЫХ КРЕДИТОВ</div>
        </div>
      </div>
      <p class="login-sub">Сквозной цифровой контур принудительного взыскания: коммерческие банки → ТПП → суды → Бюро принудительного исполнения → Е-Аукцион → реестр имущества. Контроль и мониторинг — Центральный банк. Выберите роль для входа.</p>
      <div class="role-grid" id="roleGrid">
        ${ROLES.map(r => `
          <button class="role-card" data-role="${r.id}">
            <div class="ri">${icon(r.icon, 21)}</div>
            <div><b>${esc(r.label)}</b><small>${esc(r.sub)}</small></div>
          </button>`).join('')}
      </div>
      <div class="login-foot">
        <div class="bank-select" id="bankSel">
          <span style="font-size:13px;color:var(--text-2);font-weight:600">Банк:</span>
          <select id="bankPick">${BANKS.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select>
        </div>
        <button class="btn-enter" id="enterBtn" disabled>Войти в платформу ${icon('arrow', 17)}</button>
      </div>
    </div></div>`;

    let selRole = null;
    $('#roleGrid').addEventListener('click', e => {
      const card = e.target.closest('.role-card'); if (!card) return;
      document.querySelectorAll('.role-card').forEach(c => c.classList.remove('sel'));
      card.classList.add('sel');
      selRole = card.dataset.role;
      $('#bankSel').classList.toggle('show', selRole === 'bank');
      $('#enterBtn').disabled = false;
    });
    $('#enterBtn').addEventListener('click', () => {
      if (!selRole) return;
      state.role = selRole;
      state.bankId = selRole === 'bank' ? $('#bankPick').value : null;
      saveSession();
      location.hash = '#/' + homeView();
      renderApp();
    });
  }

  /* ================= КАРКАС ================= */
  function renderApp() {
    const role = ROLES.find(r => r.id === state.role);
    const roleName = state.role === 'bank' ? bankOf(state.bankId).name : role.label;
    const nav = allowedNav();
    const aCount = alerts().length;
    document.body.innerHTML = `
    <div class="app">
      <aside class="sidebar">
        <div class="sb-logo"><div class="mark">NPL</div><div><b>NPL Platform</b><small>Monitoring · 2026</small></div></div>
        ${NAV_GROUPS.map(g => {
          const items = nav.filter(n => n.group === g);
          if (!items.length) return '';
          return `<div class="sb-section">${esc(g)}</div>` + items.map(n =>
            `<button class="nav-item" data-view="${n.id}" aria-label="${esc(n.label)}">${icon(n.icon, 19)}<span>${esc(n.label)}</span>${n.id === 'dashboard' && aCount ? `<span class="count">${aCount}</span>` : ''}${n.id === 'supervision' ? supBadge() : ''}</button>`).join('');
        }).join('')}
        <div class="sb-bottom">
          <div class="sb-user">
            <div class="ava">${esc(roleName.slice(0, 1))}</div>
            <div><b>${esc(roleName.length > 22 ? role.label : roleName)}</b><small>${esc(role.label)}</small></div>
          </div>
          <button class="nav-item" id="logoutBtn" aria-label="Сменить роль">${icon('logout', 19)}<span>Сменить роль</span></button>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div class="search-box">${icon('search', 17)}<input id="globalSearch" placeholder="Поиск по кредитам, заёмщикам, объектам…"></div>
          <div class="tb-right">
            <span class="role-chip">${icon(role.icon, 16)} ${esc(roleName)}</span>
            <div style="position:relative">
              <button class="icon-btn" id="bellBtn">${icon('bell', 18)}${aCount ? '<i class="dot"></i>' : ''}</button>
            </div>
            <button class="icon-btn" id="themeBtn">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 18)}</button>
          </div>
        </header>
        ${state.role !== 'investor' ? simBar() : ''}
        <main class="content" id="view"></main>
      </div>
    </div>`;

    if (state.role !== 'investor') bindSimBar();
    document.querySelectorAll('.nav-item[data-view]').forEach(b =>
      b.addEventListener('click', () => { location.hash = '#/' + b.dataset.view; }));
    $('#logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('npl_session'); state.role = null; location.hash = ''; renderLogin();
    });
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#bellBtn').addEventListener('click', toggleNotif);
    $('#globalSearch').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        state.filters = { q: e.target.value, bank: '', region: '', type: '', org: '' };
        state.page = 1;
        location.hash = '#/loans';
        if (currentView() === 'loans') router();
      }
    });
    router();
    if (ENG && !ENG.clock.playing) ENG.clock.play();   // автозапуск «живого» движка
  }

  function toggleNotif() {
    const ex = $('.notif-pop'); if (ex) { ex.remove(); return; }
    const a = alerts().slice(0, 6);
    const evs = ENG ? ENG.feed(6) : [];
    const pop = document.createElement('div');
    pop.className = 'notif-pop';
    pop.innerHTML = `
      <div class="np-head">Оповещения о сроках <span class="pill" style="background:var(--red-soft);color:var(--red)">${alerts().length}</span></div>
      ${a.length ? a.map(l => `
        <div class="notif-item" data-id="${l.id}">
          <div class="ni-ic" style="background:var(--red-soft);color:var(--red)">${icon('alert', 16)}</div>
          <div><b>${esc(l.id)} · ${esc(stageOf(l).short)}</b><small>${esc(l.borrower)} — превышение срока на ${daysWord(slaOver(l))}</small></div>
        </div>`).join('') : '<div class="empty" style="padding:24px">Нет нарушений сроков 🎉</div>'}
      ${evs.length ? `<div class="np-head" style="margin-top:4px">Последние события движка</div>${evs.map(e => feedRow(e, false)).join('')}` : ''}`;
    pop.addEventListener('click', e => {
      const it = e.target.closest('.notif-item');
      if (it) { pop.remove(); location.hash = '#/loans/' + it.dataset.id; }
    });
    $('#bellBtn').parentElement.appendChild(pop);
  }

  /* ================= РОУТЕР ================= */
  const currentView = () => (location.hash || '#/' + (state.role ? homeView() : 'dashboard')).slice(2).split('/')[0];

  function router(opts) {
    opts = opts || {};
    if (!state.role) return;
    const hash = (location.hash || '#/' + homeView()).slice(2);
    const [view, param] = hash.split('/');
    const nav = allowedNav();
    if (view !== 'loans' || !param) {
      if (!nav.some(n => n.id === view)) { location.hash = '#/' + homeView(); return; }
    }
    document.querySelectorAll('.nav-item[data-view]').forEach(b =>
      b.classList.toggle('active', b.dataset.view === view));
    const el = $('#view');
    if (!el) return;
    // снимок состояния для «живого» бесшовного обновления (включая прокрутку ленты событий)
    const feedEl = document.getElementById('liveFeed');
    const snap = opts.live ? { y: window.scrollY, active: document.activeElement ? document.activeElement.id : null, feedY: feedEl ? feedEl.scrollTop : 0 } : null;
    if (!opts.live) window.scrollTo(0, 0);
    switch (view) {
      case 'dashboard': el.innerHTML = vDashboard(); break;
      case 'loans': el.innerHTML = param ? vLoanDetail(param) : vLoans(); bindLoans(param); break;
      case 'process': el.innerHTML = vProcess(); break;
      case 'court': el.innerHTML = vCourt(); bindRows(); break;
      case 'enforcement': el.innerHTML = vEnforcement(); bindRows(); break;
      case 'auction': el.innerHTML = vAuction(); bindLots(); break;
      case 'property': el.innerHTML = vProperty(); bindProperty(); break;
      case 'market': el.innerHTML = vMarket(); bindMarket(); break;
      case 'earlywarning': el.innerHTML = vEarlyWarning(); bindRows(); break;
      case 'sectors': el.innerHTML = vSectors(); break;
      case 'restructuring': el.innerHTML = vRestructuring(); bindRows(); break;
      case 'cb-service': el.innerHTML = vCbService(); bindReports(); break;
      case 'reports': el.innerHTML = vReports(); bindReports(); break;
      case 'moderation': el.innerHTML = vModeration(); bindModeration(); break;
      case 'supervision': if (window.SUPERVISION) window.SUPERVISION.render(el, { role: state.role, bankId: state.bankId }); break;
      default: el.innerHTML = vDashboard();
    }
    bindCommon(el);
    if (opts.live) {
      el.querySelectorAll('.anim').forEach(n => n.classList.remove('anim'));
      window.scrollTo(0, snap.y);
      const nf = document.getElementById('liveFeed'); if (nf) nf.scrollTop = snap.feedY;
      if (snap.active) { const a = document.getElementById(snap.active); if (a && a.focus) a.focus(); }
    }
    bindFeed();          // синхронизировать курсор ленты (саму ленту уже отрисовал шаблон представления)
    patchCounters();     // выставить актуальные значения счётчиков сразу
    patchSparklines();
  }
  window.addEventListener('hashchange', () => router());

  /* представления с «живым» переобновлением структуры (Tier-B) */
  const LIVE_VIEWS = ['dashboard', 'loans', 'court', 'enforcement', 'auction', 'property',
    'earlywarning', 'sectors', 'restructuring', 'cb-service', 'reports', 'supervision'];
  /* бейдж раздела «Предписания и запросы» (assets/supervision.js) */
  function supBadge() {
    const n = window.SUPERVISION ? window.SUPERVISION.badgeCount({ role: state.role, bankId: state.bankId }) : 0;
    return n ? `<span class="count">${n}</span>` : '';
  }

  function bindCommon(el) {
    el.querySelectorAll('[data-goto]').forEach(n => {
      n.addEventListener('click', () => { location.hash = n.dataset.goto; });
      if (n.tagName === 'BUTTON' || n.tagName === 'A') return;   // нативно доступны с клавиатуры
      n.tabIndex = 0; n.setAttribute('role', 'link');
      n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = n.dataset.goto; } });
    });
  }
  function bindRows() {
    document.querySelectorAll('tr[data-loan]').forEach(r => {
      r.tabIndex = 0; r.setAttribute('role', 'link');
      const go = () => { location.hash = '#/loans/' + r.dataset.loan; };
      r.addEventListener('click', go);
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  /* ===================================================================
     ЖИВОЙ ДВИЖОК — связка интерфейса с ENGINE (часы, счётчики, лента)
     =================================================================== */
  const ENG = window.ENGINE;
  const currentScope = () => (state.role === 'bank' ? state.bankId : null);
  const getKpi = () => ENG ? (currentScope() ? ENG.kpis(currentScope()) : ENG.kpis()) : null;
  const pct = (v, d) => (v * 100).toFixed(d == null ? 1 : d) + '%';

  function liveValue(key, k) {
    if (!k) return null;
    if (key === 'courtBpi') return (k['inCourt'] || 0) + (k['inBpi'] || 0);
    return k[key];
  }
  function fmtVal(v, fmt) {
    if (v == null || isNaN(v)) return '—';
    switch (fmt) {
      case 'money': return fmtMoney(Math.round(v));
      case 'pct': return pct(v, 1);
      case 'pct0': return Math.round(v * 100) + '%';
      case 'ratio': return v.toFixed(2);
      case 'days': return Math.round(v) + ' дн.';
      case 'hhi': return String(Math.round(v));
      default: return nf.format(Math.round(v));
    }
  }

  /* анимированные счётчики (count-up) */
  const _counters = new Map();
  let _tweenRAF = null;
  const prefersReduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function setCounter(node, target, fmt) {
    if (prefersReduced()) { node.textContent = fmtVal(target, fmt); _counters.set(node, { cur: target, target, fmt }); return; }
    let rec = _counters.get(node);
    if (!rec) { rec = { cur: target, target, fmt }; _counters.set(node, rec); node.textContent = fmtVal(target, fmt); return; }
    rec.target = target; rec.fmt = fmt;
    if (_tweenRAF == null) _tweenRAF = requestAnimationFrame(_tweenStep);
  }
  function _tweenStep() {
    let active = false;
    _counters.forEach((rec, node) => {
      if (!node.isConnected) { _counters.delete(node); return; }
      const d = rec.target - rec.cur;
      if (Math.abs(d) < Math.max(0.5, Math.abs(rec.target) * 0.002)) { rec.cur = rec.target; node.textContent = fmtVal(rec.target, rec.fmt); }
      else { rec.cur += d * 0.2; node.textContent = fmtVal(rec.cur, rec.fmt); active = true; }
    });
    _tweenRAF = active ? requestAnimationFrame(_tweenStep) : null;
  }
  function patchCounters() {
    if (!ENG) return;
    _counters.forEach((_, n) => { if (!n.isConnected) _counters.delete(n); });   // подчистить отсоединённые узлы
    const k = getKpi();
    document.querySelectorAll('#view [data-live]').forEach(node => {
      const val = liveValue(node.dataset.live, k);
      if (val != null && !isNaN(val)) setCounter(node, val, node.dataset.fmt || 'int');
    });
  }

  /* мини-спарклайны по истории KPI */
  function sparkline(values, color, w, h) {
    w = w || 70; h = h || 22;
    if (!values || values.length < 2) return `<svg width="${w}" height="${h}"></svg>`;
    const min = Math.min(...values), max = Math.max(...values), span = (max - min) || 1, n = values.length;
    const pts = values.map((v, i) => [(i / (n - 1)) * (w - 2) + 1, h - 2 - ((v - min) / span) * (h - 4)]);
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const cx = (pts[i - 1][0] + pts[i][0]) / 2;
      d += ` C ${cx.toFixed(1)} ${pts[i - 1][1].toFixed(1)}, ${cx.toFixed(1)} ${pts[i][1].toFixed(1)}, ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">
      <path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2" fill="${color}"/></svg>`;
  }
  function patchSparklines() {
    if (!ENG) return;
    document.querySelectorAll('#view [data-spark]').forEach(node => {
      node.innerHTML = sparkline(ENG.kpiHistory(node.dataset.spark), node.dataset.sparkcolor || 'var(--primary)', 70, 22);
    });
  }
  function deltaBadge(key, goodIsDown) {
    if (!ENG || currentScope()) return '';                 // дельта только в разрезе ЦБ
    const k = ENG.kpis(), p = ENG.world.prevKpi;
    if (!k || !p || p[key] == null || !p[key]) return '';
    const ch = (k[key] - p[key]) / Math.abs(p[key]) * 100;
    if (Math.abs(ch) < 0.05) return '';
    const up = ch > 0, good = goodIsDown ? !up : up;
    return `<span class="delta ${good ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(ch).toFixed(1)}%</span>`;
  }

  /* живая лента событий */
  const CL = {
    red: ['var(--red-soft)', 'var(--red)'], green: ['var(--green-soft)', 'var(--green)'],
    amber: ['var(--amber-soft)', 'var(--amber)'], blue: ['var(--blue-soft)', 'var(--blue)'],
    violet: ['var(--violet-soft)', 'var(--violet)'], teal: ['var(--teal-soft)', 'var(--teal)'],
    orange: ['var(--orange-soft)', 'var(--orange)'], mut: ['var(--bg-soft)', 'var(--text-3)']
  };
  const outcomeLabel = (o) => ({ voluntary: 'добровольное погашение', sold: 'реализовано на аукционе', balance: 'принято на баланс', restructured: 'реструктуризация' }[o] || o);
  const EV_META = {
    'npl:born': { ic: 'alert', cl: 'red', t: e => `Новый NPL: ${e.borrower} · ${fmtMoney(e.amount)}` },
    'ifrs9:sicr': { ic: 'bell', cl: 'violet', t: e => `Рост кредитного риска (SICR): ${e.borrower}` },
    'ifrs9:cure': { ic: 'check', cl: 'green', t: e => `Восстановление до Stage 1: ${e.borrower}` },
    'stage:advance': { ic: 'arrow', cl: 'blue', t: e => `${e.id} → ${e.stageTitle}` },
    'sla:breach': { ic: 'clock', cl: 'amber', t: e => `Нарушение срока: ${e.id} · ${e.stage} (+${e.over} дн.)` },
    'auction:bid': { ic: 'auction', cl: 'teal', t: e => `Ставка на аукционе: ${e.id} · ${e.bids} ${plural(e.bids, 'ставка', 'ставки', 'ставок')}` },
    'auction:sold': { ic: 'money', cl: 'green', t: e => `Лот продан: ${e.id} · ${fmtMoney(e.price)}` },
    'auction:relist': { ic: 'auction', cl: 'amber', t: e => `Повторный аукцион (−25%): ${e.id}` },
    'auction:notsold': { ic: 'alert', cl: 'orange', t: e => `Не реализовано → письмо банку: ${e.id}` },
    'restructure:open': { ic: 'refresh', cl: 'blue', t: e => `Реструктуризация: ${e.borrower}` },
    'restructure:cured': { ic: 'check', cl: 'green', t: e => `Реструктуризация успешна: ${e.id}` },
    'restructure:redefault': { ic: 'alert', cl: 'red', t: e => `Повторный дефолт: ${e.id}` },
    'loan:closed': { ic: 'check', cl: 'green', t: e => `Кредит закрыт: ${e.id} · ${outcomeLabel(e.outcome)}` },
    'preNpl:new': { ic: 'loans', cl: 'mut', t: e => `Новый кредит под мониторинг: ${e.borrower}` },
    'macro:shock': { ic: 'alert', cl: 'orange', t: e => `Отраслевой шок: ${e.label}` }
  };
  function feedRow(e, isNew) {
    const m = EV_META[e.type]; if (!m) return '';
    const cc = CL[m.cl] || CL.mut, bg = cc[0], fg = cc[1];
    const date = ENG ? ENG.dayToDate(e.day) : NOW;
    return `<div class="notif-item feed-row${isNew ? ' is-new' : ''}" style="border-left-color:${fg}">
      <div class="ni-ic" style="background:${bg};color:${fg}">${icon(m.ic, 15)}</div>
      <div style="min-width:0;flex:1"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.t(e))}</b></div>
      <div class="feed-time">${fmtDate(date)}</div></div>`;
  }
  function feedListHtml(n) {
    const items = ENG ? ENG.feed(n || 22) : [];
    return items.map(e => feedRow(e, false)).filter(Boolean).join('') || '<div class="empty" style="padding:26px">Ожидание событий…</div>';
  }
  let _feedSeq = 0;
  function bindFeed() {
    // лента уже отрисована шаблоном представления (feedListHtml). Здесь только синхронизируем
    // курсор последнего показанного события, чтобы flushFeed дополнял её без дублей.
    const host = document.getElementById('liveFeed');
    if (!host) return;
    const items = ENG ? ENG.feed(1) : [];
    _feedSeq = items.length ? items[0].seq : 0;
  }
  function flushFeed(events) {
    const host = document.getElementById('liveFeed');
    if (!host || !events || !events.length) return;
    const fresh = events.filter(e => e.seq > _feedSeq && EV_META[e.type]);
    _feedSeq = events[events.length - 1].seq;
    if (!fresh.length) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = fresh.slice().reverse().map(e => feedRow(e, true)).join('');
    const empty = host.querySelector('.empty'); if (empty) empty.remove();
    const frag = document.createDocumentFragment();
    while (wrap.firstChild) frag.appendChild(wrap.firstChild);
    host.insertBefore(frag, host.firstChild);
    while (host.children.length > 24) host.removeChild(host.lastChild);
  }

  /* панель управления симуляцией (часы движка) */
  function simBar() {
    if (!ENG) return '';
    const s = ENG.clock.snap();
    return `<div class="sim-bar">
      <span class="sim-lamp${s.playing ? ' live' : ''}" id="simLamp"><i></i><span>${s.playing ? 'LIVE' : 'ПАУЗА'}</span></span>
      <span class="sim-clock" id="simClock">${fmtDate(s.date)} · День ${s.day}</span>
      <div class="sim-transport">
        <button class="icon-btn" id="simPlay" title="Пуск / пауза">${icon(s.playing ? 'pause' : 'play', 17)}</button>
        <button class="icon-btn" id="simStep" title="Шаг вперёд (1 день)">${icon('stepf', 16)}</button>
      </div>
      <span class="sim-divider"></span>
      <div class="sim-speed tabs" id="simSpeed">
        ${ENG.clock.SPEEDS.map((sp, i) => `<button class="tab${i === s.speedIdx ? ' sel' : ''}" data-sp="${i}">${esc(sp.label)}</button>`).join('')}
      </div>
      <span class="sim-divider"></span>
      <button class="btn small" id="simReset">${icon('reset', 15)} Сброс</button>
      <span class="sim-hint">${icon('activity', 14)} Движок симуляции · детерминированная модель портфеля</span>
    </div>`;
  }
  function bindSimBar() {
    if (!ENG) return;
    const play = $('#simPlay'); if (play) play.addEventListener('click', () => ENG.clock.toggle());
    const step = $('#simStep'); if (step) step.addEventListener('click', () => ENG.clock.stepOnce(1));
    const reset = $('#simReset'); if (reset) reset.addEventListener('click', () => {
      modal(`<div class="modal-head"><div><h3>Сбросить симуляцию?</h3><small>Состояние портфеля вернётся к исходному (день 0). Действие необратимо.</small></div><button class="modal-x" onclick="__closeModal()">×</button></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px">
          <button class="btn" onclick="__closeModal()">Отмена</button>
          <button class="btn primary" id="simResetYes">${icon('reset', 15)} Сбросить</button></div>`);
      const yes = $('#simResetYes'); if (yes) yes.addEventListener('click', () => { ENG.clock.reset(); closeModal(); toast('Симуляция сброшена к дню 0'); router(); });
    });
    const speed = $('#simSpeed'); if (speed) speed.querySelectorAll('[data-sp]').forEach(b =>
      b.addEventListener('click', () => ENG.clock.setSpeed(+b.dataset.sp)));
  }
  function patchSimBar(s) {
    const clk = $('#simClock'); if (clk) clk.textContent = `${fmtDate(s.date)} · День ${s.day}`;
    const lamp = $('#simLamp'); if (lamp) { lamp.classList.toggle('live', s.playing); const lab = lamp.querySelector('span'); if (lab) lab.textContent = s.playing ? 'LIVE' : 'ПАУЗА'; }
    const play = $('#simPlay'); if (play) play.innerHTML = icon(s.playing ? 'pause' : 'play', 17);
    const speed = $('#simSpeed'); if (speed) speed.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('sel', +b.dataset.sp === s.speedIdx));
  }

  /* подписки на движок: Tier-A (счётчики/лента — каждый кадр) + Tier-B (структура — по событию) */
  let _structuralDirty = false, _pendingEvents = [], _rafLive = null;
  function scheduleLiveFlush() {
    if (_rafLive != null) return;
    _rafLive = requestAnimationFrame(() => {
      _rafLive = null;
      if (document.hidden) { _pendingEvents = []; return; }
      if (ENG) patchSimBar(ENG.clock.snap());
      patchCounters();
      patchSparklines();
      if (_pendingEvents.length) { flushFeed(_pendingEvents); _pendingEvents = []; }
    });
  }
  function initLive() {
    if (!ENG) return;
    ENG.bus.on('tick', (p) => {
      if (p.events && p.events.length) {
        _pendingEvents.push.apply(_pendingEvents, p.events);
        // структуру таблиц/графиков пересобираем только при значимом изменении (не на каждую ставку)
        if (p.events.some(e => e.type !== 'auction:bid')) _structuralDirty = true;
      }
      scheduleLiveFlush();
    });
    ENG.bus.on('clock:state', (s) => patchSimBar(s));
    setInterval(() => {
      if (!_structuralDirty || document.hidden) return;
      const view = currentView();
      if (!LIVE_VIEWS.includes(view)) { _structuralDirty = false; return; }
      if (document.getElementById('modalBack')) return;            // открыта модалка — не трогаем
      const ae = document.activeElement;
      if (ae && ae !== document.body && $('#view') && $('#view').contains(ae) &&
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(ae.tagName)) return;   // пользователь вводит
      _structuralDirty = false;
      router({ live: true });
    }, 1100);
  }

  /* общие хелперы новых представлений */
  const RATING = {
    green: ['Норма', 'var(--green-soft)', 'var(--green)'],
    yellow: ['Под наблюдением', 'var(--amber-soft)', 'var(--amber)'],
    amber: ['Повышенный риск', 'var(--orange-soft)', 'var(--orange)'],
    red: ['Высокий риск', 'var(--red-soft)', 'var(--red)']
  };
  function ratingPill(r) { const m = RATING[r] || RATING.green; return `<span class="pill" style="background:${m[1]};color:${m[2]}"><i class="pd"></i>${m[0]}</span>`; }
  const trendArrow = (dir) => dir > 0 ? '<span class="trend up">▲</span>' : dir < 0 ? '<span class="trend down">▼</span>' : '<span class="trend">•</span>';
  const cfArrow = (t) => t === 'up' ? '<span class="trend up">▲ рост</span>' : t === 'down' ? '<span class="trend down">▼ сниж.</span>' : '<span class="trend">• стаб.</span>';
  const sectorLabel = (id) => (ENG && ENG.SECTOR_LABEL[id]) || id;
  const ratioColor = (r) => r > 0.15 ? 'var(--red)' : r > 0.08 ? 'var(--amber)' : 'var(--green)';

  /* ================= VIEW: МОНИТОРИНГ ================= */
  function vDashboard() {
    const loans = myLoans();
    const active = loans.filter(l => l.stageId !== 'closed');
    const closed = loans.filter(l => l.stageId === 'closed');
    const totalDebt = active.reduce((s, l) => s + l.amount, 0);
    const recovered = closed.reduce((s, l) => s + (l.recovered || 0), 0);
    const inCourt = active.filter(l => stageOf(l).org === 'court');
    const inBpi = active.filter(l => stageOf(l).org === 'bpi');
    const onAuction = active.filter(l => ['auction1', 'auction2'].includes(l.stageId));
    const onBalance = myProps().filter(p => p.status === 'balance');
    const al = alerts();
    const K = getKpi() || {};

    const orgGroups = ['bank', 'tpp', 'court', 'bpi', 'auction', 'cb'].map(o => ({
      label: ORGS[o].label, color: ORGS[o].color,
      value: active.filter(l => stageOf(l).org === o).length
    })).filter(g => g.value > 0);
    orgGroups.push({ label: 'Закрыто', color: ORGS.done.color, value: closed.length });

    const bankAgg = BANKS.map(b => {
      const bl = loans.filter(l => l.bank === b.id && l.stageId !== 'closed');
      return { label: b.short, value: bl.reduce((s, l) => s + l.amount, 0), count: bl.length };
    }).filter(x => x.value > 0).sort((a, b) => b.value - a.value).slice(0, 8)
      .map(x => ({ label: x.label, value: x.value, display: fmtMoney(x.value) }));

    const fun = [
      { label: 'Выявлено', value: loans.length, color: '#3b82f6' },
      { label: 'ТПП / Иск', value: loans.filter(l => l.stageIdx >= SIDX.tppCheck).length, color: '#8b5cf6' },
      { label: 'Суд', value: loans.filter(l => l.stageIdx >= SIDX.court).length, color: '#f59e0b' },
      { label: 'Исполнение', value: loans.filter(l => l.stageIdx >= SIDX.bpiCheck).length, color: '#f97316' },
      { label: 'Е-Аукцион', value: loans.filter(l => l.stageIdx >= SIDX.auction1).length, color: '#14b8a6' },
      { label: 'Закрыто', value: closed.length, color: '#22c55e' }
    ];

    // узкие места: средний срок vs SLA по этапам
    const bottle = STAGES.filter(s => s.sla > 0).map(s => {
      const ls = active.filter(l => l.stageId === s.id);
      if (!ls.length) return null;
      const avg = ls.reduce((x, l) => x + l.daysInStage, 0) / ls.length;
      return { s, avg, ratio: avg / s.sla, count: ls.length };
    }).filter(Boolean).sort((a, b) => b.ratio - a.ratio).slice(0, 5);

    return `
    <div class="page-head">
      <div><h1>Мониторинг взыскания NPL</h1><p>Сквозной статус по каждому кредиту, исполнительному документу и объекту имущества · ${fmtDate(NOW)}</p></div>
      <div class="ph-right"><button class="btn" data-goto="#/reports">${icon('reports', 16)} Отчётность</button></div>
    </div>

    <div class="grid g-4 anim">
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('loans', 19)}</div><span class="k-label">Портфель NPL в работе</span></div>
        <div class="k-val"><span class="k-num" data-live="portfolio.activeCount" data-fmt="int">${active.length}</span><small>кредитов</small></div>
        <div class="k-foot">${deltaBadge('portfolio.activeDebt', true)} <span data-live="portfolio.activeDebt" data-fmt="money">${fmtMoney(totalDebt)}</span> сум</div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('money', 19)}</div><span class="k-label">Взыскано / закрыто</span></div>
        <div class="k-val"><span class="k-num" data-live="portfolio.closedCount" data-fmt="int">${closed.length}</span><small>кредитов</small></div>
        <div class="k-foot">${deltaBadge('portfolio.recovered', false)} <span data-live="portfolio.recovered" data-fmt="money">${fmtMoney(recovered)}</span> сум</div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('court', 19)}</div><span class="k-label">В суде / на исполнении</span></div>
        <div class="k-val"><span class="k-num" data-live="courtBpi" data-fmt="int">${inCourt.length + inBpi.length}</span><small>дел</small></div>
        <div class="k-foot">${inCourt.length} в судах · ${inBpi.length} в БПИ</div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--red-soft);color:var(--red)">${icon('alert', 19)}</div><span class="k-label">Нарушения сроков (SLA)</span></div>
        <div class="k-val"><span class="k-num" data-live="sla.breaches" data-fmt="int">${al.length}</span><small>этапов</small></div>
        <div class="k-foot">${onAuction.length} лотов на аукционе · ${onBalance.length} объектов на балансе</div>
      </div>
    </div>

    <div class="grid g-4 mt anim">
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--red-soft);color:var(--red)">${icon('radar', 19)}</div><span class="k-label">Коэффициент NPL</span></div>
        <div class="k-val"><span class="k-num" data-live="npl.ratioValue" data-fmt="pct">${fmtVal(K['npl.ratioValue'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('npl.ratioValue', true)} <span class="k-spark" data-spark="npl.ratioValue" data-sparkcolor="var(--red)"></span></div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('check', 19)}</div><span class="k-label">Покрытие резервами (ECL)</span></div>
        <div class="k-val"><span class="k-num" data-live="coverage.ratio" data-fmt="pct">${fmtVal(K['coverage.ratio'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('coverage.ratio', false)} <span class="k-spark" data-spark="coverage.ratio" data-sparkcolor="var(--green)"></span></div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('bell', 19)}</div><span class="k-label">Под наблюдением (Stage 2)</span></div>
        <div class="k-val"><span class="k-num" data-live="stage2.share" data-fmt="pct">${fmtVal(K['stage2.share'], 'pct')}</span></div>
        <div class="k-foot"><span data-live="watch.count" data-fmt="int">${K['watch.count'] || 0}</span> заёмщиков · <span class="k-spark" data-spark="stage2.share" data-sparkcolor="var(--amber)"></span></div>
      </div>
      <div class="card kpi hoverable">
        <div class="k-top"><div class="k-ic" style="background:var(--teal-soft);color:var(--teal)">${icon('money', 19)}</div><span class="k-label">Возврат средств</span></div>
        <div class="k-val"><span class="k-num" data-live="recovery.rate" data-fmt="pct">${fmtVal(K['recovery.rate'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('recovery.rate', false)} <span class="k-spark" data-spark="recovery.rate" data-sparkcolor="var(--teal)"></span></div>
      </div>
    </div>

    <div class="grid g-23 mt anim">
      <div class="card">
        <h3>Динамика взыскания</h3><div class="sub">Выявленные и закрытые кредиты, 12 месяцев</div>
        ${lineChart([MONTHLY.map(m => m.detected), MONTHLY.map(m => m.closed)], MONTHLY.map(m => m.label), ['#6366f1', '#14b8a6'])}
        <div class="chart-legend" style="margin-top:8px">
          <span><i style="background:#6366f1"></i> Выявлено проблемных</span>
          <span><i style="background:#14b8a6"></i> Закрыто / взыскано</span>
        </div>
      </div>
      <div class="card">
        <h3>Кредиты по этапам</h3><div class="sub">Текущее положение в процессе взыскания</div>
        ${donut(orgGroups)}
      </div>
    </div>

    <div class="grid g-3 mt anim">
      <div class="card">
        <h3>Портфель по банкам</h3><div class="sub">Активная задолженность NPL, сум</div>
        ${hbars(bankAgg, '#6366f1')}
      </div>
      <div class="card">
        <h3>Воронка взыскания</h3><div class="sub">Прохождение этапов (накопительно)</div>
        ${funnel(fun)}
      </div>
      <div class="card">
        <h3>Контроль «узких мест»</h3><div class="sub">Средний срок этапа против норматива</div>
        ${bottle.map(b => `
          <div class="hbar-row" style="grid-template-columns:1fr 84px">
            <div>
              <div style="font-weight:650;font-size:12.5px">${esc(b.s.short)} <span class="mut" style="font-size:11px;color:var(--text-3)">· ${b.count} кред.</span></div>
              <div class="bar" style="height:7px;margin-top:5px"><i style="width:${Math.min(100, b.ratio * 60).toFixed(0)}%;background:${b.ratio > 1 ? 'var(--red)' : b.ratio > .8 ? 'var(--amber)' : 'var(--green)'}"></i></div>
            </div>
            <div style="text-align:right;font-size:11.5px;${b.ratio > 1 ? 'color:var(--red);font-weight:800' : 'color:var(--text-3)'}">${b.avg.toFixed(0)} / ${b.s.sla} дн.</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="grid g-2 mt anim">
      <div class="card">
        <h3>${icon('activity', 15)} Живая лента событий</h3><div class="sub">Движок симуляции — события взыскания, миграции IFRS-9, торги в реальном времени</div>
        <div id="liveFeed" class="feed">${feedListHtml(22)}</div>
      </div>
      <div class="card">
        <h3>Просроченные этапы — требуют внимания</h3><div class="sub">Превышение нормативных сроков, отсортировано по критичности</div>
        ${al.slice(0, 9).map(l => `
          <div class="alert-row" data-goto="#/loans/${l.id}">
            <div class="ai">${icon('clock', 16)}</div>
            <div><b>${esc(l.id)} — ${esc(l.borrower)}</b><small>${esc(stageOf(l).title)} · ${esc(orgOf(l).label)} · ${esc(bankOf(l.bank).short)}</small></div>
            <div class="ar-days">+${daysWord(slaOver(l))}</div>
          </div>`).join('') || '<div class="empty">Все этапы в пределах нормативов 🎉</div>'}
      </div>
    </div>`;
  }

  /* ================= VIEW: КРЕДИТЫ ================= */
  function filteredLoans() {
    const f = state.filters;
    const q = f.q.trim().toLowerCase();
    return myLoans().filter(l => {
      if (q && !(l.id.toLowerCase().includes(q) || l.borrower.toLowerCase().includes(q) || l.contract.toLowerCase().includes(q))) return false;
      if (f.bank && l.bank !== f.bank) return false;
      if (f.region && l.region !== f.region) return false;
      if (f.type && l.type !== f.type) return false;
      if (f.org && stageOf(l).org !== f.org) return false;
      return true;
    });
  }

  function vLoans() {
    const all = filteredLoans();
    const pages = Math.max(1, Math.ceil(all.length / state.perPage));
    if (state.page > pages) state.page = 1;
    const rows = all.slice((state.page - 1) * state.perPage, state.page * state.perPage);
    const f = state.filters;
    const banksOpt = state.role === 'bank' ? '' :
      `<select id="fBank"><option value="">Все банки</option>${BANKS.map(b => `<option value="${b.id}" ${f.bank === b.id ? 'selected' : ''}>${esc(b.short)}</option>`).join('')}</select>`;

    return `
    <div class="page-head">
      <div><h1>Реестр проблемных кредитов</h1><p>Кредиты с просрочкой 90+ дней в процессе принудительного взыскания</p></div>
      <div class="ph-right"><button class="btn" id="csvLoans">${icon('download', 16)} Экспорт CSV</button></div>
    </div>
    <div class="card anim">
      <div class="filters">
        <input id="fQ" placeholder="Поиск: ID, заёмщик, договор…" value="${esc(f.q)}">
        ${banksOpt}
        <select id="fRegion"><option value="">Все регионы</option>${REGIONS.map(r => `<option ${f.region === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
        <select id="fType"><option value="">Физ. и юр. лица</option><option value="fiz" ${f.type === 'fiz' ? 'selected' : ''}>Физ. лицо</option><option value="yur" ${f.type === 'yur' ? 'selected' : ''}>Юр. лицо</option></select>
        <select id="fOrg"><option value="">Все этапы</option>${Object.values(ORGS).map(o => `<option value="${o.id}" ${f.org === o.id ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        <span class="f-count">${all.length} ${plural(all.length, 'кредит', 'кредита', 'кредитов')}</span>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>ID</th><th>Заёмщик</th><th>Банк</th><th>Регион</th><th class="num">Сумма долга</th><th class="num">Просрочка</th><th>Этап</th><th class="num">На этапе</th></tr></thead>
        <tbody>
        ${rows.map(l => {
      const over = slaOver(l);
      return `<tr class="row-link" data-loan="${l.id}">
            <td class="b" style="white-space:nowrap">${esc(l.id)}</td>
            <td><div class="b">${esc(l.borrower)}</div><div class="mut">${l.type === 'fiz' ? 'Физ. лицо' : 'Юр. лицо'} · ${esc(l.contract)}</div></td>
            <td>${esc(bankOf(l.bank).short)}</td>
            <td class="mut">${esc(l.region)}</td>
            <td class="num b" style="white-space:nowrap">${fmtMoney(l.amount)}</td>
            <td class="num mut">${l.overdueDays} дн.</td>
            <td>${pill(l)}</td>
            <td class="num">${l.stageId === 'closed' ? '<span class="sla-ok">✓</span>' : (over ? `<span class="sla-warn">${l.daysInStage} дн. (+${over})</span>` : `${l.daysInStage} дн.`)}</td>
          </tr>`;
    }).join('')}
        </tbody>
      </table></div>
      <div class="pager">
        <button id="pgPrev" ${state.page <= 1 ? 'disabled' : ''}>‹</button>
        ${Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === state.page ? 'cur' : ''}" data-pg="${i + 1}">${i + 1}</button>`).join('')}
        <button id="pgNext" ${state.page >= pages ? 'disabled' : ''}>›</button>
      </div>
    </div>`;
  }

  function bindLoans(param) {
    if (param) { bindRows(); return; }
    const search = $('#fQ');
    const upd = () => {
      if (!search.isConnected) return;
      state.filters.q = search.value;
      state.filters.bank = $('#fBank') ? $('#fBank').value : '';
      state.filters.region = $('#fRegion').value;
      state.filters.type = $('#fType').value;
      state.filters.org = $('#fOrg').value;
      state.page = 1; router();
    };
    ['fBank', 'fRegion', 'fType', 'fOrg'].forEach(id => { const el = $('#' + id); if (el) el.addEventListener('change', upd); });
    search.addEventListener('input', (() => { let t; return () => { clearTimeout(t); t = setTimeout(upd, 350); }; })());
    document.querySelectorAll('[data-pg]').forEach(b => b.addEventListener('click', () => { state.page = +b.dataset.pg; router(); }));
    const pp = $('#pgPrev'), pn = $('#pgNext');
    if (pp) pp.addEventListener('click', () => { state.page--; router(); });
    if (pn) pn.addEventListener('click', () => { state.page++; router(); });
    const csv = $('#csvLoans');
    if (csv) csv.addEventListener('click', () => exportCSV(
      ['ID', 'Заёмщик', 'Тип', 'Банк', 'Регион', 'Сумма', 'Просрочка дн', 'Этап', 'Дней на этапе'],
      filteredLoans().map(l => [l.id, l.borrower, l.type === 'fiz' ? 'Физ' : 'Юр', bankOf(l.bank).name, l.region, l.amount, l.overdueDays, stageOf(l).title, l.daysInStage]),
      'npl-loans'));
    bindRows();
  }

  /* ================= VIEW: ДЕТАЛЬ КРЕДИТА ================= */
  function vLoanDetail(id) {
    const l = myLoans().find(x => x.id === id);
    if (!l) return '<div class="empty"><div class="e-ic">🔍</div>Кредит не найден</div>';
    const s = stageOf(l);
    const prop = l.propId ? PROPERTIES.find(p => p.id === l.propId) : null;
    const lot = l.lotId ? AUCTION_LOTS.find(x => x.id === l.lotId) : null;
    const over = slaOver(l);

    const outcomeBanner = l.stageId !== 'closed' ? (over ?
      `<div class="banner red" style="margin-bottom:16px">${icon('alert', 18)} Превышен нормативный срок этапа «${esc(s.short)}» на ${daysWord(over)} — требуется вмешательство</div>` : '') :
      `<div class="banner green" style="margin-bottom:16px">${icon('check', 18)} Кредит закрыт ${fmtDate(l.closedAt)} — ${l.outcome === 'voluntary' ? 'добровольное погашение заёмщиком' : l.outcome === 'sold' ? 'имущество реализовано на Е-Аукционе' : 'имущество принято на баланс банка'} · взыскано ${fmtSum(l.recovered)}</div>`;

    // таймлайн
    const histMap = {}; l.history.forEach(h => histMap[h.stage] = h);
    const tl = STAGES.map((st, i) => {
      if (st.id === 'closed' && l.stageId !== 'closed') return '';
      const cls = i < l.stageIdx ? 'done' : (i === l.stageIdx ? 'cur' : 'fut');
      const h = histMap[st.id];
      let meta = '';
      if (cls === 'done' && h) meta = `<div class="tl-meta"><span>${fmtDate(h.date)}</span><span class="sla-ok">${daysWord(h.days)}${st.sla ? ' / норматив ' + st.sla : ''}</span></div>`;
      if (cls === 'cur' && st.id !== 'closed') {
        const pct = st.sla ? Math.min(100, l.daysInStage / st.sla * 100) : 0;
        meta = `<div class="tl-meta"><span>с ${fmtDate(l.stageEnteredAt)}</span><span class="${over ? 'sla-warn' : ''}">${daysWord(l.daysInStage)} из ${st.sla} по нормативу</span></div>
          <div class="bar" style="margin-top:7px;max-width:300px"><i style="width:${pct}%;background:${over ? 'var(--red)' : 'var(--primary)'}"></i></div>`;
      }
      if (cls === 'cur' && st.id === 'closed') meta = `<div class="tl-meta"><span>${fmtDate(l.closedAt)}</span></div>`;
      return `<div class="tl-item ${cls}">
        <div class="tl-dot">${cls === 'done' ? '✓' : esc(st.num)}</div>
        <div class="tl-body">
          <b>${esc(st.title)} <span class="tl-org">${esc(ORGS[st.org].label)}</span></b>
          <p>${esc(st.desc)}</p>${meta}
        </div></div>`;
    }).join('');

    return `
    <div class="crumbs"><a href="#/loans">Кредиты NPL</a> <span>›</span> <span>${esc(l.id)}</span></div>
    ${outcomeBanner}
    <div class="card loan-hero anim" style="margin-bottom:16px">
      <div class="lh-main">
        <div class="lh-id">${esc(l.id)} · договор ${esc(l.contract)}</div>
        <h2>${esc(l.borrower)}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
          ${pill(l)}
          <span class="pill" style="background:var(--bg-soft);color:var(--text-2)">${l.type === 'fiz' ? '👤 Физ. лицо' : '🏢 Юр. лицо'}</span>
          <span class="pill" style="background:var(--bg-soft);color:var(--text-2)">${esc(l.region)}</span>
        </div>
        <div class="lh-stats">
          <div class="lh-stat"><small>Сумма долга</small><b>${fmtSum(l.amount)}</b></div>
          <div class="lh-stat"><small>Банк-кредитор</small><b>${esc(bankOf(l.bank).name)}</b></div>
          <div class="lh-stat"><small>Просрочка</small><b>${daysWord(l.overdueDays)}</b></div>
          <div class="lh-stat"><small>Ставка</small><b>${l.rate}%</b></div>
          <div class="lh-stat"><small>Выявлен</small><b>${fmtDate(l.detectedAt)}</b></div>
        </div>
      </div>
    </div>

    <div class="grid g-32 anim">
      <div>
        ${l.court ? `<div class="card" style="margin-bottom:16px">
          <h3>${icon('court', 16)} Судебное производство</h3><div class="sub">${esc(l.court.type)}</div>
          <div class="kv">
            <div><small>Дело №</small><b>${esc(l.court.caseNo)}</b></div>
            <div><small>Инстанция</small><b>${esc(l.court.instance)}</b></div>
            ${l.court.hearing ? `<div><small>Заседание</small><b>${fmtDate(l.court.hearing)}</b></div>` : ''}
            ${l.enforcement ? `<div><small>Исполнительный лист</small><b>${esc(l.enforcement.writNo)}</b></div>` : ''}
          </div></div>` : ''}
        ${l.enforcement && l.stageIdx >= SIDX.bpiCheck ? `<div class="card" style="margin-bottom:16px">
          <h3>${icon('bpi', 16)} Исполнительное производство</h3><div class="sub">Бюро принудительного исполнения</div>
          <div class="kv">
            <div><small>Исп. лист</small><b>${esc(l.enforcement.writNo)}</b></div>
            ${l.enforcement.caseNo ? `<div><small>Исп. дело</small><b>${esc(l.enforcement.caseNo)}</b></div>` : ''}
            ${l.enforcement.voluntaryLeft != null ? `<div><small>Добровольное погашение</small><b class="${l.enforcement.voluntaryLeft <= 3 ? 'sla-warn' : ''}">осталось ${daysWord(l.enforcement.voluntaryLeft)}</b></div>` : ''}
          </div></div>` : ''}
        ${prop ? `<div class="card" style="margin-bottom:16px">
          <h3>${icon('property', 16)} Имущество</h3><div class="sub">Цифровой паспорт объекта</div>
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">
            <div style="width:54px;height:54px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;background:linear-gradient(135deg,${prop.grad[0]},${prop.grad[1]})">${prop.icon}</div>
            <div><b style="font-size:14px">${esc(prop.title)}</b><div class="mut" style="font-size:12px;color:var(--text-3)">${esc(prop.id)} · счёт ${esc(prop.account)} · оценка ${fmtSum(prop.value)}</div></div>
          </div>
          <button class="btn small" data-prop="${prop.id}" id="openProp">${icon('eye', 15)} Открыть паспорт объекта</button>
          ${lot ? `<div style="margin-top:12px;font-size:12.5px;color:var(--text-2)">Лот ${esc(lot.id)} · итерация ${lot.iteration === 2 ? 'II (−25%)' : 'I'} · ${lot.status === 'active' ? `активен, осталось ${daysWord(lot.daysLeft)}` : lot.status === 'sold' ? `продан за ${fmtSum(lot.soldPrice)}` : 'не реализован'}</div>` : ''}
        </div>` : ''}
        <div class="card">
          <h3>Кредитный договор</h3><div class="sub">Сведения о кредите</div>
          <div class="kv">
            <div><small>Номер договора</small><b>${esc(l.contract)}</b></div>
            <div><small>Процентная ставка</small><b>${l.rate}% годовых</b></div>
            <div><small>Тип заёмщика</small><b>${l.type === 'fiz' ? 'Физическое лицо' : 'Юридическое лицо'}</b></div>
            <div><small>Суд по типу</small><b>${l.type === 'fiz' ? 'Гражданский' : 'Экономический'}</b></div>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Путь кредита по платформе</h3><div class="sub">Полный сквозной статус — все этапы взыскания</div>
        <div class="timeline" style="margin-top:6px">${tl}</div>
      </div>
    </div>`;
  }

  /* ================= VIEW: КАРТА ПРОЦЕССА ================= */
  function vProcess() {
    const loans = myLoans();
    const lanes = [
      { org: 'bank', stages: ['detect', 'classify', 'request'], note: 'инициируют процесс взыскания по кредитам с просрочкой более 90 дней' },
      { org: 'tpp', stages: ['tppCheck', 'tppClaim', 'tppSend'], note: 'формирует и направляет исковые заявления в электронном виде' },
      { org: 'court', stages: ['court', 'writ'], note: 'рассматривают исковые заявления и направляют исполнительные документы' },
      { org: 'bpi', stages: ['bpiCheck', 'bpiOpen', 'notify'], note: 'осуществляет исполнительные действия и взыскание' },
      { org: 'auction', stages: ['auction1', 'auction2', 'letter'], note: 'электронная торговая платформа E-AUKSION для продажи либо аренды имущества' },
      { org: 'bank', stages: ['accept'], note: 'принятие имущества на баланс взамен кредитного долга', label: 'Коммерческий банк · приём имущества' },
      { org: 'cb', stages: ['registry'], note: 'единая база объектов, контроль полноты данных (модератор), пруденциальный надзор' }
    ];
    return `
    <div class="page-head">
      <div><h1>Карта процесса взыскания</h1><p>Сквозной процесс по схеме платформы: банк → ТПП → суд → БПИ → Е-Аукцион → баланс банка → реестр ЦБ</p></div>
    </div>
    <div class="anim">
    ${lanes.map(ln => {
      const o = ORGS[ln.org];
      return `<div class="lane">
        <div class="lane-head">
          <div class="lh-ic" style="background:${o.soft};color:${o.color}">${icon(ln.org === 'cb' ? 'cb' : ln.org, 17)}</div>
          <div><b>${esc(ln.label || o.label)}</b><small>${esc(ln.note)}</small></div>
        </div>
        <div class="lane-steps">
          ${ln.stages.map(sid => {
        const st = STAGES[SIDX[sid]];
        const cnt = loans.filter(l => l.stageId === sid).length;
        const avg = (() => { const ls = loans.filter(l => l.stageId === sid); return ls.length ? (ls.reduce((s, l) => s + l.daysInStage, 0) / ls.length).toFixed(0) : null; })();
        return `<div class="step-card" style="border-left-color:${o.color}">
              <span class="sc-num" style="background:${o.soft};color:${o.color}">ШАГ ${esc(st.num)}</span>
              <b>${esc(st.title)}</b><p>${esc(st.desc)}</p>
              <div class="sc-foot">
                <span class="sc-cnt" style="background:${o.soft};color:${o.color}">${cnt} ${plural(cnt, 'кредит', 'кредита', 'кредитов')}</span>
                ${avg ? `<span class="sc-days">⌀ ${avg} дн. / SLA ${st.sla}</span>` : ''}
              </div>
            </div>`;
      }).join('')}
        </div>
      </div>`;
    }).join('')}
    </div>
    <div class="page-head" style="margin-top:30px"><div><h1 style="font-size:18px">AS-IS → Эффекты платформы</h1><p>Что меняет цифровизация процесса принудительного взыскания</p></div></div>
    <div class="asis-grid anim">
      <div class="asis-col bad"><h3>${icon('alert', 17)} КАК ЕСТЬ (AS-IS)</h3><ul>${AS_IS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="asis-col good"><h3>${icon('check', 17)} РЕЗУЛЬТАТЫ / ЭФФЕКТЫ</h3><ul>${EFFECTS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>`;
  }

  /* ================= VIEW: СУДЫ ================= */
  function vCourt() {
    const loans = myLoans().filter(l => stageOf(l).org === 'court');
    const civil = loans.filter(l => l.type === 'fiz');
    const econ = loans.filter(l => l.type === 'yur');
    const writs = myLoans().filter(l => l.stageIdx >= SIDX.writ && l.stageId !== 'closed').length;
    const byInst = ['Первая инстанция', 'Апелляция', 'Кассация', 'Решение вынесено'].map((inst, i) => ({
      label: inst, value: loans.filter(l => l.court && l.court.instance === inst).length,
      color: ['#f59e0b', '#fb923c', '#f87171', '#22c55e'][i]
    })).filter(x => x.value > 0);

    return `
    <div class="page-head">
      <div><h1>Судебные дела</h1><p>Физ. лица — гражданский суд · юр. лица — экономический суд · первая инстанция → апелляция → кассация → решение</p></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('court', 19)}</div><span class="k-label">Дел в производстве</span></div><div class="k-val">${loans.length}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('investor', 19)}</div><span class="k-label">Гражданский суд</span></div><div class="k-val">${civil.length}<small>физ. лица</small></div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--violet-soft);color:var(--violet)">${icon('bank', 19)}</div><span class="k-label">Экономический суд</span></div><div class="k-val">${econ.length}<small>юр. лица</small></div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('moderation', 19)}</div><span class="k-label">Исп. листов выдано</span></div><div class="k-val">${writs}</div></div>
    </div>
    <div class="grid g-23 mt anim">
      <div class="card">
        <h3>Дела на рассмотрении</h3><div class="sub">Нажмите на строку для просмотра полного пути кредита</div>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Дело №</th><th>Заёмщик</th><th>Суд</th><th>Инстанция</th><th class="num">Сумма иска</th><th>Заседание</th><th class="num">В суде</th></tr></thead>
          <tbody>${loans.sort((a, b) => b.daysInStage - a.daysInStage).map(l => `
            <tr class="row-link" data-loan="${l.id}">
              <td class="b" style="white-space:nowrap">${esc(l.court.caseNo)}</td>
              <td><div class="b">${esc(l.borrower)}</div><div class="mut">${esc(bankOf(l.bank).short)} · ${esc(l.region)}</div></td>
              <td>${orgPill('court', l.court.type.replace(' суд', ''))}</td>
              <td class="mut">${esc(l.court.instance)}</td>
              <td class="num b">${fmtMoney(l.amount)}</td>
              <td class="mut">${l.court.hearing ? fmtDate(l.court.hearing) : '—'}</td>
              <td class="num ${l.daysInStage > 60 ? 'sla-warn' : 'mut'}">${l.daysInStage} дн.</td>
            </tr>`).join('')}</tbody>
        </table></div>
      </div>
      <div>
        <div class="card" style="margin-bottom:16px">
          <h3>По инстанциям</h3><div class="sub">Распределение дел</div>
          ${hbars(byInst.map(x => ({ ...x, display: x.value })), '#f59e0b')}
        </div>
        <div class="card">
          <h3>Маршрут после решения</h3><div class="sub">Шаг 8 — отправка исполнительного листа</div>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;color:var(--text-2)">
            <div style="display:flex;gap:10px;align-items:flex-start"><span style="font-size:16px">🏢</span><span><b>Юр. лицо</b> — дело отправляется обратно в коммерческий банк для самостоятельного принудительного взыскания в течение <b>15 дней</b></span></div>
            <div style="display:flex;gap:10px;align-items:flex-start"><span style="font-size:16px">👤</span><span><b>Физ. лицо</b> — дело направляется напрямую в Бюро принудительного исполнения</span></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ================= VIEW: ИСПОЛНЕНИЕ ================= */
  function vEnforcement() {
    const stagesB = ['bpiCheck', 'bpiOpen', 'notify'];
    const loans = myLoans().filter(l => stagesB.includes(l.stageId));
    const checking = loans.filter(l => l.stageId === 'bpiCheck');
    const opened = loans.filter(l => l.stageId === 'bpiOpen');
    const notified = loans.filter(l => l.stageId === 'notify');
    const seized = myLoans().filter(l => l.stageIdx >= SIDX.auction1 && l.stageId !== 'closed').length;

    return `
    <div class="page-head">
      <div><h1>Исполнительное производство · БПИ</h1><p>Шаги 14–16: рассмотрение листа → возбуждение дела → уведомление заёмщика (15 дней на добровольное погашение)</p></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--orange-soft);color:var(--orange)">${icon('moderation', 19)}</div><span class="k-label">Листы на рассмотрении</span></div><div class="k-val">${checking.length}</div><div class="k-foot">шаг 14 · проверка достаточности данных</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--orange-soft);color:var(--orange)">${icon('bpi', 19)}</div><span class="k-label">Дел возбуждено</span></div><div class="k-val">${opened.length}</div><div class="k-foot">шаг 15 · решение о возбуждении</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('clock', 19)}</div><span class="k-label">Период добровольного погашения</span></div><div class="k-val">${notified.length}</div><div class="k-foot">шаг 16 · 15 дней заёмщику</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--teal-soft);color:var(--teal)">${icon('auction', 19)}</div><span class="k-label">Имущество изъято</span></div><div class="k-val">${seized}</div><div class="k-foot">передано на Е-Аукцион</div></div>
    </div>
    <div class="card mt anim">
      <h3>Исполнительные дела</h3><div class="sub">Активные производства Бюро принудительного исполнения</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Документ</th><th>Заёмщик</th><th>Этап</th><th class="num">Сумма</th><th style="min-width:200px">Добровольное погашение</th><th class="num">Дней</th></tr></thead>
        <tbody>${loans.sort((a, b) => SIDX[b.stageId] - SIDX[a.stageId]).map(l => {
      const left = l.enforcement.voluntaryLeft;
      const volCell = l.stageId === 'notify'
        ? `<div style="display:flex;align-items:center;gap:9px">
             <div class="bar" style="flex:1"><i style="width:${((15 - left) / 15 * 100).toFixed(0)}%;background:${left <= 3 ? 'var(--red)' : 'var(--amber)'}"></i></div>
             <b style="font-size:12px;white-space:nowrap;${left <= 3 ? 'color:var(--red)' : ''}">${left} дн.</b></div>`
        : '<span class="mut">—</span>';
      return `<tr class="row-link" data-loan="${l.id}">
            <td><div class="b">${esc(l.enforcement.caseNo || l.enforcement.writNo)}</div><div class="mut">${esc(l.enforcement.caseNo ? l.enforcement.writNo : 'исполнительный лист')}</div></td>
            <td><div class="b">${esc(l.borrower)}</div><div class="mut">${esc(bankOf(l.bank).short)} · ${esc(l.region)}</div></td>
            <td>${pill(l)}</td>
            <td class="num b">${fmtMoney(l.amount)}</td>
            <td>${volCell}</td>
            <td class="num ${slaOver(l) ? 'sla-warn' : 'mut'}">${l.daysInStage}</td>
          </tr>`;
    }).join('')}</tbody>
      </table></div>
    </div>`;
  }

  /* ================= VIEW: АУКЦИОН ================= */
  function vAuction() {
    const lots = myLots();
    const active = lots.filter(x => x.status === 'active');
    const it1 = active.filter(x => x.iteration === 1);
    const it2 = active.filter(x => x.iteration === 2);
    const sold = lots.filter(x => x.status === 'sold');
    const notSold = lots.filter(x => x.status === 'not_sold');
    const soldSum = sold.reduce((s, x) => s + x.soldPrice, 0);

    const lotCard = (lot) => {
      const pct = lot.status === 'active' ? ((lot.totalDays - lot.daysLeft) / lot.totalDays * 100) : 100;
      const stBadge = lot.status === 'active'
        ? `<span class="pill" style="background:rgba(255,255,255,.92);color:${lot.iteration === 2 ? '#dc2626' : '#0d9488'}">${lot.iteration === 2 ? 'Итерация II · −25%' : 'Итерация I'}</span>`
        : lot.status === 'sold'
          ? '<span class="pill" style="background:rgba(255,255,255,.92);color:#16a34a">Продано</span>'
          : '<span class="pill" style="background:rgba(255,255,255,.92);color:#dc2626">Не реализовано</span>';
      return `<div class="lot-card anim-item">
        <div class="lot-img" style="background:linear-gradient(135deg,${lot.grad[0]},${lot.grad[1]})">
          <span>${lot.icon}</span>
          <span class="li-badge">${esc(lot.id)}</span>
          <span class="li-status">${stBadge}</span>
        </div>
        <div class="lot-body">
          <b class="lt">${esc(lot.title)}</b>
          <div class="lm"><span>${esc(lot.typeLabel)}</span><span>${esc(lot.region)}</span><span>${esc(bankOf(lot.bank).short)}</span></div>
          <div class="lot-price">
            <span class="pv">${fmtSum(lot.status === 'sold' ? lot.soldPrice : lot.price)}</span>
            ${lot.iteration === 2 && lot.status !== 'sold' ? `<span class="old">${fmtMoney(lot.startPrice)}</span><span class="disc">−25%</span>` : ''}
          </div>
          ${lot.status === 'active' ? `
          <div class="lot-timer">
            <div class="lt-row"><span>${lot.bids} ${plural(lot.bids, 'ставка', 'ставки', 'ставок')}</span><span>осталось ${daysWord(lot.daysLeft)} из ${lot.totalDays}</span></div>
            <div class="bar"><i style="width:${pct.toFixed(0)}%;background:${lot.daysLeft <= 3 ? 'var(--red)' : 'var(--teal)'}"></i></div>
          </div>` : lot.status === 'not_sold' ? `
          <div style="font-size:12px;color:var(--text-3);margin-top:auto">После нескольких попыток не продано → шаг 18: письмо банку о принятии имущества на баланс</div>` : `
          <div style="font-size:12px;color:var(--green);font-weight:650;margin-top:auto">${lot.bids} ${plural(lot.bids, 'ставка', 'ставки', 'ставок')} · завершён ${fmtDate(lot.endDate)}</div>`}
          <button class="btn small" data-lot-loan="${lot.loanId}" style="margin-top:6px">${icon('eye', 14)} Кредит ${esc(lot.loanId)}</button>
        </div>
      </div>`;
    };

    return `
    <div class="page-head">
      <div><h1>Е-Аукцион · E-AUKSION</h1><p>Шаг 17: итерация I — 15 дней · итерация II — 30 дней со снижением цены на 25% · продажа либо аренда имущества</p></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--teal-soft);color:var(--teal)">${icon('auction', 19)}</div><span class="k-label">Активных лотов</span></div><div class="k-val">${active.length}</div><div class="k-foot">итерация I: ${it1.length} · итерация II: ${it2.length}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('money', 19)}</div><span class="k-label">Реализовано</span></div><div class="k-val">${sold.length}<small>лотов</small></div><div class="k-foot">${fmtSum(soldSum)}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--red-soft);color:var(--red)">${icon('alert', 19)}</div><span class="k-label">Не реализовано</span></div><div class="k-val">${notSold.length}</div><div class="k-foot">→ письмо банку (шаг 18)</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('clock', 19)}</div><span class="k-label">Завершаются ≤ 3 дней</span></div><div class="k-val">${active.filter(x => x.daysLeft <= 3).length}</div><div class="k-foot">требуют решения по итогам</div></div>
    </div>
    <h3 style="margin:24px 0 12px;font-size:15px">Активные торги</h3>
    <div class="lot-grid anim">${active.sort((a, b) => a.daysLeft - b.daysLeft).map(lotCard).join('') || '<div class="empty card"><div class="e-ic">🔨</div>Нет активных лотов</div>'}</div>
    ${notSold.length ? `<h3 style="margin:24px 0 12px;font-size:15px">Не реализованы — передача банку</h3><div class="lot-grid anim">${notSold.map(lotCard).join('')}</div>` : ''}
    ${sold.length ? `<h3 style="margin:24px 0 12px;font-size:15px">Завершённые торги</h3><div class="lot-grid anim">${sold.slice(0, 8).map(lotCard).join('')}</div>` : ''}`;
  }
  function bindLots() {
    document.querySelectorAll('[data-lot-loan]').forEach(b =>
      b.addEventListener('click', () => { location.hash = '#/loans/' + b.dataset.lotLoan; }));
  }

  /* ================= ПАСПОРТ ОБЪЕКТА ================= */
  function propPassport(p) {
    const loan = LOANS.find(l => l.id === p.loanId);
    const statusLabel = { auction: 'На реализации (Е-Аукцион)', balance: 'На балансе банка', sold: 'Реализовано', market: 'На витрине' }[p.status];
    modal(`
      <div class="modal-head">
        <div style="width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:25px;background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]});flex-shrink:0">${p.icon}</div>
        <div><h3>${esc(p.title)}</h3><small>${esc(p.id)} · Цифровой паспорт объекта · ${esc(statusLabel)}</small></div>
        <button class="modal-x" onclick="__closeModal()">×</button>
      </div>
      <div style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px">
          <span style="color:var(--text-2)">Полнота данных паспорта</span>
          <span style="color:${p.completeness === 100 ? 'var(--green)' : p.completeness >= 80 ? 'var(--amber)' : 'var(--red)'}">${p.completeness}%</span>
        </div>
        <div class="bar"><i style="width:${p.completeness}%;background:${p.completeness === 100 ? 'var(--green)' : p.completeness >= 80 ? 'var(--amber)' : 'var(--red)'}"></i></div>
        ${p.missing.length ? `<div style="margin-top:9px">${p.missing.map(m => `<span class="chip red">⚠ ${esc(m)}</span>`).join('')}</div>` : ''}
      </div>
      <div class="kv" style="margin-bottom:18px">
        <div><small>Тип объекта</small><b>${esc(p.typeLabel)}</b></div>
        <div><small>Регион</small><b>${esc(p.region)}</b></div>
        <div><small>Площадь</small><b>${nf.format(p.area)} м²</b></div>
        ${p.landPlot ? `<div><small>Земельный участок</small><b>${p.landPlot} га</b></div>` : ''}
        <div><small>Год постройки / выпуска</small><b>${p.year}</b></div>
        ${p.power ? `<div><small>Мощность</small><b>${esc(p.power)}</b></div>` : ''}
        <div><small>Состояние</small><b>${esc(p.condition)}</b></div>
        <div><small>Кадастровый номер</small><b>${p.cadastre ? esc(p.cadastre) : '<span class="sla-warn">не заполнено</span>'}</b></div>
        <div><small>Балансовый счёт</small><b>${esc(p.account)}</b></div>
        <div><small>Оценочная стоимость</small><b>${fmtSum(p.value)}</b></div>
        <div><small>Документы</small><b>${esc(p.docs)}</b></div>
        <div><small>Фотографии</small><b>${p.photos ? p.photos + ' шт.' : '<span class="sla-warn">отсутствуют</span>'}</b></div>
        <div><small>Банк-балансодержатель</small><b>${esc(bankOf(p.bank).name)}</b></div>
        <div><small>Кредит</small><b><a href="#/loans/${esc(p.loanId)}" onclick="__closeModal()">${esc(p.loanId)}</a>${loan ? ' · ' + esc(loan.borrower) : ''}</b></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${p.onMarket ? `<span class="pill" style="background:var(--accent-soft);color:var(--teal)">Витрина: ${esc(p.marketMode)}</span>` : ''}
        ${p.status === 'balance' ? `<button class="btn small" onclick="__toast('Объект направлен на повторный аукцион (шаг 23)')">${icon('auction', 14)} Повторно на аукцион</button>` : ''}
      </div>`);
  }

  /* ================= VIEW: РЕЕСТР ИМУЩЕСТВА ================= */
  function vProperty() {
    const props = myProps();
    const onBalance = props.filter(p => p.status === 'balance');
    const balSum = onBalance.reduce((s, p) => s + p.value, 0);
    const avgCompl = props.length ? (props.reduce((s, p) => s + p.completeness, 0) / props.length) : 0;
    return `
    <div class="page-head">
      <div><h1>Реестр имущества</h1><p>Шаги 19–21: единая база всех объектов, принятых банками на баланс (счета 16701, 16703) · цифровой паспорт объекта</p></div>
      <div class="ph-right"><button class="btn" id="csvProps">${icon('download', 16)} Экспорт CSV</button></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--primary-soft);color:var(--primary)">${icon('property', 19)}</div><span class="k-label">Объектов в реестре</span></div><div class="k-val">${props.length}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('bank', 19)}</div><span class="k-label">На балансе банков</span></div><div class="k-val">${onBalance.length}</div><div class="k-foot">${fmtSum(balSum)}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--teal-soft);color:var(--teal)">${icon('market', 19)}</div><span class="k-label">На витрине</span></div><div class="k-val">${props.filter(p => p.onMarket).length}</div><div class="k-foot">продажа и аренда</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:${avgCompl >= 90 ? 'var(--green-soft);color:var(--green)' : 'var(--amber-soft);color:var(--amber)'}">${icon('moderation', 19)}</div><span class="k-label">Полнота данных ⌀</span></div><div class="k-val">${avgCompl.toFixed(0)}%</div><div class="k-foot">${props.filter(p => p.completeness < 100).length} карточек неполные</div></div>
    </div>
    <div class="card mt anim">
      <h3>Объекты имущества</h3><div class="sub">Нажмите на строку — откроется цифровой паспорт объекта</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Объект</th><th>Тип</th><th>Банк</th><th>Регион</th><th class="num">Оценка</th><th>Счёт</th><th>Статус</th><th>Полнота</th></tr></thead>
        <tbody>${props.sort((a, b) => a.completeness - b.completeness).map(p => `
          <tr class="row-link" data-prop="${p.id}">
            <td><div style="display:flex;gap:10px;align-items:center">
              <div style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:16px;background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">${p.icon}</div>
              <div><div class="b">${esc(p.id)}</div><div class="mut">${esc(p.loanId)}</div></div></div></td>
            <td>${esc(p.typeLabel)}</td>
            <td>${esc(bankOf(p.bank).short)}</td>
            <td class="mut">${esc(p.region)}</td>
            <td class="num b">${fmtMoney(p.value)}</td>
            <td class="mut">${esc(p.account)}</td>
            <td>${p.status === 'balance' ? orgPill('bank', 'На балансе') : p.status === 'sold' ? orgPill('done', 'Реализовано') : orgPill('auction', 'На аукционе')}</td>
            <td><div class="compl"><div class="bar" style="flex:1"><i style="width:${p.completeness}%;background:${p.completeness === 100 ? 'var(--green)' : p.completeness >= 80 ? 'var(--amber)' : 'var(--red)'}"></i></div><b>${p.completeness}%</b></div></td>
          </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  }
  function bindProperty() {
    document.querySelectorAll('tr[data-prop]').forEach(r => {
      r.tabIndex = 0; r.setAttribute('role', 'button');
      const open = () => { const p = PROPERTIES.find(x => x.id === r.dataset.prop); if (p) propPassport(p); };
      r.addEventListener('click', open);
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    const csv = $('#csvProps');
    if (csv) csv.addEventListener('click', () => exportCSV(
      ['ID', 'Тип', 'Банк', 'Регион', 'Оценка', 'Счёт', 'Статус', 'Полнота %'],
      myProps().map(p => [p.id, p.typeLabel, bankOf(p.bank).name, p.region, p.value, p.account, p.status, p.completeness]),
      'npl-property'));
    const op = $('#openProp');
    if (op) op.addEventListener('click', () => { const p = PROPERTIES.find(x => x.id === op.dataset.prop); if (p) propPassport(p); });
  }

  /* ================= VIEW: ВИТРИНА ================= */
  function vMarket() {
    let props = PROPERTIES.filter(p => p.onMarket);
    if (state.marketType) props = props.filter(p => p.type === state.marketType);
    const types = [...new Set(PROPERTIES.filter(p => p.onMarket).map(p => p.type))];
    const totalVal = PROPERTIES.filter(p => p.onMarket).reduce((s, p) => s + p.value, 0);
    return `
    <div class="market-hero anim">
      <h2>Витрина имущества · Marketplace</h2>
      <p>Объекты, изъятые в рамках взыскания проблемных кредитов и принятые банками на баланс. Доступны для покупки и аренды инвесторам и клиентам банков. Каждый объект — с цифровым паспортом.</p>
      <div class="mh-stats">
        <div><b>${PROPERTIES.filter(p => p.onMarket).length}</b><small>объектов доступно</small></div>
        <div><b>${fmtMoney(totalVal)}</b><small>сум — суммарная оценка</small></div>
        <div><b>${[...new Set(PROPERTIES.filter(p => p.onMarket).map(p => p.region))].length}</b><small>регионов</small></div>
      </div>
    </div>
    <div class="type-chips">
      <button class="type-chip ${!state.marketType ? 'sel' : ''}" data-mt="">Все типы</button>
      ${types.map(t => { const pt = window.DB.PROP_TYPES.find(x => x.id === t); return `<button class="type-chip ${state.marketType === t ? 'sel' : ''}" data-mt="${t}">${pt.icon} ${esc(pt.label)}</button>`; }).join('')}
    </div>
    <div class="lot-grid anim">
      ${props.map(p => `
        <div class="lot-card">
          <div class="lot-img" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">
            <span>${p.icon}</span>
            <span class="li-badge">${esc(p.marketMode)}</span>
          </div>
          <div class="lot-body">
            <b class="lt">${esc(p.title)}</b>
            <div class="lm"><span>${nf.format(p.area)} м²</span><span>${p.year} г.</span><span>${esc(p.condition)}</span></div>
            <div class="lm"><span>${esc(p.region)}</span><span>${esc(bankOf(p.bank).short)}</span></div>
            <div class="lot-price"><span class="pv">${fmtSum(p.value)}</span></div>
            <div style="display:flex;gap:8px;margin-top:auto">
              <button class="btn small" data-pass="${p.id}">${icon('eye', 14)} Паспорт</button>
              <button class="btn small primary" data-req="${p.id}">${icon('send', 14)} Оставить заявку</button>
            </div>
          </div>
        </div>`).join('') || '<div class="empty card" style="grid-column:1/-1"><div class="e-ic">🏷️</div>Нет объектов выбранного типа</div>'}
    </div>`;
  }
  function bindMarket() {
    document.querySelectorAll('[data-mt]').forEach(b =>
      b.addEventListener('click', () => { state.marketType = b.dataset.mt; router(); }));
    document.querySelectorAll('[data-pass]').forEach(b =>
      b.addEventListener('click', () => { const p = PROPERTIES.find(x => x.id === b.dataset.pass); if (p) propPassport(p); }));
    document.querySelectorAll('[data-req]').forEach(b =>
      b.addEventListener('click', () => toast('Заявка отправлена. Банк-балансодержатель свяжется с вами.')));
  }

  /* ================= VIEW: ОТЧЁТНОСТЬ ================= */
  function vReports() {
    const loans = myLoans();
    const tabs = [['banks', 'По банкам'], ['regions', 'По регионам'], ['stages', 'По этапам']];
    let table = '';
    if (state.reportTab === 'banks') {
      const rows = BANKS.map(b => {
        const bl = loans.filter(l => l.bank === b.id);
        if (!bl.length) return null;
        const act = bl.filter(l => l.stageId !== 'closed');
        return {
          name: b.name, total: bl.length,
          sum: act.reduce((s, l) => s + l.amount, 0),
          court: act.filter(l => stageOf(l).org === 'court').length,
          bpi: act.filter(l => stageOf(l).org === 'bpi').length,
          auc: act.filter(l => stageOf(l).org === 'auction').length,
          closed: bl.filter(l => l.stageId === 'closed').length,
          recovered: bl.reduce((s, l) => s + (l.recovered || 0), 0)
        };
      }).filter(Boolean).sort((a, b) => b.sum - a.sum);
      table = `<table class="tbl"><thead><tr><th>Банк</th><th class="num">Кредитов</th><th class="num">Долг (актив)</th><th class="num">В суде</th><th class="num">В БПИ</th><th class="num">На аукционе</th><th class="num">Закрыто</th><th class="num">Взыскано</th></tr></thead>
        <tbody>${rows.map(r => `<tr><td class="b">${esc(r.name)}</td><td class="num">${r.total}</td><td class="num b">${fmtMoney(r.sum)}</td><td class="num">${r.court}</td><td class="num">${r.bpi}</td><td class="num">${r.auc}</td><td class="num">${r.closed}</td><td class="num" style="color:var(--green);font-weight:700">${fmtMoney(r.recovered)}</td></tr>`).join('')}</tbody></table>`;
      window.__reportData = { head: ['Банк', 'Кредитов', 'Долг', 'В суде', 'В БПИ', 'На аукционе', 'Закрыто', 'Взыскано'], rows: rows.map(r => [r.name, r.total, r.sum, r.court, r.bpi, r.auc, r.closed, r.recovered]), name: 'npl-report-banks' };
    } else if (state.reportTab === 'regions') {
      const rows = REGIONS.map(rg => {
        const rl = loans.filter(l => l.region === rg);
        if (!rl.length) return null;
        const act = rl.filter(l => l.stageId !== 'closed');
        return { name: rg, total: rl.length, sum: act.reduce((s, l) => s + l.amount, 0), props: myProps().filter(p => p.region === rg).length, closed: rl.filter(l => l.stageId === 'closed').length };
      }).filter(Boolean).sort((a, b) => b.sum - a.sum);
      table = `<table class="tbl"><thead><tr><th>Регион</th><th class="num">Кредитов</th><th class="num">Долг (актив)</th><th class="num">Объектов имущества</th><th class="num">Закрыто</th></tr></thead>
        <tbody>${rows.map(r => `<tr><td class="b">${esc(r.name)}</td><td class="num">${r.total}</td><td class="num b">${fmtMoney(r.sum)}</td><td class="num">${r.props}</td><td class="num">${r.closed}</td></tr>`).join('')}</tbody></table>`;
      window.__reportData = { head: ['Регион', 'Кредитов', 'Долг', 'Объектов', 'Закрыто'], rows: rows.map(r => [r.name, r.total, r.sum, r.props, r.closed]), name: 'npl-report-regions' };
    } else {
      const rows = STAGES.map(st => {
        const sl = loans.filter(l => l.stageId === st.id);
        if (!sl.length) return null;
        const avg = sl.reduce((s, l) => s + l.daysInStage, 0) / sl.length;
        return { name: `Шаг ${st.num} · ${st.title}`, org: ORGS[st.org].label, total: sl.length, sum: sl.reduce((s, l) => s + l.amount, 0), avg: st.id === 'closed' ? null : avg, sla: st.sla, breach: sl.filter(l => slaOver(l) > 0).length };
      }).filter(Boolean);
      table = `<table class="tbl"><thead><tr><th>Этап</th><th>Организация</th><th class="num">Кредитов</th><th class="num">Сумма</th><th class="num">⌀ дней</th><th class="num">SLA</th><th class="num">Нарушений</th></tr></thead>
        <tbody>${rows.map(r => `<tr><td class="b">${esc(r.name)}</td><td class="mut">${esc(r.org)}</td><td class="num">${r.total}</td><td class="num b">${fmtMoney(r.sum)}</td><td class="num">${r.avg != null ? r.avg.toFixed(1) : '—'}</td><td class="num mut">${r.sla || '—'}</td><td class="num ${r.breach ? 'sla-warn' : ''}">${r.breach || '—'}</td></tr>`).join('')}</tbody></table>`;
      window.__reportData = { head: ['Этап', 'Организация', 'Кредитов', 'Сумма', 'Ср. дней', 'SLA', 'Нарушений'], rows: rows.map(r => [r.name, r.org, r.total, r.sum, r.avg != null ? r.avg.toFixed(1) : '', r.sla, r.breach]), name: 'npl-report-stages' };
    }
    return `
    <div class="page-head">
      <div><h1>Отчётность и аналитика</h1><p>Автоматическое формирование сводных отчётов в реальном времени — без ручного сбора данных</p></div>
      <div class="ph-right"><button class="btn primary" id="csvReport">${icon('download', 16)} Экспорт CSV</button></div>
    </div>
    <div class="tabs anim">${tabs.map(([id, lb]) => `<button class="tab ${state.reportTab === id ? 'sel' : ''}" data-tab="${id}">${esc(lb)}</button>`).join('')}</div>
    <div class="card anim"><div class="tbl-wrap">${table}</div></div>
    <div class="grid g-2 mt anim">
      <div class="card">
        <h3>Суммы взыскания по месяцам</h3><div class="sub">Фактически взысканные средства, млрд сум</div>
        ${lineChart([MONTHLY.map(m => Math.round(m.recovered / 1e9))], MONTHLY.map(m => m.label), ['#14b8a6'], 190)}
      </div>
      <div class="card">
        <h3>Сводка для Центрального банка</h3><div class="sub">Управленческая аналитика</div>
        <div class="kv">
          <div><small>Активная задолженность</small><b>${fmtSum(loans.filter(l => l.stageId !== 'closed').reduce((s, l) => s + l.amount, 0))}</b></div>
          <div><small>Взыскано всего</small><b style="color:var(--green)">${fmtSum(loans.reduce((s, l) => s + (l.recovered || 0), 0))}</b></div>
          <div><small>Нарушений SLA</small><b style="color:${alerts().length ? 'var(--red)' : 'var(--green)'}">${alerts().length}</b></div>
          <div><small>Объектов на балансе</small><b>${myProps().filter(p => p.status === 'balance').length}</b></div>
          <div><small>Средний срок до суда</small><b>~${(() => { const ls = loans.filter(l => l.stageIdx >= SIDX.court); if (!ls.length) return 0; return Math.round(ls.reduce((s, l) => s + l.history.filter(h => SIDX[h.stage] < SIDX.court).reduce((x, h) => x + h.days, 0), 0) / ls.length); })()} дней</b></div>
          <div><small>Конверсия в закрытие</small><b>${(loans.filter(l => l.stageId === 'closed').length / loans.length * 100).toFixed(0)}%</b></div>
        </div>
      </div>
    </div>`;
  }
  function bindReports() {
    document.querySelectorAll('[data-tab]').forEach(b =>
      b.addEventListener('click', () => { state.reportTab = b.dataset.tab; router(); }));
    $('#csvReport').addEventListener('click', () => {
      const d = window.__reportData;
      exportCSV(d.head, d.rows, d.name);
    });
  }

  /* ================= VIEW: МОДЕРАЦИЯ (ЦБ) ================= */
  function vModeration() {
    const inc = PROPERTIES.filter(p => p.completeness < 100).sort((a, b) => a.completeness - b.completeness);
    const full = PROPERTIES.length - inc.length;
    return `
    <div class="page-head">
      <div><h1>Модерация данных</h1><p>Шаг 22: Служба ЦБ по проблемным кредитам и активам — проверка обязательных полей, выявление неполных карточек</p></div>
    </div>
    <div class="grid g-3 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('check', 19)}</div><span class="k-label">Карточки заполнены</span></div><div class="k-val">${full}<small>из ${PROPERTIES.length}</small></div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('alert', 19)}</div><span class="k-label">Неполные карточки</span></div><div class="k-val">${inc.length}</div><div class="k-foot">требуют запроса данных у банков</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--primary-soft);color:var(--primary)">${icon('cb', 19)}</div><span class="k-label">Участие в проверке</span></div><div class="k-val" style="font-size:15px;line-height:1.4">Департамент пруденциального надзора ЦБ</div></div>
    </div>
    <div class="card mt anim">
      <h3>Неполные карточки объектов</h3><div class="sub">Отсортировано по полноте — сначала самые проблемные</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Объект</th><th>Банк</th><th>Отсутствующие поля</th><th style="min-width:150px">Полнота</th><th></th></tr></thead>
        <tbody>${inc.map(p => `
          <tr>
            <td><div style="display:flex;gap:10px;align-items:center">
              <div style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:16px;background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">${p.icon}</div>
              <div><div class="b">${esc(p.id)}</div><div class="mut">${esc(p.typeLabel)} · ${esc(p.region)}</div></div></div></td>
            <td>${esc(bankOf(p.bank).short)}</td>
            <td>${p.missing.map(m => `<span class="chip red">${esc(m)}</span>`).join('')}</td>
            <td><div class="compl"><div class="bar" style="flex:1"><i style="width:${p.completeness}%;background:${p.completeness >= 80 ? 'var(--amber)' : 'var(--red)'}"></i></div><b>${p.completeness}%</b></div></td>
            <td style="white-space:nowrap"><button class="btn small" data-view-pass="${p.id}">${icon('eye', 14)} Паспорт</button>
            <button class="btn small" data-ask="${p.id}">${icon('send', 14)} Запросить</button></td>
          </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  }
  function bindModeration() {
    document.querySelectorAll('[data-ask]').forEach(b =>
      b.addEventListener('click', () => { const p = PROPERTIES.find(x => x.id === b.dataset.ask); toast(`Запрос на дозаполнение карточки ${p.id} отправлен в ${bankOf(p.bank).short}`); }));
    document.querySelectorAll('[data-view-pass]').forEach(b =>
      b.addEventListener('click', () => { const p = PROPERTIES.find(x => x.id === b.dataset.viewPass); if (p) propPassport(p); }));
  }

  /* ================= VIEW: РАННЕЕ ПРЕДУПРЕЖДЕНИЕ ================= */
  function stageBar(st) {
    const tot = st.s1.count + st.s2.count + st.s3.count || 1;
    const seg = (c, color, label) => `<div class="stage-seg" style="width:${(c.count / tot * 100).toFixed(1)}%;background:${color}" title="${label}: ${c.count}">${c.count / tot > 0.05 ? c.count : ''}</div>`;
    return `<div class="stage-bar">
      ${seg(st.s1, 'var(--green)', 'Stage 1')}${seg(st.s2, 'var(--amber)', 'Stage 2')}${seg(st.s3, 'var(--red)', 'Stage 3 / NPL')}
    </div>
    <div class="chart-legend" style="margin-top:12px">
      <span><i style="background:var(--green)"></i> Stage 1 · норма · ${st.s1.count} · ${fmtMoney(st.s1.value)}</span>
      <span><i style="background:var(--amber)"></i> Stage 2 · под наблюдением · ${st.s2.count} · ${fmtMoney(st.s2.value)}</span>
      <span><i style="background:var(--red)"></i> Stage 3 · NPL · ${st.s3.count} · ${fmtMoney(st.s3.value)}</span>
    </div>`;
  }

  function vEarlyWarning() {
    const scope = currentScope();
    const K = getKpi() || {};
    const st = ENG.staging(scope);
    const wl = ENG.watchlist(scope);
    const today = ENG.world.meta.day;
    const s2pct = ENG.kpiHistory('stage2.share').map(v => +(v * 100).toFixed(2));
    const fun = [
      { label: 'Stage 1 · норма', value: st.s1.count, color: '#22c55e' },
      { label: 'Stage 2 · SICR', value: st.s2.count, color: '#f59e0b' },
      { label: 'Stage 3 · NPL', value: st.s3.count, color: '#ef4444' },
      { label: 'Закрыто', value: K['portfolio.closedCount'] || 0, color: '#6366f1' }
    ];
    return `
    <div class="page-head">
      <div><h1>Раннее предупреждение · потенциально проблемные кредиты</h1>
      <p>Отдел по работе с потенциально проблемными кредитами (НИЗОМ) — раннее выявление, мониторинг уровня риска и формирование watch-list по модели IFRS-9</p></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('bell', 19)}</div><span class="k-label">Доля Stage 2 (watch)</span></div>
        <div class="k-val"><span class="k-num" data-live="stage2.share" data-fmt="pct">${fmtVal(K['stage2.share'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('stage2.share', true)} <span class="k-spark" data-spark="stage2.share" data-sparkcolor="var(--amber)"></span></div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--violet-soft);color:var(--violet)">${icon('radar', 19)}</div><span class="k-label">Заёмщиков на watch-list</span></div>
        <div class="k-val"><span class="k-num" data-live="watch.count" data-fmt="int">${K['watch.count'] || 0}</span></div>
        <div class="k-foot">требуют усиленного мониторинга</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('check', 19)}</div><span class="k-label">Полнота раннего выявления</span></div>
        <div class="k-val"><span class="k-num" data-live="ew.hitRate" data-fmt="pct">${fmtVal(K['ew.hitRate'], 'pct')}</span></div>
        <div class="k-foot">доля NPL, пойманных на Stage 2</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('money', 19)}</div><span class="k-label">Ожидаемые потери (ECL)</span></div>
        <div class="k-val"><span class="k-num" data-live="ecl.total" data-fmt="money">${fmtVal(K['ecl.total'], 'money')}</span></div>
        <div class="k-foot"><span data-live="ecl.rate" data-fmt="pct">${fmtVal(K['ecl.rate'], 'pct')}</span> от портфеля</div></div>
    </div>
    <div class="grid g-23 mt anim">
      <div class="card">
        <h3>Структура портфеля по стадиям IFRS-9</h3><div class="sub">Миграция: Stage 1 (норма) → Stage 2 (значимый рост риска, SICR) → Stage 3 (дефолт, NPL)</div>
        ${stageBar(st)}
        <div style="margin-top:18px"><div class="sub">Воронка миграции</div>${funnel(fun)}</div>
      </div>
      <div class="card">
        <h3>Динамика доли Stage 2</h3><div class="sub">Доля кредитов «под наблюдением», % — история движка</div>
        ${lineChart([s2pct.length > 1 ? s2pct : [0, 0]], (s2pct.length > 1 ? s2pct : [0, 0]).map(() => ''), ['#d97706'], 200)}
      </div>
    </div>
    <div class="card mt anim">
      <h3>Watch-list · реестр потенциально проблемных кредитов</h3><div class="sub">Stage 2, отсортировано по вероятности дефолта (PD) — ранний сигнал по НИЗОМ</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Кредит</th><th>Заёмщик</th><th>Отрасль</th><th>Банк</th><th class="num">DPD</th><th>Рейтинг</th><th class="num">DSCR</th><th>Ден. поток</th><th class="num">PD (12м)</th><th class="num">Покрытие залогом</th><th class="num">Дней в Stage 2</th></tr></thead>
        <tbody>${wl.slice(0, 40).map(({ l, b }) => {
          const dw = l.becameStage2Day != null ? (today - l.becameStage2Day) : null;
          return `<tr>
            <td class="b" style="white-space:nowrap">${esc(l.id)}</td>
            <td><div class="b">${esc(l.borrower)}</div><div class="mut">${l.type === 'fiz' ? 'Физ. лицо' : 'Юр. лицо'} · ${esc(l.region)}</div></td>
            <td class="mut">${esc(sectorLabel(l.sector))}</td>
            <td>${esc(bankOf(l.bank).short)}</td>
            <td class="num ${l.dpd >= 60 ? 'sla-warn' : l.dpd >= 30 ? '' : 'mut'}">${l.dpd}</td>
            <td>${ratingPill(l.watchRating)}</td>
            <td class="num ${b.dscr < 1 ? 'sla-warn' : ''}">${b.dscr.toFixed(2)} ${trendArrow(sgnNum(b.dscrTrend))}</td>
            <td>${cfArrow(b.cashflowTrend)}</td>
            <td class="num b">${(l.pd * 100).toFixed(1)}%</td>
            <td class="num">${(l.ccr * 100).toFixed(0)}%</td>
            <td class="num mut">${dw != null ? dw : '—'}</td>
          </tr>`;
        }).join('') || '<tr><td colspan="11"><div class="empty">Нет кредитов под наблюдением</div></td></tr>'}</tbody>
      </table></div>
    </div>`;
  }
  const sgnNum = (x) => x > 0.001 ? 1 : x < -0.001 ? -1 : 0;

  /* ================= VIEW: ОТРАСЛИ И ПРИЧИНЫ ================= */
  const SEC_COLORS = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#10b981', '#f97316', '#ec4899', '#06b6d4', '#84cc16', '#64748b'];
  function vSectors() {
    const scope = currentScope();
    const K = getKpi() || {};
    const sec = ENG.bySector(scope).filter(s => s.count > 0);
    const reg = ENG.byRegion(scope);
    const eadBars = sec.slice(0, 10).map((s, i) => ({ label: s.label, value: s.ead, display: fmtMoney(s.ead), color: SEC_COLORS[i % SEC_COLORS.length] }));
    const nplDonut = sec.filter(s => s.nplCount > 0).slice(0, 8).map((s, i) => ({ label: s.label, value: s.nplCount, color: SEC_COLORS[i % SEC_COLORS.length] }));
    const ratioBars = sec.slice().sort((a, b) => b.ratio - a.ratio).slice(0, 10).map(s => ({ label: s.label, value: s.ratio, display: pct(s.ratio, 1), color: ratioColor(s.ratio) }));
    const regBars = reg.slice(0, 10).map(r => ({ label: r.region.replace(' обл.', '').replace('г. ', ''), value: r.ratio, display: pct(r.ratio, 1), color: ratioColor(r.ratio) }));
    const hhi = K['concentration.hhi'] || 0;
    const hhiLabel = hhi > 2500 ? 'высокая концентрация' : hhi > 1500 ? 'умеренная концентрация' : 'низкая концентрация';
    const hhiColor = hhi > 2500 ? 'var(--red)' : hhi > 1500 ? 'var(--amber)' : 'var(--green)';
    return `
    <div class="page-head">
      <div><h1>Отраслевой и причинный анализ</h1>
      <p>Анализ причин возникновения проблемной задолженности в разрезе отраслей экономики и регионов (НИЗОМ, раздел II)</p></div>
    </div>
    <div class="grid g-3 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--primary-soft);color:var(--primary)">${icon('pie', 19)}</div><span class="k-label">Индекс концентрации (HHI)</span></div>
        <div class="k-val" style="color:${hhiColor}"><span class="k-num" data-live="concentration.hhi" data-fmt="hhi">${hhi}</span></div>
        <div class="k-foot">${hhiLabel} портфеля по отраслям</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--red-soft);color:var(--red)">${icon('radar', 19)}</div><span class="k-label">Средний коэффициент NPL</span></div>
        <div class="k-val"><span class="k-num" data-live="npl.ratioValue" data-fmt="pct">${fmtVal(K['npl.ratioValue'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('npl.ratioValue', true)} по портфелю</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('alert', 19)}</div><span class="k-label">Наиболее проблемная отрасль</span></div>
        <div class="k-val" style="font-size:17px;line-height:1.3">${esc(ratioBars[0] ? ratioBars[0].label : '—')}</div>
        <div class="k-foot">NPL ${ratioBars[0] ? pct(ratioBars[0].value, 1) : '—'}</div></div>
    </div>
    <div class="grid g-23 mt anim">
      <div class="card"><h3>Задолженность по отраслям</h3><div class="sub">Кредитный портфель (EAD), сум</div>${hbars(eadBars, '#6366f1')}</div>
      <div class="card"><h3>NPL по отраслям</h3><div class="sub">Число проблемных кредитов</div>${nplDonut.length ? donut(nplDonut) : '<div class="empty">Нет данных</div>'}</div>
    </div>
    <div class="grid g-2 mt anim">
      <div class="card"><h3>Коэффициент NPL по отраслям</h3><div class="sub">Доля проблемных кредитов в отрасли</div>${hbars(ratioBars, 'var(--red)')}</div>
      <div class="card"><h3>Коэффициент NPL по регионам</h3><div class="sub">Доля проблемных кредитов в регионе</div>${hbars(regBars, 'var(--red)')}</div>
    </div>
    <div class="card mt anim">
      <h3>Причины проблемной задолженности по отраслям</h3><div class="sub">Корневые причины и распределение риска — основа управленческой аналитики ЦБ</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Отрасль</th><th>Типичная причина</th><th class="num">EAD</th><th class="num">Stage 2</th><th class="num">NPL (Stage 3)</th><th style="min-width:140px">Коэффициент NPL</th></tr></thead>
        <tbody>${sec.map(s => `<tr>
          <td class="b">${esc(s.label)}</td>
          <td class="mut">${esc(s.driver)}</td>
          <td class="num b">${fmtMoney(s.ead)}</td>
          <td class="num">${s.s2}</td>
          <td class="num">${s.s3}</td>
          <td><div class="compl"><div class="bar" style="flex:1"><i style="width:${Math.min(100, s.ratio * 300).toFixed(0)}%;background:${ratioColor(s.ratio)}"></i></div><b>${pct(s.ratio, 1)}</b></div></td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  }

  /* ================= VIEW: РЕСТРУКТУРИЗАЦИЯ ================= */
  function vRestructuring() {
    const scope = currentScope();
    const K = getKpi() || {};
    const R = ENG.restructurings(scope);
    const succHist = ENG.kpiHistory('restruct.successRate').map(v => +(v * 100).toFixed(1));
    const typeBars = R.byType.filter(t => t.count > 0).map((t, i) => ({ label: t.label, value: t.count, display: t.count, color: SEC_COLORS[i % SEC_COLORS.length] }));
    const outcomes = [
      { label: 'Активные', value: R.active, color: '#3b82f6' },
      { label: 'Успешные', value: R.cured, color: '#22c55e' },
      { label: 'Повторный дефолт', value: R.redefaulted, color: '#ef4444' }
    ].filter(x => x.value > 0);
    const prudViol = R.rows.filter(x => x.rst.status === 'active' && !x.rst.prudentialOk).length;
    return `
    <div class="page-head">
      <div><h1>Мониторинг реструктуризации</h1>
      <p>Контроль реструктуризации проблемной задолженности на соответствие пруденциальным требованиям и кредитной политике (НИЗОМ)</p></div>
    </div>
    <div class="grid g-4 anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('refresh', 19)}</div><span class="k-label">Активных реструктуризаций</span></div>
        <div class="k-val"><span class="k-num" data-live="restruct.activeCount" data-fmt="int">${K['restruct.activeCount'] || 0}</span></div>
        <div class="k-foot">на мониторинге Службы</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--green-soft);color:var(--green)">${icon('check', 19)}</div><span class="k-label">Успешность (cure rate)</span></div>
        <div class="k-val"><span class="k-num" data-live="restruct.successRate" data-fmt="pct">${fmtVal(K['restruct.successRate'], 'pct')}</span></div>
        <div class="k-foot">${deltaBadge('restruct.successRate', false)} <span class="k-spark" data-spark="restruct.successRate" data-sparkcolor="var(--green)"></span></div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--red-soft);color:var(--red)">${icon('alert', 19)}</div><span class="k-label">Повторный дефолт</span></div>
        <div class="k-val"><span class="k-num" data-live="restruct.redefaultRate" data-fmt="pct">${fmtVal(K['restruct.redefaultRate'], 'pct')}</span></div>
        <div class="k-foot">доля сорвавшихся реструктуризаций</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--amber-soft);color:var(--amber)">${icon('moderation', 19)}</div><span class="k-label">Пруденциальные отклонения</span></div>
        <div class="k-val" style="${prudViol ? 'color:var(--amber)' : ''}">${prudViol}</div>
        <div class="k-foot">активных реструктуризаций под вопросом</div></div>
    </div>
    <div class="grid g-23 mt anim">
      <div class="card"><h3>Реструктуризации по типам</h3><div class="sub">Инструменты урегулирования задолженности</div>${typeBars.length ? hbars(typeBars, '#6366f1') : '<div class="empty">Нет реструктуризаций</div>'}</div>
      <div class="card"><h3>Исходы</h3><div class="sub">Текущее состояние реструктуризаций</div>${outcomes.length ? donut(outcomes) : '<div class="empty">Нет данных</div>'}</div>
    </div>
    <div class="card mt anim">
      <h3>Динамика успешности реструктуризаций</h3><div class="sub">Доля успешно восстановленных, % — история движка</div>
      ${lineChart([succHist.length > 1 ? succHist : [0, 0]], (succHist.length > 1 ? succHist : [0, 0]).map(() => ''), ['#16a34a'], 190)}
    </div>
    <div class="card mt anim">
      <h3>Реестр реструктуризаций</h3><div class="sub">Нажмите на строку — полный путь кредита</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Кредит</th><th>Заёмщик</th><th>Тип</th><th class="num">Долг до / после</th><th>Пруденциально</th><th>Статус</th></tr></thead>
        <tbody>${R.rows.slice(0, 40).map(({ rst, l }) => `<tr class="${l ? 'row-link' : ''}" ${l ? `data-loan="${l.id}"` : ''}>
          <td class="b" style="white-space:nowrap">${esc(rst.loanId)}</td>
          <td>${esc(l ? l.borrower : '—')}</td>
          <td>${esc(ENG.RST_TYPE_LABEL[rst.type] || rst.type)}</td>
          <td class="num">${fmtMoney(rst.amountBefore)}${rst.amountAfter !== rst.amountBefore ? ' → ' + fmtMoney(rst.amountAfter) : ''}</td>
          <td>${rst.prudentialOk ? '<span class="pill" style="background:var(--green-soft);color:var(--green)"><i class="pd"></i>Соответствует</span>' : '<span class="pill" style="background:var(--amber-soft);color:var(--amber)"><i class="pd"></i>Под вопросом</span>'}</td>
          <td>${rst.status === 'active' ? orgPill('bank', 'Активна') : rst.status === 'cured' ? orgPill('done', 'Успешна') : '<span class="pill" style="background:var(--red-soft);color:var(--red)"><i class="pd"></i>Повторный дефолт</span>'}</td>
        </tr>`).join('') || '<tr><td colspan="6"><div class="empty">Реструктуризации ещё не открывались</div></td></tr>'}</tbody>
      </table></div>
    </div>`;
  }

  /* ================= VIEW: СЛУЖБА ЦБ ================= */
  const NIZOM_TASKS = [
    'Системный анализ портфеля проблемных кредитов (NPL, 90+ дней) банков',
    'Раннее выявление потенциально проблемных кредитов и мониторинг уровня риска',
    'Анализ причин возникновения проблемной задолженности по отраслям и регионам',
    'Формирование реестра проблемных кредитов и принятого имущества',
    'Мониторинг реструктуризации на соответствие пруденциальным требованиям',
    'Мониторинг банков с государственным участием'
  ];
  const NIZOM_RIGHTS = [
    'Запрашивать сведения и документы у банков, судов и государственных органов',
    'Использовать интегрированную базу «единого окна» и системы госорганов',
    'Давать банкам обязательные для исполнения указания в пределах полномочий',
    'Вносить предложения по совершенствованию законодательства'
  ];
  const NIZOM_DUTIES = [
    'Непрерывный мониторинг портфелей проблемных кредитов банков',
    'Обеспечение достоверности, полноты и своевременности сведений',
    'Информирование руководства, Правления и Комитета банковского надзора ЦБ',
    'Подготовка статистической отчётности (в т.ч. для международных организаций)'
  ];
  function vCbService() {
    const K = getKpi() || {};
    const S = ENG.service();
    const SO = ENG.stateOwned();
    const card = (label, key, fmt, ic, color, down) => `
      <div class="card kpi">
        <div class="k-top"><div class="k-ic" style="background:var(--${color}-soft);color:var(--${color})">${icon(ic, 19)}</div><span class="k-label">${label}</span></div>
        <div class="k-val"><span class="k-num" data-live="${key}" data-fmt="${fmt}">${fmtVal(K[key], fmt)}</span></div>
        <div class="k-foot">${deltaBadge(key, !!down)}</div>
      </div>`;
    const orgNode = (title, sub, cnt, color) => `
      <div class="org-node" style="border-left-color:var(--${color})">
        <div class="lh-ic" style="background:var(--${color}-soft);color:var(--${color})">${icon('building', 16)}</div>
        <div><b>${esc(title)}</b><small>${esc(sub)}</small></div>
        ${cnt != null ? `<span class="pill" style="background:var(--${color}-soft);color:var(--${color})">${cnt}</span>` : ''}
      </div>`;
    window.__reportData = {
      head: ['Показатель', 'Значение'],
      rows: [
        ['Коэффициент NPL, %', (K['npl.ratioValue'] * 100).toFixed(2)],
        ['Покрытие резервами (ECL), %', (K['coverage.ratio'] * 100).toFixed(1)],
        ['Доля Stage 2, %', (K['stage2.share'] * 100).toFixed(1)],
        ['Возврат средств, %', (K['recovery.rate'] * 100).toFixed(1)],
        ['Соблюдение SLA, %', (K['sla.compliance'] * 100).toFixed(1)],
        ['HHI концентрация', K['concentration.hhi']],
        ['Успешность реструктуризаций, %', (K['restruct.successRate'] * 100).toFixed(1)],
        ['ECL всего, сум', Math.round(K['ecl.total'] || 0)]
      ], name: 'cb-service-kpi'
    };
    return `
    <div class="page-head">
      <div><h1>Служба мониторинга проблемных активов · ЦБ</h1>
      <p>Управленческая аналитика, KPI и организационная структура Службы согласно НИЗОМ Центрального банка</p></div>
      <div class="ph-right"><button class="btn primary" id="csvReport">${icon('download', 16)} Выгрузить KPI</button></div>
    </div>
    <div class="grid g-3 anim">
      ${card('Коэффициент NPL', 'npl.ratioValue', 'pct', 'radar', 'red', true)}
      ${card('Покрытие резервами', 'coverage.ratio', 'pct', 'check', 'green', false)}
      ${card('Cure rate (восстановление)', 'cure.rate', 'pct', 'refresh', 'teal', false)}
      ${card('Соблюдение сроков (SLA)', 'sla.compliance', 'pct', 'clock', 'blue', false)}
      ${card('Возврат средств', 'recovery.rate', 'pct', 'money', 'green', false)}
      ${card('Ср. срок разрешения', 'resolve.avgDays', 'days', 'clock', 'amber', true)}
    </div>
    <div class="grid g-3 mt anim">
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--violet-soft);color:var(--violet)">${icon('building', 19)}</div><span class="k-label">Заёмщики с госучастием</span></div>
        <div class="k-val">${nf.format(SO.count)}</div><div class="k-foot">на мониторинге (НИЗОМ, задача 7)</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:var(--blue-soft);color:var(--blue)">${icon('money', 19)}</div><span class="k-label">Доля госучастия в портфеле</span></div>
        <div class="k-val">${pct(SO.share, 1)}</div><div class="k-foot">${fmtSum(SO.ead)}</div></div>
      <div class="card kpi"><div class="k-top"><div class="k-ic" style="background:${SO.nplRatio > 0.1 ? 'var(--red-soft);color:var(--red)' : 'var(--green-soft);color:var(--green)'}">${icon('radar', 19)}</div><span class="k-label">NPL по госучастию</span></div>
        <div class="k-val" style="${SO.nplRatio > 0.1 ? 'color:var(--red)' : ''}">${pct(SO.nplRatio, 1)}</div><div class="k-foot">${SO.nplCount} проблемных кредитов</div></div>
    </div>
    <div class="grid g-32 mt anim">
      <div class="card">
        <h3>Организационная структура Службы</h3><div class="sub">НИЗОМ, раздел V</div>
        <div class="org-tree">
          ${orgNode('Руководитель Службы', 'Назначается решением Правления ЦБ', null, 'primary')}
          <div class="org-children">
            ${orgNode('Управление по работе с проблемными кредитами', 'Анализ и мониторинг NPL (90+ дней), реструктуризация, реестр имущества', S.kpi['portfolio.activeCount'], 'red')}
            ${orgNode('Отдел по работе с потенциально проблемными кредитами', 'Раннее выявление, watch-list, мониторинг финансового состояния заёмщиков', S.watch, 'amber')}
            ${orgNode('Региональные / территориальные подразделения', 'Мониторинг проблемных активов в регионах', S.regions, 'blue')}
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Живая лента надзора</h3><div class="sub">События движка в реальном времени</div>
        <div id="liveFeed" class="feed">${feedListHtml(18)}</div>
      </div>
    </div>
    <div class="asis-grid asis-3 anim" style="margin-top:16px">
      <div class="asis-col good"><h3>${icon('check', 17)} Задачи и функции</h3><ul>${NIZOM_TASKS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="asis-col" style="background:var(--blue-soft);border:1px solid color-mix(in srgb,var(--blue) 18%,transparent)"><h3 style="color:var(--blue)">${icon('moderation', 17)} Права</h3><ul>${NIZOM_RIGHTS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="asis-col" style="background:var(--violet-soft);border:1px solid color-mix(in srgb,var(--violet) 18%,transparent)"><h3 style="color:var(--violet)">${icon('reports', 17)} Обязанности</h3><ul>${NIZOM_DUTIES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>`;
  }

  /* ================= CSV ================= */
  function exportCSV(head, rows, name) {
    const csv = '﻿' + [head, ...rows].map(r => r.map(c => `"${String(c == null ? '' : c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Отчёт выгружен: ' + name + '.csv');
  }

  /* ================= СТАРТ ================= */
  applyTheme();
  if (window.ENGINE) { ENGINE.init(); initLive(); }
  if (loadSession()) renderApp(); else renderLogin();
})();
