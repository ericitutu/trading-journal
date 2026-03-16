// ============================================================
// TRADING JOURNAL PRO — MAIN APP
// ============================================================

let currentView = 'dashboard';
let editingTradeId = null;
let anaTab = 'overview';
let filterMarket = 'All';
let filterOutcome = 'All';
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

let tradeForm = defaultTradeForm();
let journalForm = defaultJournalForm();
let researchForm = { area: '', date: '', title: '', content: '' };
let btForm = defaultBtForm();

function defaultTradeForm() {
  return {
    platform: 'TradingView', date: '', time: '', asset: 'XAUUSD',
    market: 'Equities', type: 'Intraday', side: 'Long',
    orderType: 'BUY LMT', contractType: 'FUTURES',
    session: 'London', killzone: 'London Open',
    strategy: 'FULL SIT A1', timeframe: '5m', condition: 'Trending',
    weeklyProfile: 'Classic Buy-Week', dailyProfile: 'Classic Buy-Day',
    bias: 'Bullish', orderFlow: 'Bullish', news: 'No News',
    entry: '', sl: '', tp: '', qty: '1', commission: '0',
    entryBalance: '', netPnl: '', rr: '',
    outcome: 'WIN', psychology: 'Neutral 😐',
    mistakes: [], account: 'FTMO', quarter: 'Q1',
    notes: '', analysisBefore: '', analysisAfter: '',
    screenshots: []
  };
}

function defaultJournalForm() {
  return {
    date: '', mood: 'Neutral 😐', followed: 'No',
    overtrade: 'No', revenge: 'No', riskOk: 'No',
    mistakes: '', lessons: '', focus: '', worked: '', note: ''
  };
}

function defaultBtForm() {
  return {
    date: '', platform: 'TradingView', asset: 'NQ',
    contractType: 'FUTURES', side: 'Long', orderType: 'BUY LMT',
    session: 'London', strategy: 'FULL SIT A1',
    entryBalance: '', netPnl: '', riskPct: '', note: ''
  };
}

// ── NAVIGATION ──
function navigate(view) {
  currentView = view;
  if (view !== 'add') {
    editingTradeId = null;
    tradeForm = defaultTradeForm();
  }
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  renderPage();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function renderPage() {
  const container = document.getElementById('page-content');
  container.className = 'fade-up';
  container.innerHTML = '';
  void container.offsetWidth;
  container.className = 'fade-up';

  const stats = computeStats(STATE.trades);
  updateSidebarPnl(stats);

  switch (currentView) {
    case 'dashboard':   container.innerHTML = renderDashboard(stats); break;
    case 'trades':      container.innerHTML = renderTrades(); break;
    case 'add':         container.innerHTML = renderAddTrade(); break;
    case 'analytics':   container.innerHTML = renderAnalytics(); break;
    case 'calendar':    container.innerHTML = renderCalendar(); break;
    case 'strategy':    container.innerHTML = renderStrategy(); break;
    case 'propfirm':    container.innerHTML = renderPropFirm(); break;
    case 'backtesting': container.innerHTML = renderBacktesting(); break;
    case 'journaling':  container.innerHTML = renderJournaling(); break;
    case 'research':    container.innerHTML = renderResearch(); break;
    case 'screenshots': container.innerHTML = renderScreenshots(); break;
    case 'tools':       container.innerHTML = renderTools(); break;
  }
}

function updateSidebarPnl(stats) {
  const pnl = fmtMoney(stats.totalPnl);
  document.getElementById('sidePnl').textContent = 'PnL: ' + pnl;
  document.getElementById('sidePnl').style.color = colorPnl(stats.totalPnl);
  document.getElementById('sideWr').textContent = 'WR: ' + stats.winRate + '%';
  document.getElementById('mobilePnl').textContent = pnl;
  document.getElementById('mobilePnl').style.color = colorPnl(stats.totalPnl);
}

// ── COMPONENTS ──
function barChart(items, maxVal, colorFn) {
  return items.map(item => `
    <div class="bar-row">
      <div class="bar-labels">
        <span class="bar-name">${item.label}</span>
        <span class="bar-val" style="color:${colorFn(item)}">${item.display}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${maxVal > 0 ? (Math.abs(item.value) / maxVal * 100) : 0}%;background:${colorFn(item)}"></div>
      </div>
    </div>`).join('');
}

function makeTag(text, cls) {
  return `<span class="tag ${cls}">${text}</span>`;
}

function progBar(val, max, color = 'var(--gold)') {
  const pct = max > 0 ? Math.min((val / max) * 100, 100) : 0;
  return `<div class="prog-wrap"><div class="prog-fill" style="width:${pct}%;background:${color}"></div></div>`;
}

// ── EQUITY CHART ──
function equityChart(trades) {
  const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 2) return `<div class="empty-state" style="padding:30px"><div class="empty-state-icon">📉</div><div>Ajoute des trades pour voir ta courbe</div></div>`;

  let cum = 0;
  const points = sorted.map(t => { cum += fmt(t.netPnl); return cum; });
  const mn = Math.min(...points, 0), mx = Math.max(...points, 1);
  const range = mx - mn || 1;
  const W = 680, H = 160;
  const xs = points.map((_, i) => 20 + (i / (points.length - 1)) * (W - 40));
  const ys = points.map(v => H - 10 - ((v - mn) / range) * (H - 30));
  const polyline = xs.map((x, i) => `${x},${ys[i]}`).join(' ');
  const fill = `M${xs[0]},${ys[0]} ${xs.map((x, i) => `L${x},${ys[i]}`).join(' ')} L${xs[xs.length - 1]},${H} L${xs[0]},${H} Z`;
  const circles = xs.map((x, i) => `<circle cx="${x}" cy="${ys[i]}" r="4.5" fill="${points[i] >= 0 ? '#22c55e' : '#ef4444'}" stroke="#0a0a0f" stroke-width="2"/>`).join('');

  return `<div class="chart-wrap">
    <svg width="100%" viewBox="0 0 ${W} ${H + 10}" style="display:block">
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f0b429" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#f0b429" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      <line x1="20" y1="${H}" x2="${W - 20}" y2="${H}" stroke="#1e1e30" stroke-width="0.5"/>
      <path d="${fill}" fill="url(#chartGrad)"/>
      <polyline points="${polyline}" fill="none" stroke="#f0b429" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${circles}
    </svg>
  </div>`;
}

// ══════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════
function renderDashboard(s) {
  const kpis = [
    { icon: '🔢', label: 'Total Trades', value: s.total, color: 'var(--purple)' },
    { icon: '🎯', label: 'Win Rate', value: s.winRate + '%', color: 'var(--green)' },
    { icon: '⚡', label: 'Profit Factor', value: s.profitFactor, color: 'var(--gold)' },
    { icon: '🟢', label: 'Avg Win', value: '+' + s.avgWin + '$', color: 'var(--green)' },
    { icon: '🔴', label: 'Avg Loss', value: s.avgLoss + '$', color: 'var(--red)' },
    { icon: '💰', label: 'Funded PnL', value: fmtMoney(STATE.funded.reduce((a, f) => a + fmt(f.netPnl), 0)), color: 'var(--gold)' },
    { icon: '🏦', label: 'Total Payouts', value: '+' + STATE.funded.reduce((a, f) => a + fmt(f.allPayout), 0) + '$', color: 'var(--blue)' },
  ];

  const kpiHtml = kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-icon">${k.icon}</div>
      <div class="kpi-value" style="color:${k.color}">${k.value}</div>
      <div class="kpi-label">${k.label.toUpperCase()}</div>
    </div>`).join('');

  // Strategy bars
  const byStrat = STRATEGIES.map(s => {
    const t = STATE.trades.filter(x => x.strategy === s);
    const pnl = t.reduce((a, x) => a + fmt(x.netPnl), 0);
    return { label: s, value: pnl, display: fmtMoney(pnl), count: t.length };
  }).filter(x => x.count > 0);
  const maxStrat = Math.max(...byStrat.map(x => Math.abs(x.value)), 1);
  const stratBars = byStrat.length > 0
    ? barChart(byStrat, maxStrat, x => x.value >= 0 ? 'var(--green)' : 'var(--red)')
    : '<div class="text-muted fs-12">Aucune donnée — ajoute des trades</div>';

  // KZ bars
  const byKZ = KILLZONES.map(k => {
    const t = STATE.trades.filter(x => x.killzone === k);
    const wr = t.length > 0 ? ((t.filter(x => x.outcome === 'WIN').length / t.length) * 100).toFixed(0) : 0;
    return { label: k, value: t.length, display: `${wr}% WR (${t.length})`, count: t.length };
  }).filter(x => x.count > 0);
  const maxKZ = Math.max(...byKZ.map(x => x.value), 1);
  const kzBars = byKZ.length > 0
    ? barChart(byKZ, maxKZ, () => 'var(--gold)')
    : '<div class="text-muted fs-12">Aucune donnée</div>';

  // Mistake bars
  const byMistake = MISTAKES.map(m => {
    const count = STATE.trades.filter(t => Array.isArray(t.mistakes) && t.mistakes.includes(m)).length;
    return { label: m, value: count, display: count + 'x', count };
  }).filter(x => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
  const maxM = Math.max(...byMistake.map(x => x.value), 1);
  const mistakeBars = byMistake.length > 0
    ? barChart(byMistake, maxM, () => 'var(--red)')
    : '<div class="text-muted fs-12">Aucune erreur enregistrée 🎉</div>';

  // Funded cards
  const fundedCards = STATE.funded.map(f => `
    <div style="background:var(--surface);border-radius:8px;padding:12px;margin-bottom:10px;border-left:3px solid var(--gold)">
      <div class="flex-between mb-12">
        <span class="fw-600 fs-13">${f.firm}</span>
        <span class="mono fs-12" style="color:${colorPnl(f.netPnl)}">${fmtMoney(f.netPnl)}</span>
      </div>
      <div class="fs-10 text-muted">${(f.sizeAccount || 0).toLocaleString()}$ · ${f.profitSplit}% split</div>
      ${progBar(fmt(f.netPnl), fmt(f.monthlyTarget) || 250, 'var(--green)')}
    </div>`).join('');

  return `
    <div class="page-header">
      <div>
        <div class="page-title">Dashboard</div>
        <div class="page-sub">Vue d'ensemble de tes performances</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="navigate('add')">＋ Nouveau Trade</button>
    </div>

    <div class="kpi-grid">${kpiHtml}</div>

    <div class="grid-2 mb-20">
      <div class="card">
        <div class="flex-between mb-12">
          <div class="card-title" style="margin-bottom:0">EQUITY CURVE</div>
          <span class="mono fs-13 fw-500" style="color:${colorPnl(s.totalPnl)}">${fmtMoney(s.totalPnl)}</span>
        </div>
        ${equityChart(STATE.trades)}
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="card">
          <div class="card-title">RÉSULTATS</div>
          <div class="outcome-boxes">
            <div class="outcome-box" style="background:#0a2018;border:1px solid #22c55e33">
              <div class="outcome-num text-green">${s.wins.length}</div>
              <div class="outcome-lbl">WIN</div>
            </div>
            <div class="outcome-box" style="background:#200a0a;border:1px solid #ef444433">
              <div class="outcome-num text-red">${s.losses.length}</div>
              <div class="outcome-lbl">LOSS</div>
            </div>
            <div class="outcome-box" style="background:#1f1800;border:1px solid #f0b42933">
              <div class="outcome-num text-gold">${s.bes.length}</div>
              <div class="outcome-lbl">BE</div>
            </div>
          </div>
          ${progBar(parseFloat(s.winRate), 100, 'var(--green)')}
          <div class="flex-between mt-8 fs-10 text-muted">
            <span>WIN RATE</span>
            <span class="mono text-green">${s.winRate}%</span>
          </div>
        </div>
        <div class="card">
          <div class="card-title">PROPFIRM FINANCÉS</div>
          ${fundedCards || '<div class="text-muted fs-12">Aucun compte financé</div>'}
        </div>
      </div>
    </div>

    <div class="grid-3">
      <div class="card"><div class="card-title">PnL PAR STRATÉGIE</div>${stratBars}</div>
      <div class="card"><div class="card-title">KILL ZONES</div>${kzBars}</div>
      <div class="card"><div class="card-title">TOP ERREURS</div>${mistakeBars}</div>
    </div>`;
}

// ══════════════════════════════════════════════
// TRADES LIST
// ══════════════════════════════════════════════
function renderTrades() {
  const filtered = STATE.trades
    .filter(t => (filterMarket === 'All' || t.market === filterMarket) && (filterOutcome === 'All' || t.outcome === filterOutcome))
    .sort((a, b) => b.date.localeCompare(a.date));

  const rows = filtered.length > 0 ? filtered.map(t => `
    <div class="table-row trades-cols" onclick="openTradeDetail(${t.id})">
      <div class="mono fs-10 text-muted">${t.date}<br>${t.time || ''}</div>
      <div class="fw-600">${t.asset}</div>
      <div>${makeTag(t.side?.toUpperCase(), t.side === 'Long' ? 'tag-long' : 'tag-short')}</div>
      <div>${makeTag(t.outcome, t.outcome === 'WIN' ? 'tag-win' : t.outcome === 'LOSS' ? 'tag-loss' : 'tag-be')}</div>
      <div class="fs-10 text-muted">${t.session || ''}</div>
      <div class="fs-10" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.strategy}</div>
      <div class="mono fs-11 text-gold">${t.rr || '—'}</div>
      <div class="mono fw-600" style="color:${colorPnl(t.netPnl)}">${fmtMoney(t.netPnl)}</div>
      <div class="fs-10 text-muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.psychology || ''}</div>
      <div class="fs-10 text-muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.notes || ''}</div>
      <div onclick="event.stopPropagation()" style="display:flex;gap:5px">
        <button class="btn btn-ghost btn-sm" onclick="editTrade(${t.id})">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteTrade(${t.id})">🗑</button>
      </div>
    </div>`).join('')
    : `<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">Aucun trade trouvé</div><button class="btn btn-primary btn-sm" onclick="navigate('add')">Ajouter un trade</button></div>`;

  const marketOpts = ['All', ...MARKETS].map(m => `<option value="${m}" ${filterMarket === m ? 'selected' : ''}>${m === 'All' ? 'Tous marchés' : m}</option>`).join('');
  const outcomeOpts = ['All', ...OUTCOMES].map(o => `<option value="${o}" ${filterOutcome === o ? 'selected' : ''}>${o === 'All' ? 'Tous résultats' : o}</option>`).join('');

  return `
    <div class="page-header">
      <div>
        <div class="page-title">Historique des Trades</div>
        <div class="page-sub">${STATE.trades.length} trades enregistrés</div>
      </div>
      <div class="flex-gap">
        <select onchange="filterMarket=this.value;renderPage()" style="width:140px">${marketOpts}</select>
        <select onchange="filterOutcome=this.value;renderPage()" style="width:130px">${outcomeOpts}</select>
        <button class="btn btn-primary btn-sm" onclick="navigate('add')">＋ Nouveau</button>
      </div>
    </div>
    <div class="table-wrap">
      <div class="table-head trades-cols">
        <span>DATE</span><span>ASSET</span><span>SIDE</span><span>RÉSULT.</span>
        <span>SESSION</span><span>STRATÉGIE</span><span>R:R</span><span>PnL</span>
        <span>PSYCHO</span><span>NOTES</span><span>ACTIONS</span>
      </div>
      ${rows}
    </div>`;
}

// ══════════════════════════════════════════════
// ADD / EDIT TRADE
// ══════════════════════════════════════════════
function renderAddTrade() {
  const f = tradeForm;

  function selField(label, key, opts) {
    return `<div class="field"><label>${label}</label><select onchange="tradeForm['${key}']=this.value;refreshAddForm()">${opts.map(o => `<option ${f[key] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
  }

  function inpField(label, key, placeholder = '', type = 'text') {
    return `<div class="field"><label>${label}</label><input type="${type}" value="${f[key] || ''}" placeholder="${placeholder}" oninput="tradeForm['${key}']=this.value"></div>`;
  }

  const mistakeChips = MISTAKES.map(m => `<span class="chip ${Array.isArray(f.mistakes) && f.mistakes.includes(m) ? 'active-red' : ''}" onclick="toggleMistake('${m}')">${m}</span>`).join('');
  const psychoChips = PSYCHOLOGY.map(p => `<span class="chip ${f.psychology === p ? 'active' : ''}" onclick="tradeForm.psychology='${p}';refreshAddForm()">${p}</span>`).join('');
  const outBtns = OUTCOMES.map(o => `<button class="outcome-btn ${f.outcome === o ? (o === 'WIN' ? 'sel-win' : o === 'LOSS' ? 'sel-loss' : 'sel-be') : ''}" onclick="tradeForm.outcome='${o}';refreshAddForm()">${o}</button>`).join('');

  return `
    <div class="page-header">
      <div>
        <div class="page-title">${editingTradeId ? 'Modifier le Trade' : 'Nouveau Trade'}</div>
        <div class="page-sub">Remplis tous les détails de ton trade</div>
      </div>
    </div>
    <div class="grid-form" id="add-trade-form">
      <!-- COL 1: Général -->
      <div class="form-section">
        <div class="form-section-title">GÉNÉRAL</div>
        <div class="grid-2-col">
          ${inpField('DATE', 'date', '', 'date')}
          ${inpField('HEURE', 'time', '', 'time')}
          ${selField('PLATEFORME', 'platform', PLATFORMS)}
          ${selField('ASSET / TICKER', 'asset', TICKERS)}
          ${selField('MARCHÉ', 'market', MARKETS)}
          ${selField('TYPE DE TRADE', 'type', TRADE_TYPES)}
          ${selField('SIDE', 'side', SIDES)}
          ${selField('TYPE D\'ORDRE', 'orderType', ORDER_TYPES)}
          ${selField('CONTRAT', 'contractType', CONTRACT_TYPES)}
          ${selField('COMPTE', 'account', ACCOUNTS)}
          ${selField('SESSION', 'session', KILLZONES)}
          ${selField('KILL ZONE', 'killzone', KILLZONES)}
          ${selField('TIMEFRAME', 'timeframe', TIMEFRAMES)}
          ${selField('QUARTER (ICT)', 'quarter', ['Q1','Q2','Q3','Q4'])}
        </div>
      </div>

      <!-- COL 2: Analyse -->
      <div class="form-section">
        <div class="form-section-title">ANALYSE & CONTEXTE</div>
        <div class="grid-2-col">
          <div class="field" style="grid-column:1/-1">${selField('STRATÉGIE', 'strategy', STRATEGIES).replace('<div class="field">','').replace('</div>','')}</div>
          ${selField('CONDITION', 'condition', CONDITIONS)}
          ${selField('BIAS DU JOUR', 'bias', BIAS_OPTIONS)}
          ${selField('ORDER FLOW', 'orderFlow', ORDER_FLOW)}
          ${selField('NEWS IMPACT', 'news', NEWS_IMPACT)}
          ${selField('WEEKLY PROFILE', 'weeklyProfile', WEEKLY_PROFILES)}
          ${selField('DAILY PROFILE', 'dailyProfile', DAILY_PROFILES)}
          ${inpField('CONFIRMATIONS (1-3)', 'confirm', '1', 'number')}
        </div>
        <div class="separator"></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <div class="field"><label>ANALYSE AVANT LE TRADE</label><textarea oninput="tradeForm.analysisBefore=this.value" placeholder="Setup, confluences, POI visé...">${f.analysisBefore || ''}</textarea></div>
          <div class="field"><label>ANALYSE APRÈS LE TRADE</label><textarea oninput="tradeForm.analysisAfter=this.value" placeholder="Ce qui s'est passé, leçons...">${f.analysisAfter || ''}</textarea></div>
        </div>
      </div>

      <!-- COL 3: Prix & Psycho -->
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="form-section">
          <div class="form-section-title">PRIX & RISQUE</div>
          <div class="grid-2-col">
            ${inpField('ENTRY PRICE', 'entry', '0.00')}
            ${inpField('STOP LOSS', 'sl', '0.00')}
            ${inpField('TAKE PROFIT', 'tp', '0.00')}
            ${inpField('QUANTITÉ / LOTS', 'qty', '1')}
            ${inpField('BALANCE ENTRÉE ($)', 'entryBalance', '10000')}
            ${inpField('COMMISSION ($)', 'commission', '0')}
            ${inpField('NET PnL ($)', 'netPnl', '0')}
            ${inpField('R:R RÉALISÉ', 'rr', '2.0')}
          </div>
        </div>

        <div class="form-section">
          <div class="form-section-title">PSYCHOLOGIE & RÉSULTAT</div>
          <div class="mb-12">
            <div class="fs-10 text-muted mb-12" style="letter-spacing:0.8px">RÉSULTAT</div>
            <div class="outcome-btns">${outBtns}</div>
          </div>
          <div class="mb-12">
            <div class="fs-10 text-muted mb-12" style="letter-spacing:0.8px">ÉTAT ÉMOTIONNEL</div>
            <div class="chips">${psychoChips}</div>
          </div>
          <div class="mb-12">
            <div class="fs-10 text-muted mb-12" style="letter-spacing:0.8px">ERREURS COMMISES</div>
            <div class="chips">${mistakeChips}</div>
          </div>
          <div class="field mb-12"><label>NOTES</label><textarea oninput="tradeForm.notes=this.value" placeholder="Observations, détails du setup...">${f.notes || ''}</textarea></div>
          <div class="field">
            <label>SCREENSHOT / ANALYSE (image)</label>
            <input type="file" accept="image/*" multiple onchange="handleScreenshotUpload(event)" style="font-size:12px">
            <div id="screenshot-preview" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
              ${(f.screenshots || []).map((s, i) => `<div style="position:relative"><img src="${s.data}" style="width:80px;height:60px;object-fit:cover;border-radius:6px;border:1px solid var(--border)"><button onclick="removeScreenshot(${i})" style="position:absolute;top:-4px;right:-4px;background:var(--red);color:#fff;border:none;border-radius:50%;width:16px;height:16px;font-size:10px;cursor:pointer;display:flex;align-items:center;justify-content:center">×</button></div>`).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button class="btn btn-ghost" onclick="navigate('trades')">Annuler</button>
          <button class="btn btn-primary" onclick="saveTrade()">💾 ${editingTradeId ? 'Mettre à jour' : 'Enregistrer'}</button>
        </div>
      </div>
    </div>`;
}

function refreshAddForm() { renderPage(); }

// ══════════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════════
function renderAnalytics() {
  const tabs = [
    { id: 'overview', label: 'Vue générale' },
    { id: 'markets', label: 'Marchés & Assets' },
    { id: 'killzones', label: 'Kill Zones' },
    { id: 'psychology', label: 'Psychologie' },
    { id: 'mistakes', label: 'Erreurs' },
    { id: 'profiles', label: 'Profils' },
    { id: 'time', label: 'Temps' },
  ];

  const tabBar = tabs.map(t => `<button class="ana-tab ${anaTab === t.id ? 'active' : ''}" onclick="anaTab='${t.id}';renderPage()">${t.label}</button>`).join('');

  let body = '';

  if (anaTab === 'overview') {
    const byType = TRADE_TYPES.map(t => ({ label: t, value: STATE.trades.filter(x => x.type === t).length, wins: STATE.trades.filter(x => x.type === t && x.outcome === 'WIN').length, count: STATE.trades.filter(x => x.type === t).length }));
    const byTF = TIMEFRAMES.map(t => ({ label: t, value: STATE.trades.filter(x => x.timeframe === t).length, wins: STATE.trades.filter(x => x.timeframe === t && x.outcome === 'WIN').length, count: STATE.trades.filter(x => x.timeframe === t).length }));
    const maxT = Math.max(...byType.map(x => x.value), 1);
    const maxTF = Math.max(...byTF.map(x => x.value), 1);

    body = `<div class="grid-2-equal">
      <div class="card"><div class="card-title">PAR TYPE DE TRADE</div>${barChart(byType.filter(x => x.count > 0).map(x => ({ ...x, display: `${x.count > 0 ? ((x.wins / x.count) * 100).toFixed(0) : 0}% WR (${x.count})` })), maxT, () => 'var(--blue)')}</div>
      <div class="card"><div class="card-title">PAR TIMEFRAME</div>${barChart(byTF.filter(x => x.count > 0).map(x => ({ ...x, display: `${x.count > 0 ? ((x.wins / x.count) * 100).toFixed(0) : 0}% WR (${x.count})` })), maxTF, () => 'var(--purple)')}</div>
    </div>`;
  }

  else if (anaTab === 'markets') {
    const byM = MARKETS.map(m => { const t = STATE.trades.filter(x => x.market === m); return { label: m, value: t.reduce((s, x) => s + fmt(x.netPnl), 0), display: fmtMoney(t.reduce((s, x) => s + fmt(x.netPnl), 0)) + ` (${t.length})`, count: t.length }; });
    const byA = [...new Set(STATE.trades.map(t => t.asset))].map(a => { const t = STATE.trades.filter(x => x.asset === a); return { label: a, value: t.reduce((s, x) => s + fmt(x.netPnl), 0), display: fmtMoney(t.reduce((s, x) => s + fmt(x.netPnl), 0)) + ` (${t.length})`, count: t.length }; });
    const maxM = Math.max(...byM.map(x => Math.abs(x.value)), 1);
    const maxA = Math.max(...byA.map(x => Math.abs(x.value)), 1);
    body = `<div class="grid-2-equal">
      <div class="card"><div class="card-title">PAR MARCHÉ</div>${barChart(byM.filter(x => x.count > 0), maxM, x => x.value >= 0 ? 'var(--green)' : 'var(--red)')}</div>
      <div class="card"><div class="card-title">PAR ASSET</div>${barChart(byA.filter(x => x.count > 0), maxA, x => x.value >= 0 ? 'var(--green)' : 'var(--red)')}</div>
    </div>`;
  }

  else if (anaTab === 'killzones') {
    const data = KILLZONES.map(k => {
      const t = STATE.trades.filter(x => x.killzone === k);
      const wins = t.filter(x => x.outcome === 'WIN').length;
      const pnl = t.reduce((s, x) => s + fmt(x.netPnl), 0);
      const wr = t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0;
      return { kz: k, count: t.length, wins, pnl, wr };
    });
    body = `<div class="card"><div class="card-title">KILL ZONES — WIN RATE & PnL</div>${data.map(d => `
      <div style="background:var(--surface);border-radius:10px;padding:14px;margin-bottom:12px">
        <div class="flex-between mb-12">
          <span class="fw-600 fs-13">${d.kz}</span>
          <div style="display:flex;gap:12px">
            <span class="mono fs-11 text-gold">${d.wr}% WR</span>
            <span class="mono fs-11" style="color:${colorPnl(d.pnl)}">${fmtMoney(d.pnl)}</span>
            <span class="text-muted fs-10">${d.count} trades</span>
          </div>
        </div>
        ${progBar(d.count > 0 ? d.wins / d.count * 100 : 0, 100, 'var(--gold)')}
      </div>`).join('')}</div>`;
  }

  else if (anaTab === 'psychology') {
    const byP = PSYCHOLOGY.map(p => { const t = STATE.trades.filter(x => x.psychology === p); const wins = t.filter(x => x.outcome === 'WIN').length; return { label: p, value: t.length, wins, count: t.length, wr: t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0, display: '' }; }).filter(x => x.count > 0);
    const byOF = ORDER_FLOW.map(o => { const t = STATE.trades.filter(x => x.orderFlow === o); const wins = t.filter(x => x.outcome === 'WIN').length; return { label: o, value: t.length, wins, count: t.length, display: `${t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0}% WR (${t.length})` }; });
    body = `<div class="grid-2-equal">
      <div class="card"><div class="card-title">ÉTAT ÉMOTIONNEL</div>${byP.length > 0 ? byP.map(p => `<div style="background:var(--surface);border-radius:8px;padding:12px;margin-bottom:10px"><div class="flex-between mb-12"><span>${p.label}</span><span class="mono text-green fs-11">${p.wr}% WR (${p.count})</span></div>${progBar(p.count > 0 ? p.wins / p.count * 100 : 0, 100, 'var(--purple)')}</div>`).join('') : '<div class="text-muted fs-12">Aucune donnée</div>'}</div>
      <div class="card"><div class="card-title">ORDER FLOW</div>${barChart(byOF.filter(x => x.count > 0), Math.max(...byOF.map(x => x.value), 1), () => 'var(--blue)')}</div>
    </div>`;
  }

  else if (anaTab === 'mistakes') {
    const data = MISTAKES.map(m => ({ name: m, count: STATE.trades.filter(t => Array.isArray(t.mistakes) && t.mistakes.includes(m)).length }));
    const maxM = Math.max(...data.map(x => x.count), 1);
    body = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${data.map(m => `
      <div style="background:var(--card);border:1px solid ${m.count > 0 ? '#ef444433' : 'var(--border)'};border-left:3px solid ${m.count > 0 ? 'var(--red)' : 'var(--border)'};border-radius:10px;padding:16px">
        <div class="flex-between mb-12">
          <span class="fw-600 fs-12">${m.name}</span>
          <span class="mono" style="font-size:22px;font-weight:500;color:${m.count > 0 ? 'var(--red)' : 'var(--dim)'}">${m.count}</span>
        </div>
        ${progBar(m.count, maxM, 'var(--red)')}
      </div>`).join('')}</div>`;
  }

  else if (anaTab === 'profiles') {
    const byWP = WEEKLY_PROFILES.map(p => { const t = STATE.trades.filter(x => x.weeklyProfile === p); const wins = t.filter(x => x.outcome === 'WIN').length; return { label: p, value: t.length, display: `${t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0}% WR (${t.length})`, count: t.length }; });
    const byDP = DAILY_PROFILES.map(p => { const t = STATE.trades.filter(x => x.dailyProfile === p); const wins = t.filter(x => x.outcome === 'WIN').length; return { label: p, value: t.length, display: `${t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0}% WR (${t.length})`, count: t.length }; });
    const byB = BIAS_OPTIONS.map(b => { const t = STATE.trades.filter(x => x.bias === b); const wins = t.filter(x => x.outcome === 'WIN').length; return { label: b, value: t.length, display: `${t.length > 0 ? ((wins / t.length) * 100).toFixed(0) : 0}% WR (${t.length})`, count: t.length }; });
    body = `<div class="grid-3">
      <div class="card"><div class="card-title">WEEKLY PROFILES</div>${barChart(byWP.filter(x => x.count > 0), Math.max(...byWP.map(x => x.value), 1), () => 'var(--gold)')}</div>
      <div class="card"><div class="card-title">DAILY PROFILES</div>${barChart(byDP.filter(x => x.count > 0), Math.max(...byDP.map(x => x.value), 1), () => 'var(--blue)')}</div>
      <div class="card"><div class="card-title">BIAS DU JOUR</div>${barChart(byB.filter(x => x.count > 0), Math.max(...byB.map(x => x.value), 1), () => 'var(--green)')}</div>
    </div>`;
  }

  else if (anaTab === 'time') {
    const byDay = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((d, i) => {
      const dayTrades = STATE.trades.filter(t => { const day = new Date(t.date).getDay(); return (day === 0 ? 6 : day - 1) === i; });
      const wins = dayTrades.filter(x => x.outcome === 'WIN').length;
      return { label: d, value: dayTrades.length, display: `${dayTrades.length > 0 ? ((wins / dayTrades.length) * 100).toFixed(0) : 0}% WR (${dayTrades.length})`, count: dayTrades.length };
    });
    body = `<div class="card"><div class="card-title">PAR JOUR DE LA SEMAINE</div>${barChart(byDay, Math.max(...byDay.map(x => x.value), 1), () => 'var(--gold)')}</div>`;
  }

  return `
    <div class="page-header"><div class="page-title">Analytics avancées</div></div>
    <div class="ana-tabs">${tabBar}</div>
    ${body}`;
}

// ══════════════════════════════════════════════
// CALENDAR
// ══════════════════════════════════════════════
function renderCalendar() {
  const months = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;

  const tradesByDay = {};
  STATE.trades.forEach(t => {
    const d = new Date(t.date);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      const day = d.getDate();
      if (!tradesByDay[day]) tradesByDay[day] = [];
      tradesByDay[day].push(t);
    }
  });

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const empties = Array(firstDay).fill(null);

  const calCells = [
    ...empties.map(() => `<div></div>`),
    ...days.map(d => {
      const dt = tradesByDay[d] || [];
      const wins = dt.filter(t => t.outcome === 'WIN').length;
      const losses = dt.filter(t => t.outcome === 'LOSS').length;
      const pnl = dt.reduce((s, t) => s + fmt(t.netPnl), 0);
      let cls = 'cal-day';
      if (dt.length > 0) cls += wins > losses ? ' has-win' : losses > wins ? ' has-loss' : ' has-mixed';
      return `<div class="${cls}">
        <div class="cal-day-num" style="color:${dt.length > 0 ? '#fff' : 'var(--muted)'}">${d}</div>
        ${dt.length > 0 ? `<div style="display:flex;gap:3px;margin-bottom:3px">
          ${wins > 0 ? `<span style="background:var(--green);border-radius:3px;padding:1px 4px;font-size:8px;color:#000;font-weight:700">${wins}W</span>` : ''}
          ${losses > 0 ? `<span style="background:var(--red);border-radius:3px;padding:1px 4px;font-size:8px;color:#fff;font-weight:700">${losses}L</span>` : ''}
        </div>
        <div class="cal-day-pnl" style="color:${colorPnl(pnl)}">${fmtMoney(pnl)}</div>` : ''}
      </div>`;
    })
  ].join('');

  return `
    <div class="page-header">
      <div class="page-title">Calendrier de Trading</div>
      <div style="display:flex;gap:10px;align-items:center">
        <button class="btn btn-ghost btn-sm" onclick="prevMonth()">◀</button>
        <span class="fw-600">${months[currentMonth]} ${currentYear}</span>
        <button class="btn btn-ghost btn-sm" onclick="nextMonth()">▶</button>
      </div>
    </div>
    <div class="card">
      <div class="cal-grid">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d => `<div class="cal-day-header">${d}</div>`).join('')}</div>
      <div class="cal-grid">${calCells}</div>
    </div>`;
}

function prevMonth() { currentMonth--; if (currentMonth < 0) { currentMonth = 11; currentYear--; } renderPage(); }
function nextMonth() { currentMonth++; if (currentMonth > 11) { currentMonth = 0; currentYear++; } renderPage(); }

// ══════════════════════════════════════════════
// STRATEGY
// ══════════════════════════════════════════════
function renderStrategy() {
  const cards = STATE.strategies.map(s => {
    const realTrades = STATE.trades.filter(t => t.strategy === s.name);
    const realWins = realTrades.filter(t => t.outcome === 'WIN').length;
    const realWR = realTrades.length > 0 ? ((realWins / realTrades.length) * 100).toFixed(0) + '%' : s.wr;
    const realPnl = realTrades.reduce((a, t) => a + fmt(t.netPnl), 0);
    const totalWins = realTrades.filter(t => t.outcome === 'WIN').reduce((s, t) => s + fmt(t.netPnl), 0);
    const totalLosses = Math.abs(realTrades.filter(t => t.outcome === 'LOSS').reduce((s, t) => s + fmt(t.netPnl), 0));
    const realPF = totalLosses > 0 ? (totalWins / totalLosses).toFixed(2) : s.pf;

    return `<div class="strat-card">
      <div class="strat-name">${s.name}</div>
      ${s.description ? `<div class="fs-11 text-muted mb-12">${s.description}</div>` : ''}
      <div class="strat-metrics">
        <div class="strat-m"><div class="strat-v text-green">${realWR}</div><div class="strat-l">WIN RATE</div></div>
        <div class="strat-m"><div class="strat-v text-gold">${s.rr}</div><div class="strat-l">R:R</div></div>
        <div class="strat-m"><div class="strat-v" style="color:var(--purple)">${realTrades.length || 0}</div><div class="strat-l">TRADES</div></div>
      </div>
      ${realTrades.length > 0 ? `
        ${progBar(parseFloat(realWR), 100, 'var(--green)')}
        <div class="flex-between mt-8 fs-10 text-muted">
          <span>PnL réel</span>
          <span class="mono" style="color:${colorPnl(realPnl)}">${fmtMoney(realPnl)}</span>
        </div>
        <div class="flex-between mt-8 fs-10 text-muted">
          <span>Profit Factor réel</span>
          <span class="mono text-gold">${realPF}</span>
        </div>` : ''}
    </div>`;
  }).join('');

  return `
    <div class="page-header">
      <div class="page-title">Stratégies</div>
      <div class="page-sub">Tes ${STATE.strategies.length} stratégies ICT/SMC</div>
    </div>
    <div class="strategy-grid">${cards}</div>`;
}

// ══════════════════════════════════════════════
// PROPFIRM
// ══════════════════════════════════════════════
function renderPropFirm() {
  const challengeCards = STATE.challenges.map(c => {
    const pct = c.target > 0 ? Math.min((c.totalPnl / c.target) * 100, 100) : 0;
    const statusColor = c.status === 'Funded' ? 'var(--green)' : c.status === 'Failed' ? 'var(--red)' : 'var(--gold)';
    return `<div style="background:var(--card);border:1px solid ${c.status === 'Funded' ? '#22c55e33' : 'var(--border)'};border-radius:14px;padding:20px;margin-bottom:14px">
      <div class="flex-between mb-12">
        <div style="font-size:17px;font-weight:600">${c.firm}</div>
        <span class="tag" style="color:${statusColor};background:${statusColor}18;border-color:${statusColor}44">${c.status}</span>
      </div>
      <div class="pf-metrics">
        <div class="pf-metric"><div class="pf-metric-val">${(c.startBalance || 0).toLocaleString()}$</div><div class="pf-metric-lbl">Taille</div></div>
        <div class="pf-metric"><div class="pf-metric-val" style="color:${colorPnl(c.totalPnl)}">${fmtMoney(c.totalPnl)}</div><div class="pf-metric-lbl">P&L</div></div>
        <div class="pf-metric"><div class="pf-metric-val text-gold">${pct.toFixed(0)}%</div><div class="pf-metric-lbl">Objectif</div></div>
        <div class="pf-metric"><div class="pf-metric-val text-red">${c.maxDDPct}%</div><div class="pf-metric-lbl">Max DD</div></div>
      </div>
      ${progBar(fmt(c.totalPnl), fmt(c.target) || 1, 'var(--gold)')}
      <div class="flex-between mt-8 fs-10 text-muted">
        <span>Daily Loss max: <span class="text-red">${c.maxDailyLossPct}%</span></span>
        <span>Target: <span class="text-gold">${c.targetPct}%</span></span>
        ${c.startDate ? `<span>${c.startDate} → ${c.finishDate}</span>` : ''}
      </div>
      ${c.link ? `<a href="${c.link}" target="_blank" style="font-size:11px;color:var(--blue);margin-top:8px;display:block">${c.link}</a>` : ''}
    </div>`;
  }).join('');

  const fundedCards = STATE.funded.map(f => {
    const traderShare = (fmt(f.netPnl) * (fmt(f.profitSplit) / 100)).toFixed(0);
    const monthPct = f.monthlyTarget > 0 ? Math.min((fmt(f.netPnl) / fmt(f.monthlyTarget)) * 100, 100) : 0;
    return `<div style="background:var(--card);border:1px solid #f0b42944;border-radius:14px;padding:20px;margin-bottom:14px">
      <div class="flex-between mb-12">
        <div style="font-size:17px;font-weight:600">${f.firm}</div>
        <span class="tag tag-funded">${f.status}</span>
      </div>
      <div class="pf-metrics" style="grid-template-columns:repeat(4,1fr)">
        <div class="pf-metric"><div class="pf-metric-val">${(f.sizeAccount || 0).toLocaleString()}$</div><div class="pf-metric-lbl">Compte</div></div>
        <div class="pf-metric"><div class="pf-metric-val" style="color:${colorPnl(f.netPnl)}">${fmtMoney(f.netPnl)}</div><div class="pf-metric-lbl">Net P&L</div></div>
        <div class="pf-metric"><div class="pf-metric-val text-green">+${traderShare}$</div><div class="pf-metric-lbl">Ta part</div></div>
        <div class="pf-metric"><div class="pf-metric-val text-gold">+${(f.allPayout || 0).toLocaleString()}$</div><div class="pf-metric-lbl">Payouts</div></div>
      </div>
      ${progBar(fmt(f.netPnl), fmt(f.monthlyTarget) || 250, 'var(--green)')}
      <div class="flex-between mt-8 fs-10 text-muted">
        <span>Split: <span class="text-green">${f.profitSplit}%</span></span>
        <span>Max DD: <span class="text-red">${f.maxDDPct}%</span></span>
        <span>Prochain: <span class="text-blue">${f.nextPayout}</span></span>
      </div>
    </div>`;
  }).join('');

  return `
    <div class="page-header"><div class="page-title">PropFirm Tracker</div></div>
    <div class="grid-2-equal">
      <div>
        <div style="font-size:12px;color:var(--gold);font-weight:600;margin-bottom:14px;letter-spacing:0.5px">⚔️ CHALLENGES (${STATE.challenges.length})</div>
        ${challengeCards}
      </div>
      <div>
        <div style="font-size:12px;color:var(--gold);font-weight:600;margin-bottom:14px;letter-spacing:0.5px">💰 COMPTES FINANCÉS (${STATE.funded.length})</div>
        ${fundedCards}
      </div>
    </div>`;
}

// ══════════════════════════════════════════════
// BACKTESTING
// ══════════════════════════════════════════════
function renderBacktesting() {
  const btotal = STATE.backtests.length;
  const bwins = STATE.backtests.filter(b => b.netPnl > 0).length;
  const bpnl = STATE.backtests.reduce((s, b) => s + fmt(b.netPnl), 0);

  const rows = STATE.backtests.length > 0 ? STATE.backtests.map(b => `
    <div class="table-row" style="grid-template-columns:90px 80px 70px 65px 70px 140px 70px 70px 1fr">
      <div class="mono fs-10 text-muted">${b.date}</div>
      <div class="fw-600">${b.asset}</div>
      <div class="fs-10 text-muted">${b.contractType}</div>
      <div>${makeTag(b.side?.toUpperCase(), b.side === 'Long' ? 'tag-long' : 'tag-short')}</div>
      <div class="fs-10 text-muted">${b.orderType}</div>
      <div class="fs-10">${b.strategy}</div>
      <div class="mono fs-11">${b.entryBalance}$</div>
      <div class="mono fw-600" style="color:${colorPnl(b.netPnl)}">${fmtMoney(b.netPnl)}</div>
      <div class="fs-10 text-muted">${b.note || ''}</div>
    </div>`).join('')
    : `<div class="empty-state"><div class="empty-state-icon">🔬</div><div>Aucun backtest enregistré</div></div>`;

  return `
    <div class="page-header">
      <div class="page-title">Backtesting Journal</div>
      <button class="btn btn-primary btn-sm" onclick="showAddBacktest()">＋ Nouveau backtest</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px">
      <div class="kpi-card"><div class="kpi-icon">🔢</div><div class="kpi-value" style="color:var(--purple)">${btotal}</div><div class="kpi-label">TESTS</div></div>
      <div class="kpi-card"><div class="kpi-icon">🎯</div><div class="kpi-value text-green">${btotal > 0 ? ((bwins / btotal) * 100).toFixed(0) : 0}%</div><div class="kpi-label">WIN RATE</div></div>
      <div class="kpi-card"><div class="kpi-icon">💰</div><div class="kpi-value" style="color:${colorPnl(bpnl)}">${fmtMoney(bpnl)}</div><div class="kpi-label">NET PnL</div></div>
    </div>
    <div class="table-wrap">
      <div class="table-head" style="grid-template-columns:90px 80px 70px 65px 70px 140px 70px 70px 1fr">
        <span>DATE</span><span>ASSET</span><span>CONTRAT</span><span>SIDE</span><span>ORDRE</span><span>STRATÉGIE</span><span>BALANCE</span><span>PnL</span><span>NOTE</span>
      </div>
      ${rows}
    </div>`;
}

// ══════════════════════════════════════════════
// JOURNALING
// ══════════════════════════════════════════════
function renderJournaling() {
  const jf = journalForm;
  const entries = [...STATE.journal].reverse().map(j => `
    <div class="journal-entry">
      <div class="flex-between mb-12">
        <div class="fw-600">${j.date}</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="tag ${j.followed === 'Yes' ? 'tag-win' : 'tag-loss'}">Checklist: ${j.followed}</span>
          <span class="fs-12">${j.mood}</span>
        </div>
      </div>
      ${j.lessons ? `<div class="fs-12 mb-12"><span class="text-gold">💡 </span>${j.lessons}</div>` : ''}
      ${j.mistakes ? `<div class="fs-11 text-red">⚠️ ${j.mistakes}</div>` : ''}
      ${j.focus ? `<div class="fs-11 text-muted mt-8">🎯 ${j.focus}</div>` : ''}
    </div>`).join('') || `<div class="empty-state"><div class="empty-state-icon">📓</div><div>Aucune entrée — commence dès aujourd'hui</div></div>`;

  const yesNoBtn = (key, label) => `
    <div>
      <div class="fs-10 text-muted mb-12" style="letter-spacing:0.5px">${label}</div>
      <div class="yes-no">
        <button class="yn-btn ${jf[key] === 'Yes' ? 'yes' : ''}" onclick="journalForm['${key}']='Yes';renderPage()">Oui</button>
        <button class="yn-btn ${jf[key] === 'No' ? 'no' : ''}" onclick="journalForm['${key}']='No';renderPage()">Non</button>
      </div>
    </div>`;

  return `
    <div class="page-header"><div class="page-title">Journaling quotidien</div></div>
    <div class="grid-2-equal">
      <div class="form-section">
        <div class="form-section-title">NOUVELLE ENTRÉE</div>
        <div class="grid-2-col mb-12">
          <div class="field"><label>DATE</label><input type="date" value="${jf.date}" oninput="journalForm.date=this.value"></div>
          <div class="field"><label>HUMEUR</label><select onchange="journalForm.mood=this.value">${PSYCHOLOGY.map(p => `<option ${jf.mood === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:16px">
          ${yesNoBtn('followed', 'CHECKLIST')}
          ${yesNoBtn('overtrade', 'SURTRADING')}
          ${yesNoBtn('revenge', 'REVENGE')}
          ${yesNoBtn('riskOk', 'RISK OK')}
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <div class="field"><label>ERREURS COMMISES</label><textarea oninput="journalForm.mistakes=this.value" placeholder="Quelles erreurs as-tu faites ?">${jf.mistakes || ''}</textarea></div>
          <div class="field"><label>LEÇONS APPRISES</label><textarea oninput="journalForm.lessons=this.value" placeholder="Qu'as-tu appris aujourd'hui ?">${jf.lessons || ''}</textarea></div>
          <div class="field"><label>FOCUS POUR DEMAIN</label><textarea oninput="journalForm.focus=this.value" placeholder="Sur quoi te concentrer ?">${jf.focus || ''}</textarea></div>
          <div class="field"><label>CE QUI A BIEN MARCHÉ</label><textarea oninput="journalForm.worked=this.value" placeholder="What worked best ?">${jf.worked || ''}</textarea></div>
          <div class="field"><label>NOTES LIBRES</label><textarea oninput="journalForm.note=this.value" placeholder="Pensées, observations...">${jf.note || ''}</textarea></div>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px">
          <button class="btn btn-primary" onclick="saveJournal()">💾 Sauvegarder</button>
        </div>
      </div>
      <div>
        <div style="font-size:12px;color:var(--gold);font-weight:600;margin-bottom:14px">ENTRÉES PRÉCÉDENTES (${STATE.journal.length})</div>
        ${entries}
      </div>
    </div>`;
}

// ══════════════════════════════════════════════
// RESEARCH
// ══════════════════════════════════════════════
function renderResearch() {
  const rf = researchForm;
  const cards = STATE.research.map(r => `
    <div style="background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px;margin-bottom:14px">
      <div class="flex-between mb-12">
        <div>
          <div class="fw-600 fs-15 mb-12">${r.title}</div>
          <div style="display:flex;gap:8px">
            <span class="tag" style="color:var(--blue);background:#06182e;border-color:#38bdf833">${r.area}</span>
            <span class="tag" style="color:var(--muted);background:var(--surface)">${r.date}</span>
          </div>
        </div>
        <button class="btn btn-danger btn-sm" onclick="deleteResearch(${r.id})">🗑</button>
      </div>
      <div class="research-content">${r.content}</div>
    </div>`).join('') || `<div class="empty-state"><div class="empty-state-icon">🔍</div><div>Aucune note de recherche</div></div>`;

  return `
    <div class="page-header"><div class="page-title">Research & Notes</div></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:20px">
      <div class="form-section">
        <div class="form-section-title">NOUVELLE NOTE</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="field"><label>TITRE</label><input value="${rf.title || ''}" placeholder="Titre de la note..." oninput="researchForm.title=this.value"></div>
          <div class="field"><label>DOMAINE</label><input value="${rf.area || ''}" placeholder="Strategy, Orders..." oninput="researchForm.area=this.value"></div>
          <div class="field"><label>DATE</label><input type="date" value="${rf.date || ''}" oninput="researchForm.date=this.value"></div>
          <div class="field"><label>CONTENU</label><textarea style="min-height:140px" placeholder="Tes notes, formules..." oninput="researchForm.content=this.value">${rf.content || ''}</textarea></div>
          <button class="btn btn-primary" onclick="saveResearch()">💾 Enregistrer</button>
        </div>
      </div>
      <div>${cards}</div>
    </div>`;
}

// ══════════════════════════════════════════════
// SCREENSHOTS / ANALYSES
// ══════════════════════════════════════════════
function renderScreenshots() {
  // Collect all screenshots from trades
  const allScreenshots = [];
  STATE.trades.forEach(t => {
    if (Array.isArray(t.screenshots)) {
      t.screenshots.forEach(s => {
        allScreenshots.push({ ...s, tradeId: t.id, asset: t.asset, date: t.date, strategy: t.strategy, outcome: t.outcome });
      });
    }
  });
  STATE.screenshots.forEach(s => allScreenshots.push(s));

  const filterByStrat = strat => allScreenshots.filter(s => !strat || s.strategy === strat);

  const grid = allScreenshots.length > 0
    ? `<div class="screenshot-grid">${allScreenshots.map((s, i) => `
        <div class="screenshot-card" onclick="openLightbox('${s.data || s.url}')">
          <img src="${s.data || s.url}" alt="${s.title || 'Screenshot'}" loading="lazy">
          <div class="screenshot-info">
            <div class="screenshot-title">${s.asset || ''} ${s.strategy ? '— ' + s.strategy : ''}</div>
            <div class="screenshot-meta">${s.date || ''} ${s.outcome ? makeTag(s.outcome, s.outcome === 'WIN' ? 'tag-win' : s.outcome === 'LOSS' ? 'tag-loss' : 'tag-be') : ''}</div>
          </div>
        </div>`).join('')}</div>`
    : `<div class="empty-state"><div class="empty-state-icon">🖼</div><div class="empty-state-text">Aucune analyse uploadée</div><div class="fs-12 text-muted">Ajoute des screenshots lors de la saisie d'un trade</div></div>`;

  return `
    <div class="page-header">
      <div>
        <div class="page-title">Analyses & Screenshots</div>
        <div class="page-sub">${allScreenshots.length} image(s) enregistrée(s)</div>
      </div>
      <div style="display:flex;gap:10px">
        <input type="file" accept="image/*" multiple onchange="handleGlobalScreenshot(event)" style="font-size:11px;width:auto">
      </div>
    </div>
    ${grid}`;
}

// ══════════════════════════════════════════════
// TOOLS — Calculateur de taille de position
// ══════════════════════════════════════════════
function renderTools() {
  return `
    <div class="page-header"><div class="page-title">Outils de Trading</div></div>
    <div class="grid-2-equal">
      <!-- Position Size Calculator -->
      <div class="tool-card">
        <div class="card-title">CALCULATEUR DE TAILLE DE POSITION</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="field"><label>CAPITAL ($)</label><input type="number" id="tc-capital" value="10000" oninput="calcPosition()"></div>
          <div class="field"><label>RISQUE (%)</label><input type="number" id="tc-risk" value="1" step="0.1" oninput="calcPosition()"></div>
          <div class="field"><label>ENTRY PRICE</label><input type="number" id="tc-entry" value="2000" oninput="calcPosition()"></div>
          <div class="field"><label>STOP LOSS</label><input type="number" id="tc-sl" value="1990" oninput="calcPosition()"></div>
          <div class="field"><label>MARCHÉ</label><select id="tc-market" onchange="calcPosition()"><option>Forex (pip value $10)</option><option>Futures (NQ/ES)</option><option>Or XAUUSD ($100/oz)</option><option>CFD Custom</option></select></div>
        </div>
        <div class="tool-result" id="tc-result">Remplis les champs pour calculer</div>
      </div>

      <!-- R:R Calculator -->
      <div class="tool-card">
        <div class="card-title">CALCULATEUR R:R</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="field"><label>ENTRY</label><input type="number" id="rr-entry" value="2000" oninput="calcRR()"></div>
          <div class="field"><label>STOP LOSS</label><input type="number" id="rr-sl" value="1990" oninput="calcRR()"></div>
          <div class="field"><label>TAKE PROFIT</label><input type="number" id="rr-tp" value="2030" oninput="calcRR()"></div>
        </div>
        <div class="tool-result" id="rr-result">R:R = 3:1</div>

        <div class="separator"></div>
        <div class="card-title">LIENS UTILES</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${[
            ['📅 Investing.com — Calendrier éco.', 'https://www.investing.com/'],
            ['📅 TradingView — Calendrier éco.', 'https://fr.tradingview.com/economic-calendar/'],
            ['🏛 FED Reserve', 'https://www.federalreserve.gov/'],
            ['📊 Equity Curve Simulator', 'https://due-diligence-hub.com/en/tools/equity_curve_simulator'],
            ['🔢 Forex Position Size Calc.', 'https://fxverify.com/it/tools'],
            ['🔢 Futures Calculator', 'https://insider-week.com/en/futures-calculator/'],
          ].map(([l, u]) => `<a href="${u}" target="_blank" style="font-size:12px;color:var(--blue);padding:8px 12px;background:var(--surface);border-radius:8px;text-decoration:none;display:block">${l}</a>`).join('')}
        </div>
      </div>
    </div>`;
}

// ── ACTIONS ──
function saveTrade() {
  if (!tradeForm.date || !tradeForm.asset) { showToast('Date et asset requis', 'error'); return; }
  const t = { ...tradeForm, netPnl: parseFloat(tradeForm.netPnl || 0) };
  if (editingTradeId) {
    STATE.trades = STATE.trades.map(x => x.id === editingTradeId ? { ...t, id: editingTradeId } : x);
    editingTradeId = null;
    showToast('Trade mis à jour', 'success');
  } else {
    STATE.trades = [...STATE.trades, { ...t, id: Date.now() }];
    showToast('Trade enregistré', 'success');
  }
  persist('trades');
  tradeForm = defaultTradeForm();
  navigate('trades');
}

function editTrade(id) {
  const t = STATE.trades.find(x => x.id === id);
  if (!t) return;
  tradeForm = { ...t };
  editingTradeId = id;
  navigate('add');
}

function deleteTrade(id) {
  if (!confirm('Supprimer ce trade ?')) return;
  STATE.trades = STATE.trades.filter(t => t.id !== id);
  persist('trades');
  showToast('Trade supprimé', 'success');
  renderPage();
}

function openTradeDetail(id) { /* Could open a modal with full detail */ }

function toggleMistake(m) {
  if (!Array.isArray(tradeForm.mistakes)) tradeForm.mistakes = [];
  tradeForm.mistakes = tradeForm.mistakes.includes(m)
    ? tradeForm.mistakes.filter(x => x !== m)
    : [...tradeForm.mistakes, m];
  renderPage();
}

function handleScreenshotUpload(event) {
  const files = event.target.files;
  if (!files.length) return;
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      if (!Array.isArray(tradeForm.screenshots)) tradeForm.screenshots = [];
      tradeForm.screenshots.push({ data: e.target.result, name: file.name, date: new Date().toISOString().split('T')[0] });
      // Re-render preview only
      const preview = document.getElementById('screenshot-preview');
      if (preview) {
        preview.innerHTML = tradeForm.screenshots.map((s, i) =>
          `<div style="position:relative"><img src="${s.data}" style="width:80px;height:60px;object-fit:cover;border-radius:6px;border:1px solid var(--border)"><button onclick="removeScreenshot(${i})" style="position:absolute;top:-4px;right:-4px;background:var(--red);color:#fff;border:none;border-radius:50%;width:16px;height:16px;font-size:10px;cursor:pointer">×</button></div>`
        ).join('');
      }
    };
    reader.readAsDataURL(file);
  });
}

function removeScreenshot(index) {
  tradeForm.screenshots.splice(index, 1);
  renderPage();
}

function handleGlobalScreenshot(event) {
  const files = event.target.files;
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      STATE.screenshots.push({ data: e.target.result, name: file.name, date: new Date().toISOString().split('T')[0], title: file.name });
      persist('screenshots');
      renderPage();
    };
    reader.readAsDataURL(file);
  });
}

function openLightbox(src) {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `<img src="${src}" alt="Analysis">`;
  lb.onclick = () => lb.remove();
  document.body.appendChild(lb);
}

function saveJournal() {
  if (!journalForm.date) { showToast('Date requise', 'error'); return; }
  STATE.journal = [...STATE.journal, { ...journalForm, id: Date.now() }];
  persist('journal');
  journalForm = defaultJournalForm();
  showToast('Entrée sauvegardée', 'success');
  renderPage();
}

function saveResearch() {
  if (!researchForm.title) { showToast('Titre requis', 'error'); return; }
  STATE.research = [...STATE.research, { ...researchForm, id: Date.now() }];
  persist('research');
  researchForm = { area: '', date: '', title: '', content: '' };
  showToast('Note enregistrée', 'success');
  renderPage();
}

function deleteResearch(id) {
  STATE.research = STATE.research.filter(r => r.id !== id);
  persist('research');
  renderPage();
}

function showAddBacktest() {
  STATE.backtests = [...STATE.backtests, {
    id: Date.now(),
    date: new Date().toISOString().split('T')[0],
    platform: 'TradingView', asset: 'NQ', contractType: 'FUTURES',
    side: 'Long', orderType: 'BUY LMT', session: 'London',
    strategy: 'FULL SIT A1', entryBalance: 1000, netPnl: 0, note: ''
  }];
  persist('backtests');
  renderPage();
}

function calcPosition() {
  const capital = parseFloat(document.getElementById('tc-capital')?.value) || 10000;
  const risk = parseFloat(document.getElementById('tc-risk')?.value) || 1;
  const entry = parseFloat(document.getElementById('tc-entry')?.value) || 0;
  const sl = parseFloat(document.getElementById('tc-sl')?.value) || 0;
  const market = document.getElementById('tc-market')?.value || '';
  const result = document.getElementById('tc-result');
  if (!result) return;
  if (!entry || !sl || entry === sl) { result.textContent = 'Entrée invalide'; return; }
  const riskAmount = capital * (risk / 100);
  const priceDiff = Math.abs(entry - sl);
  let lots = 0;
  if (market.includes('Forex')) lots = riskAmount / (priceDiff * 10000 * 10);
  else if (market.includes('Or')) lots = riskAmount / (priceDiff * 100);
  else lots = riskAmount / (priceDiff);
  result.innerHTML = `<div style="font-size:13px;color:var(--muted);margin-bottom:6px">Risque: ${riskAmount.toFixed(2)}$</div>
    <div style="font-size:22px;font-weight:500;color:var(--gold)">${lots.toFixed(2)} lots</div>
    <div style="font-size:11px;color:var(--muted);margin-top:4px">Distance SL: ${priceDiff.toFixed(4)}</div>`;
}

function calcRR() {
  const entry = parseFloat(document.getElementById('rr-entry')?.value) || 0;
  const sl = parseFloat(document.getElementById('rr-sl')?.value) || 0;
  const tp = parseFloat(document.getElementById('rr-tp')?.value) || 0;
  const result = document.getElementById('rr-result');
  if (!result) return;
  if (!entry || !sl || !tp) { result.textContent = 'Remplis les champs'; return; }
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  const rr = risk > 0 ? (reward / risk).toFixed(2) : 0;
  result.innerHTML = `<div style="font-size:22px;font-weight:500;color:${parseFloat(rr) >= 1.5 ? 'var(--green)' : parseFloat(rr) >= 1 ? 'var(--gold)' : 'var(--red)'}">R:R = 1:${rr}</div>
    <div style="font-size:11px;color:var(--muted);margin-top:4px">Risque: ${risk.toFixed(4)} | Récompense: ${reward.toFixed(4)}</div>`;
}

function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── INIT ──
window.addEventListener('DOMContentLoaded', () => {
  renderPage();
  // Register service worker for offline
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});

// Close sidebar on outside click (mobile)
document.addEventListener('click', e => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !e.target.classList.contains('hamburger')) {
    sidebar.classList.remove('open');
  }
});
