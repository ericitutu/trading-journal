// ============================================================
// TRADING JOURNAL PRO — DATA & CONSTANTS
// Importé depuis ton export Notion
// ============================================================

const STRATEGIES = [
  "FULL SIT A1",
  "🕰️ London Reversal",
  "🕰️ New York Reversal",
  "Daily Bias & NY Open Framework (ICT Logic)",
  "New York Session: Continuation or Reversal",
  "Your strategy 3",
];

const MARKETS = ["Equities", "Forex", "Commodities", "Bonds", "Cryptocurrencies"];

const TICKERS = [
  "XAUUSD","EURUSD","US30","NAS100","USOIL",
  "BTCUSD","ETHUSD","MNQ1","NQ","ES","MES","YM","MYM","S&P500","Autre"
];

const KILLZONES = [
  "London Open","NY Open","NY Lunch","NY Close","Bond Closing Hour","Asia"
];

const TRADE_TYPES = ["Scalp","Intraday","Swing","Position"];
const TIMEFRAMES = ["15s","1m","5m","15m","1H","4H","Daily","Weekly"];
const CONDITIONS = ["Trending","Volatile","Ranging","Reversing","Consolidating"];
const PSYCHOLOGY = ["Confident 💪","Neutral 😐","Anxious 😰","Focused 🎯","Revenge 😤","Tired 😴"];
const MISTAKES = [
  "Early Entry","Early Exit","Late Entry","Late Exit",
  "Incorrect Model","Neglected POI","Neglected Bias","Tight SL","Wide SL"
];
const ORDER_FLOW = ["Bullish","Bearish","Neutral"];
const WEEKLY_PROFILES = [
  "Classic Buy-Week","Wed Low Buy-Week","Consol Mid-Week Buy-Week",
  "Classic Sell-Week","Wed High Sell-Week","Consol Mid-Week Sell-Week"
];
const DAILY_PROFILES = ["Classic Buy-Day","Classic Sell-Day","Search & Destroy"];
const BIAS_OPTIONS = ["Bullish","Bearish","Neutral"];
const NEWS_IMPACT = ["High Impact","Medium Impact","Low Impact","No News"];
const ORDER_TYPES = ["BUY MKT","SELL MKT","BUY LMT","SELL LMT","BUY STP","SELL STP","BUY STP LMT","SELL STP LMT"];
const ACCOUNTS = ["Personal","Prop-Valuation","FTMO","FundedNext","Audacity Capital","Back-Testing"];
const SIDES = ["Long","Short"];
const PLATFORMS = ["TradingView","Sierrachart","Motivewave","Heatmap","Volsys","MT4","MT5","Autre"];
const CONTRACT_TYPES = ["FUTURES","FOREX","CFD","SPOT","OPTIONS"];
const OUTCOMES = ["WIN","LOSS","BE"];

// ── DEFAULT DATA (from your Notion export) ──

const DEFAULT_TRADES = [
  {
    id: 1, platform: "Sierrachart", date: "2025-08-28", time: "16:00",
    asset: "MNQ1", market: "Equities", type: "Intraday", side: "Short",
    orderType: "BUY STP", contractType: "FUTURES",
    session: "London", killzone: "London Open", strategy: "Your strategy 3",
    timeframe: "5m", condition: "Trending",
    weeklyProfile: "Classic Sell-Week", dailyProfile: "Classic Sell-Day",
    bias: "Bearish", orderFlow: "Bearish", news: "No News",
    entry: "13233.32", sl: "", tp: "", qty: "2", commission: "5",
    entryBalance: "1229", netPnl: -90, rr: "",
    outcome: "LOSS", psychology: "Anxious 😰",
    mistakes: ["Late Exit"], account: "FTMO",
    notes: "Strategy 3 — move SL trop tôt", screenshots: []
  },
  {
    id: 2, platform: "TradingView", date: "2025-08-22", time: "08:00",
    asset: "S&P500", market: "Equities", type: "Intraday", side: "Short",
    orderType: "SELL LMT", contractType: "FOREX",
    session: "London", killzone: "London Open", strategy: "FULL SIT A1",
    timeframe: "1H", condition: "Reversing",
    weeklyProfile: "Classic Sell-Week", dailyProfile: "Classic Sell-Day",
    bias: "Bearish", orderFlow: "Bearish", news: "No News",
    entry: "23653.23", sl: "", tp: "", qty: "3", commission: "0",
    entryBalance: "1134", netPnl: 500, rr: "",
    outcome: "WIN", psychology: "Confident 💪",
    mistakes: [], account: "FundedNext",
    notes: "FULL SIT A1 + London/NY Reversal confluence", screenshots: []
  },
  {
    id: 3, platform: "Heatmap", date: "2025-08-21", time: "03:00",
    asset: "MNQ1", market: "Equities", type: "Intraday", side: "Long",
    orderType: "BUY LMT", contractType: "FUTURES",
    session: "London", killzone: "London Open", strategy: "🕰️ London Reversal",
    timeframe: "5m", condition: "Volatile",
    weeklyProfile: "Classic Buy-Week", dailyProfile: "Classic Buy-Day",
    bias: "Bullish", orderFlow: "Bullish", news: "High Impact",
    entry: "41246.54", sl: "", tp: "", qty: "3", commission: "5",
    entryBalance: "1389", netPnl: 210, rr: "",
    outcome: "WIN", psychology: "Neutral 😐",
    mistakes: [], account: "FTMO",
    notes: "Tax policies news — confluences H4 + FVG", screenshots: []
  },
  {
    id: 4, platform: "TradingView", date: "2025-08-28", time: "03:00",
    asset: "MNQ1", market: "Equities", type: "Intraday", side: "Short",
    orderType: "SELL STP", contractType: "FUTURES",
    session: "Asian", killzone: "Asia", strategy: "FULL SIT A1",
    timeframe: "15m", condition: "Trending",
    weeklyProfile: "Classic Sell-Week", dailyProfile: "Classic Sell-Day",
    bias: "Bearish", orderFlow: "Bearish", news: "No News",
    entry: "", sl: "", tp: "", qty: "2", commission: "0",
    entryBalance: "1942", netPnl: 257, rr: "",
    outcome: "WIN", psychology: "Focused 🎯",
    mistakes: [], account: "FundedNext",
    notes: "", screenshots: []
  },
];

const DEFAULT_PROPFIRM_CHALLENGES = [
  {
    id: 1, firm: "Audacity Capital", platform: "",
    startDate: "", finishDate: "", startBalance: 120000,
    target: 12000, targetPct: 10, maxDD: 12000, maxDDPct: 10,
    maxDailyLoss: 6000, maxDailyLossPct: 5,
    totalPnl: 0, status: "Funded", note: "", link: ""
  },
  {
    id: 2, firm: "FTMO", platform: "trader.ftmo.com",
    startDate: "2025-08-14", finishDate: "2025-08-31", startBalance: 10000,
    target: 500, targetPct: 5, maxDD: 1000, maxDDPct: 10,
    maxDailyLoss: 500, maxDailyLossPct: 5,
    totalPnl: 360, status: "Funded", note: "", link: "https://trader.ftmo.com/accounts-overview"
  },
  {
    id: 3, firm: "FundedNext", platform: "fundednext.com",
    startDate: "2025-08-31", finishDate: "2025-09-07", startBalance: 10000,
    target: 1000, targetPct: 10, maxDD: 1000, maxDDPct: 10,
    maxDailyLoss: 500, maxDailyLossPct: 5,
    totalPnl: 617, status: "Not started", note: "", link: "https://fundednext.com/"
  },
];

const DEFAULT_PROPFIRM_FUNDED = [
  {
    id: 1, firm: "FTMO 🏆", sizeAccount: 10000, dateFunded: "2025-08-27",
    maxDD: 1000, maxDDPct: 10, maxDailyLoss: 250, maxDailyLossPct: 2.5,
    profitSplit: 80, monthlyTarget: 250, monthlyTargetPct: 2.5,
    netPnl: 210, netPnlPct: 2.1, allPayout: 1500,
    lastPayout: "2025-08-27", nextPayout: "2025-09-27",
    status: "Live", leverage: "1:10", minTradingDays: 2
  },
  {
    id: 2, firm: "Funded 🏆", sizeAccount: 5000, dateFunded: "2025-09-01",
    maxDD: 500, maxDDPct: 10, maxDailyLoss: 250, maxDailyLossPct: 5,
    profitSplit: 80, monthlyTarget: 250, monthlyTargetPct: 5,
    netPnl: 500, netPnlPct: 10, allPayout: 816,
    lastPayout: "2025-08-27", nextPayout: "2025-09-27",
    status: "Live", leverage: "", minTradingDays: 2
  },
];

const DEFAULT_STRATEGIES = [
  { id: 1, name: "FULL SIT A1", description: "Setup complet avec confluences multiples", pf: "∞", rr: "∞", wr: "100%" },
  { id: 2, name: "🕰️ London Reversal", description: "Renversement à l'ouverture de Londres", pf: "∞", rr: "∞", wr: "100%" },
  { id: 3, name: "🕰️ New York Reversal", description: "Renversement à l'ouverture de New York", pf: "∞", rr: "∞", wr: "100%" },
  { id: 4, name: "Daily Bias & NY Open Framework (ICT Logic)", description: "Bias journalier + framework ICT NY Open", pf: "∞", rr: "∞", wr: "100%" },
  { id: 5, name: "New York Session: Continuation or Reversal", description: "Session NY — continuation ou renversement", pf: "∞", rr: "∞", wr: "100%" },
  { id: 6, name: "Your strategy 3", description: "Stratégie personnelle 3", pf: "0.39", rr: "1:0.78", wr: "33%" },
];

const DEFAULT_RESEARCH = [
  {
    id: 1, area: "Strategy structure", date: "2025-08-22",
    title: "Base valutazione Strategia",
    content: "PF = Profitti totali / Perdite totali → mantenere sopra 1\nWin Rate = Trade vincenti / Trade totali × 100 (target: 40–70%)\nR:R = Profitto medio / Perdita media (target: ≥ 1.2)\nDD = (Capitale Max – Capitale Min) / Capitale Max × 100 (target: < 20–25%)"
  },
  {
    id: 2, area: "Type of order", date: "2025-08-24",
    title: "Type of Order",
    content: "BUY/SELL MKT: entrata immediata al best bid/ask → rischio slippage (Market Taker)\nBUY/SELL LMT: prezzo specifico, Market Maker → aumenta liquidità\nBUY/SELL STP: garantisce esecuzione, non il prezzo (slippage)\nBUY/SELL STP LMT: protegge dallo slippage, rischio di non essere fillato"
  },
];

const DEFAULT_BACKTESTS = [
  {
    id: 1, date: "2025-08-23", platform: "TradingView",
    asset: "Nasdaq", contractType: "CFD", side: "Long",
    orderType: "BUY MKT", session: "", strategy: "New strategy",
    entryBalance: 100, netPnl: -90, netBalance: 10,
    pctPnl: -90, riskPct: "", note: "", mood: ""
  },
];

// ── STORAGE HELPERS ──
const STORAGE_KEYS = {
  trades: 'tj_trades',
  challenges: 'tj_challenges',
  funded: 'tj_funded',
  backtests: 'tj_backtests',
  strategies: 'tj_strategies',
  research: 'tj_research',
  journal: 'tj_journal',
  screenshots: 'tj_screenshots',
};

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Save error:', e);
  }
}

// ── INIT STATE ──
let STATE = {
  trades: loadData(STORAGE_KEYS.trades, DEFAULT_TRADES),
  challenges: loadData(STORAGE_KEYS.challenges, DEFAULT_PROPFIRM_CHALLENGES),
  funded: loadData(STORAGE_KEYS.funded, DEFAULT_PROPFIRM_FUNDED),
  backtests: loadData(STORAGE_KEYS.backtests, DEFAULT_BACKTESTS),
  strategies: loadData(STORAGE_KEYS.strategies, DEFAULT_STRATEGIES),
  research: loadData(STORAGE_KEYS.research, DEFAULT_RESEARCH),
  journal: loadData(STORAGE_KEYS.journal, []),
  screenshots: loadData(STORAGE_KEYS.screenshots, []),
};

function persist(key) {
  saveData(STORAGE_KEYS[key], STATE[key]);
}

// ── HELPERS ──
function fmt(n, d = 2) {
  const v = parseFloat(n || 0);
  return isNaN(v) ? 0 : parseFloat(v.toFixed(d));
}

function fmtMoney(n) {
  const v = fmt(n, 2);
  return (v >= 0 ? '+' : '') + v.toFixed(2) + '$';
}

function colorPnl(n) {
  return fmt(n) > 0 ? 'var(--green)' : fmt(n) < 0 ? 'var(--red)' : 'var(--gold)';
}

function computeStats(trades) {
  const wins = trades.filter(t => t.outcome === 'WIN');
  const losses = trades.filter(t => t.outcome === 'LOSS');
  const bes = trades.filter(t => t.outcome === 'BE');
  const totalPnl = trades.reduce((s, t) => s + fmt(t.netPnl), 0);
  const winRate = trades.length > 0 ? ((wins.length / trades.length) * 100).toFixed(1) : 0;
  const totalWins = wins.reduce((s, t) => s + fmt(t.netPnl), 0);
  const totalLosses = Math.abs(losses.reduce((s, t) => s + fmt(t.netPnl), 0));
  const profitFactor = totalLosses > 0 ? (totalWins / totalLosses).toFixed(2) : '∞';
  const avgWin = wins.length > 0 ? (totalWins / wins.length).toFixed(0) : 0;
  const avgLoss = losses.length > 0 ? (losses.reduce((s, t) => s + fmt(t.netPnl), 0) / losses.length).toFixed(0) : 0;
  return { wins, losses, bes, totalPnl, winRate, profitFactor, avgWin, avgLoss, total: trades.length };
}
