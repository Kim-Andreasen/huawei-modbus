/* Huawei Modbus: statistics card. A device tree on the left, the selected part on the right. Data comes from the integration. */
const DOMAIN = 'huawei_modbus';
const BASE = `/${DOMAIN}_static`;
const VERSION = '0.2.2';
const THEME_KEY = 'huawei_modbus_stats_theme';
const DEFAULTS = { deadband_w: 30, co2_kg_per_kwh: 0.475, coal_kg_per_kwh: 0.4, co2_kg_per_tree_year: 18.3, gas_m3_per_kwh: 0.19, oil_l_per_kwh: 0.25 };
const COLORS = { solar: '#f5b301', battery: '#22b8e6', grid: '#ef4444', load: '#8b5cf6', soc: '#10b981', neutral: '#94a3b8' };

const CSS = `
  :host { display:block; --bg:var(--ha-card-background, var(--card-background-color, #fff)); --fg:var(--primary-text-color, #1b2433);
    --muted:var(--secondary-text-color, #667085); --line:var(--divider-color, #e4e7ec); --panel:var(--secondary-background-color, #f5f7fa);
    --accent:var(--primary-color, #2563eb); }
  :host([theme=light]), :host([theme=dark]) { min-height:calc(100vh - var(--header-height, 56px)); }
  :host([theme=light]) { background:#fff; }
  :host([theme=dark]) { background:#0a1120; }
  :host([theme=light]) { --bg:#fff; --fg:#1b2433; --muted:#667085; --line:#e4e7ec; --panel:#f4f6fa; --accent:#2563eb; }
  :host([theme=dark]) { --bg:#101a2c; --fg:#e8edf5; --muted:#93a0b4; --line:#24324a; --panel:#172338; --accent:#60a5fa; }
  * { box-sizing:border-box; }
  .app { display:grid; grid-template-columns:210px minmax(0,1fr); gap:16px; max-width:1280px; margin:0 auto; padding:12px; color:var(--fg);
    font-family:var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif); font-size:14px; }
  .app, .app * { -webkit-font-smoothing:antialiased; }
  .side { background:var(--bg); border:1px solid var(--line); border-radius:16px; padding:10px; align-self:start; position:sticky; top:8px; }
  .side h3 { margin:6px 8px 8px; font-size:12px; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); font-weight:600; }
  .node { display:flex; align-items:center; gap:8px; width:100%; padding:9px 10px; margin:2px 0; border:0; border-radius:10px; background:none; color:var(--fg);
    font:inherit; text-align:left; cursor:pointer; --mdc-icon-size:20px; }
  .node:hover { background:var(--panel); }
  .node.on { background:color-mix(in srgb, var(--accent) 14%, transparent); color:var(--accent); font-weight:600; }
  .node.l1 { margin-left:14px; width:calc(100% - 14px); } .node.l2 { margin-left:28px; width:calc(100% - 28px); } .node.l3 { margin-left:42px; width:calc(100% - 42px); }
  .node .dot { margin-left:auto; width:8px; height:8px; border-radius:50%; background:#22c55e; }
  .node .dot.off { background:#94a3b8; }
  .node.blink, .node.blink.on { animation:dotblink 1.6s ease-in-out infinite; } .node.blink.bad { animation-duration:.8s; }
  .node.blink.warn, .node.blink.warn.on { color:#f59e0b; } .node.blink.bad, .node.blink.bad.on { color:#ef4444; }
  .node .dot.warn { background:#f59e0b; } .node .dot.bad { background:#ef4444; }
  .node .dot.blink { animation:dotblink 1.6s ease-in-out infinite; } .node .dot.blink.bad { animation-duration:.8s; }
  @keyframes dotblink { 0%, 100% { opacity:1; } 50% { opacity:.2; } }
  .content { display:flex; flex-direction:column; gap:16px; min-width:0; }
  .content > * { min-width:0; }
  .main { min-width:0; display:flex; flex-direction:column; gap:16px; }
  .top { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .top .logo { width:44px; height:44px; border-radius:10px; object-fit:cover; }
  .top h2 { margin:0; font-size:22px; font-weight:600; }
  .top .sub { color:var(--muted); font-size:13px; }
  .grow { flex:1; }
  .pill { display:flex; align-items:center; gap:8px; height:34px; padding:0 12px 0 8px; border-radius:17px; background:var(--bg); border:1px solid var(--line); font-size:12px; color:var(--muted); }
  .pill b { color:var(--fg); font-weight:600; }
  .ring { width:22px; height:22px; transform:rotate(-90deg); }
  .ring circle { fill:none; stroke-width:3; }
  .ring .bg { stroke:var(--line); } .ring .fg { stroke:#22c55e; stroke-linecap:round; }
  .tbtn { display:flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:17px; background:var(--bg); border:1px solid var(--line); color:var(--fg); cursor:pointer; --mdc-icon-size:18px; padding:0; }
  .tbtn:hover { border-color:var(--accent); }
  .card { background:var(--bg); border:1px solid var(--line); border-radius:16px; padding:16px; min-width:0; }
  .card h4 { margin:0 0 12px; font-size:15px; font-weight:600; display:flex; align-items:center; gap:8px; }
  .card h4 .grow { flex:1; }
  .kpis { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:12px; }
  .kpi { display:flex; align-items:center; gap:12px; padding:14px; border-radius:14px; background:var(--bg); border:1px solid var(--line); min-width:0; }
  .kpi .ic { flex:none; width:42px; height:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; --mdc-icon-size:24px; color:#fff; }
  .kpi .n { font-size:22px; font-weight:650; line-height:1.1; font-variant-numeric:tabular-nums; }
  .kpi .n small { font-size:12px; font-weight:500; color:var(--muted); margin-left:3px; }
  .kpi .t { font-size:12px; color:var(--muted); }
  .two { display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:16px; }
  .flow { position:relative; width:100%; aspect-ratio:600/320; }
  .flow svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .flow .link { fill:none; stroke-width:1.5; stroke-linecap:round; stroke:var(--line); }
  .flow .link.on { opacity:.9; filter:drop-shadow(0 0 2px currentColor); }
  .flow .dot { filter:drop-shadow(0 0 3px currentColor); }
  .fn { position:absolute; transform:translate(-50%,-50%); display:block; border:0; background:none; font:inherit; color:var(--fg); cursor:pointer; padding:0; }
  .fn .c { display:flex; align-items:center; justify-content:center; width:44px; height:44px; color:var(--c); --mdc-icon-size:40px; filter:drop-shadow(0 0 6px color-mix(in srgb, var(--c) 55%, transparent)); transition:transform .15s; }
  .fn:hover .c, .fn:focus-visible .c { transform:scale(1.12); }
  .fn .txt { position:absolute; display:flex; flex-direction:column; white-space:nowrap; color:var(--c); line-height:1.25; }
  .fn.below .txt { top:calc(100% + 2px); left:50%; transform:translateX(-50%); align-items:center; }
  .fn.right .txt { left:calc(100% + 8px); top:50%; transform:translateY(-50%); align-items:flex-start; }
  .fn .v { font-weight:650; font-size:17px; font-variant-numeric:tabular-nums; }
  .fn .v small { font-size:13px; font-weight:600; opacity:.85; }
  .fn .l { font-size:11px; color:var(--muted); }
  .fn .x { font-size:11px; color:var(--c); opacity:.85; font-variant-numeric:tabular-nums; }
  .flow.narrow .fn .v { font-size:15px; } .flow.narrow .fn .v small { font-size:12px; }
  .flow.narrow .fn .l, .flow.narrow .fn .x { font-size:10px; }
  .flow.narrow .fn[data-pop=grid] .txt { left:0; transform:none; align-items:flex-start; }
  .flow.narrow .fn[data-pop=battery] .txt { left:auto; right:0; transform:none; align-items:flex-end; }
  .fn .tip { position:absolute; bottom:calc(100% + 8px); left:50%; transform:translateX(-50%); min-width:150px; padding:8px 10px; border-radius:10px; background:var(--fg); color:var(--bg);
    font-size:12px; line-height:1.5; text-align:left; opacity:0; pointer-events:none; transition:opacity .15s; z-index:5; white-space:nowrap; }
  .fn[data-pop=solar] .tip { bottom:auto; top:calc(100% + 8px); }
  .fn:hover .tip { opacity:.96; }
  .tip b { font-weight:600; } .tip div { display:flex; justify-content:space-between; gap:14px; }
  .env { display:grid; grid-template-columns:repeat(5, minmax(0,1fr)); gap:10px; }
  .env .t { display:flex; flex-direction:column; align-items:center; gap:2px; padding:10px 4px; border-radius:14px; background:var(--panel); text-align:center; min-width:0; }
  .env img { width:54px; height:54px; object-fit:contain; filter:drop-shadow(0 3px 4px rgba(0,0,0,.25)); }
  .env .n { font-size:17px; font-weight:650; font-variant-numeric:tabular-nums; }
  .env .u { font-size:11px; color:var(--muted); } .env .l { font-size:12px; }
  .note { margin-top:10px; font-size:11px; color:var(--muted); }
  .seg { display:inline-flex; border:1px solid var(--line); border-radius:10px; overflow:hidden; }
  .seg button { border:0; background:none; color:var(--fg); font:inherit; font-size:13px; padding:6px 12px; cursor:pointer; }
  .seg button.on { background:var(--accent); color:#fff; }
  .nav { display:inline-flex; align-items:center; gap:2px; border:1px solid var(--line); border-radius:10px; }
  .nav button { border:0; background:none; color:var(--fg); cursor:pointer; padding:4px 6px; --mdc-icon-size:20px; }
  .nav span, .nav .dl { min-width:104px; text-align:center; font-size:13px; }
  .nav .dl { padding:4px 8px; font:inherit; font-size:13px; }
  .nav .dl:hover { color:var(--accent); }
  .calhost { position:relative; display:inline-flex; }
  .calwrap { position:absolute; right:0; top:calc(100% + 8px); z-index:30; width:288px; padding:12px; border-radius:14px; background:var(--bg); border:1px solid var(--line); box-shadow:0 12px 34px rgba(0,0,0,.4); color:var(--fg); font-size:13px; }
  .calwrap .ch { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; font-weight:600; }
  .calwrap .ch b { font-weight:600; }
  .calwrap button { border:0; background:none; color:var(--fg); cursor:pointer; font:inherit; border-radius:8px; padding:0; }
  .calwrap .ch button { width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; --mdc-icon-size:18px; color:var(--muted); }
  .calwrap .ch button:hover { color:var(--accent); background:var(--panel); }
  .calwrap .g { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; text-align:center; }
  .calwrap .g.c3 { grid-template-columns:repeat(3,1fr); gap:6px; }
  .calwrap .wd { font-size:11px; color:var(--muted); padding:4px 0; }
  .calwrap .d { height:32px; }
  .calwrap .g.c3 .d { height:38px; }
  .calwrap .d:hover:not([disabled]) { background:var(--panel); }
  .calwrap .d.out { color:var(--muted); opacity:.5; }
  .calwrap .d.now { box-shadow:inset 0 0 0 1px var(--accent); }
  .calwrap .d.sel { background:var(--accent); color:#fff; font-weight:600; }
  .calwrap .d[disabled] { opacity:.3; cursor:default; }
  .calwrap .today { display:block; width:100%; margin-top:8px; padding:8px 0; border-top:1px solid var(--line); border-radius:0 0 8px 8px; color:var(--accent); text-align:center; }
  .legend .lg { cursor:pointer; user-select:none; }
  .legend .lg.off { opacity:.45; }
  .legend .lg.off i { background:var(--muted) !important; }
  .sumrow { display:flex; flex-wrap:wrap; gap:8px 28px; margin-bottom:8px; font-size:13px; color:var(--muted); }
  .sumrow b { color:var(--fg); font-size:15px; margin-left:4px; font-variant-numeric:tabular-nums; }
  .chart { position:relative; width:100%; min-height:240px; }
  .chart svg { width:100%; height:auto; display:block; }
  .chart .tt { position:absolute; pointer-events:none; padding:6px 9px; border-radius:8px; background:var(--fg); color:var(--bg); font-size:12px; line-height:1.5; white-space:nowrap; opacity:0; z-index:3; transform:translate(-50%,-100%); }
  .legend { display:flex; flex-wrap:wrap; gap:4px 16px; margin-top:6px; font-size:12px; color:var(--muted); }
  .legend i { display:inline-block; width:10px; height:10px; border-radius:3px; margin-right:5px; }
  .empty { padding:40px 0; text-align:center; color:var(--muted); }
  .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(190px,1fr)); gap:4px 22px; }
  .row { display:flex; justify-content:space-between; gap:10px; padding:8px 0; border-bottom:1px solid var(--line); font-size:13px; }
  .row span:first-child { color:var(--muted); } .row b { font-weight:600; font-variant-numeric:tabular-nums; text-align:right; }
  .stats { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px,1fr)); gap:10px; }
  .stat { padding:12px; border-radius:12px; background:var(--panel); }
  .stat .n { font-size:20px; font-weight:650; font-variant-numeric:tabular-nums; } .stat .n small { font-size:12px; font-weight:500; color:var(--muted); margin-left:2px; }
  .stat .t { font-size:12px; color:var(--muted); margin-top:2px; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th { text-align:left; font-weight:600; color:var(--muted); padding:8px 8px; border-bottom:1px solid var(--line); white-space:nowrap; }
  td { padding:9px 8px; border-bottom:1px solid var(--line); font-variant-numeric:tabular-nums; }
  .scroll { overflow-x:auto; }
  .scroll.rows { max-height:520px; overflow-y:auto; } /* 10 rows, then a scroll bar */
  .scroll.rows th { position:sticky; top:0; background:var(--bg); z-index:1; }
  .bt { display:grid; gap:14px; padding:16px; border-radius:16px; background:var(--bg); border:1px solid var(--line); min-width:0; grid-template-columns:minmax(0,1.2fr) minmax(0,1fr); align-items:center; }
  .bt .chip { display:inline-flex; align-items:center; gap:8px; padding:5px 12px; border-radius:20px; font-size:13px; font-weight:600; background:color-mix(in srgb, var(--c) 16%, transparent); color:var(--c); }
  .bt .chip svg { width:16px; height:16px; } .bt .chip .ar { animation:btpulse 1.6s ease-in-out infinite; }
  @keyframes btpulse { 0%,100% { opacity:.35 } 50% { opacity:1 } }
  .bt .big { font-size:40px; font-weight:700; line-height:1.1; margin:8px 0 2px; font-variant-numeric:tabular-nums; }
  .bt .sub { color:var(--muted); font-size:13px; }
  .bt .bar { position:relative; height:14px; border-radius:8px; background:var(--line); margin:22px 0 6px; }
  .bt .bar i { position:absolute; left:0; top:0; bottom:0; border-radius:8px; background:var(--c); transition:width .6s; }
  .bt .scale { display:flex; justify-content:space-between; font-size:11px; color:var(--muted); }
  .bt .mini { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-top:12px; }
  .bt .mini div { font-size:12px; color:var(--muted); } .bt .mini b { display:block; font-size:15px; color:var(--fg); font-variant-numeric:tabular-nums; }
  @media (max-width:760px) { .bt { grid-template-columns:minmax(0,1fr); } }
  .alarms { display:flex; flex-direction:column; gap:16px; }
  .atiles { display:flex; gap:12px; flex-wrap:wrap; }
  .atile { display:flex; align-items:center; gap:12px; padding:12px 16px; min-width:190px; max-width:260px; border-radius:14px; background:var(--bg); border:1px solid var(--line); }
  .atile .ic { flex:none; width:40px; height:40px; border-radius:11px; display:flex; align-items:center; justify-content:center; --mdc-icon-size:22px; color:#fff; }
  .atile b { display:block; font-size:15px; font-weight:650; } .atile small { color:var(--muted); font-size:12px; }
  .alist { max-height:535px; overflow-y:auto; } /* 10 rows, then a scroll bar */
  .arow { display:flex; align-items:center; gap:12px; padding:9px 4px; border-bottom:1px solid var(--line); min-height:53px; }
  .arow:last-child { border-bottom:0; }
  .arow.act { background:color-mix(in srgb, #ef4444 12%, transparent); padding:9px 12px; border-radius:10px; border-bottom:0; margin-bottom:4px; }
  .arow.act.w { background:color-mix(in srgb, #f59e0b 12%, transparent); }
  .arow .m { flex:1; min-width:0; } .arow .t { font-size:14px; } .arow .s { font-size:12px; color:var(--muted); margin-top:3px; }
  .arow .r { display:flex; align-items:center; gap:12px; font-weight:600; white-space:nowrap; }
  .atag { font-size:11px; color:var(--muted); margin-left:8px; font-weight:400; }
  .onoff { display:inline-flex; align-items:center; gap:6px; } .onoff i { width:9px; height:9px; border-radius:50%; background:#94a3b8; } .onoff.on i { background:#ef4444; } .onoff.on.w i { background:#f59e0b; }
  .chk { border:1px solid var(--line); background:var(--panel); color:var(--fg); border-radius:8px; padding:6px 14px; font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
  .chk:hover { border-color:var(--accent); color:var(--accent); }
  .chk.all { background:var(--accent); border-color:var(--accent); color:#fff; padding:8px 18px; border-radius:10px; font-size:14px; }
  .chk.all:hover { color:#fff; filter:brightness(1.1); }
  .cnt { font-size:12px; font-weight:500; color:var(--muted); }
  .okline { display:flex; align-items:center; gap:8px; color:var(--muted); padding:6px 0; } .okline i { width:9px; height:9px; border-radius:50%; background:#22c55e; }
  .muted { color:var(--muted); }
  .bat { display:grid; grid-template-columns:minmax(210px,260px) minmax(0,1fr); gap:16px; }
  .stack { display:flex; flex-direction:column; gap:6px; }
  .head { padding:10px 12px; border-radius:12px; background:var(--panel); font-size:12px; color:var(--muted); display:flex; justify-content:space-between; }
  .head b { color:var(--fg); }
  .mod { position:relative; overflow:hidden; border-radius:12px; border:1px solid var(--line); background:var(--panel); padding:11px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px; min-height:58px; }
  .mod .fill { position:absolute; left:0; top:0; bottom:0; background:linear-gradient(90deg, color-mix(in srgb, var(--soc) 34%, transparent), color-mix(in srgb, var(--soc) 14%, transparent)); transition:width .8s; }
  .mod > * { position:relative; }
  .mod .a { font-weight:650; font-size:16px; } .mod .a small { font-size:11px; color:var(--muted); font-weight:500; margin-left:3px; }
  .mod .b { text-align:right; font-weight:600; font-variant-numeric:tabular-nums; } .mod .b small { display:block; font-size:11px; color:var(--muted); font-weight:500; }
  .pop { width:min(720px, 94vw); max-height:88vh; padding:0; border:none; border-radius:18px; overflow:auto; background:var(--bg); color:var(--fg); box-shadow:0 14px 56px rgba(0,0,0,.45); }
  .pop::backdrop { background:rgba(0,0,0,.5); }
  .pop .sheet { padding:16px 18px 18px; }
  .pop .bar { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
  .pop .bar h2 { margin:0; font-size:20px; font-weight:600; flex:1; }
  .pop .x { border:0; background:none; color:var(--fg); font-size:18px; cursor:pointer; padding:6px 8px; }
  .msg { padding:30px; text-align:center; color:var(--muted); }
  @media (max-width:900px) {
    .app { grid-template-columns:minmax(0,1fr); }
    .side { position:static; display:flex; gap:6px; overflow-x:auto; padding:6px; }
    .side h3 { display:none; } .node, .node.l1, .node.l2, .node.l3 { width:auto; margin:0; white-space:nowrap; flex:none; }
    .node .dot { display:none; }
    .kpis { grid-template-columns:repeat(2, minmax(0,1fr)); } .two, .bat { grid-template-columns:minmax(0,1fr); } .env { grid-template-columns:repeat(3, minmax(0,1fr)); }
  }
`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const niceMax = (v) => { if (!(v > 0)) return 1; const p = 10 ** Math.floor(Math.log10(v)), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
let LOCALE = 'en-GB';
/* Texts of the chosen language (frontend/lang/<language>.json, "ui"): exact English text -> translation, plus a few patterns. */
let UI = { exact: {}, patterns: [] };
const T = (text) => (UI.exact[text] !== undefined ? UI.exact[text] : text);
const translateText = (raw) => {
  const t = raw.trim();
  if (!t) return raw;
  let out = UI.exact[t];
  if (out === undefined) for (const [re, to] of UI.patterns) { const m = new RegExp(re).exec(t); if (m) { out = t.replace(new RegExp(re), to); break; } }
  return out === undefined ? raw : raw.replace(t, out);
};
const num = (v, d = 0) => v.toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
/* Power in W below 1000 W, otherwise kW. Energy in kWh below 1000 kWh, otherwise MWh. */
const powerParts = (w) => (Math.abs(w) < 1000 ? [num(Math.round(w), 0), 'W'] : [num(w / 1000, Math.abs(w) < 100000 ? 2 : 1), 'kW']);
const fmtPower = (w) => powerParts(w).join(' ');
const fmtEnergy = (kwh, d = 1) => (Math.abs(kwh) >= 1000 ? `${num(kwh / 1000, 2)} MWh` : `${num(kwh, d)} kWh`);

class HuaweiModbusStatsCard extends HTMLElement {
  setConfig(config) {
    this._config = config || {};
    this._settings = null;
    this._view = 'house';
    this._range = 'day';
    this._cal = null; /* open calendar: { y, m } */
    this._hidden = new Set(['pv_self', 'charge', 'discharge']); /* energy chart lines switched off */
    this._date = startOfDay(new Date());
    this._cache = new Map();
    this._chartHtml = {}; this._legendHtml = {};
    this._chartData = {};
    this._signature = null;
    this._lastData = 0;
    this._phase = new Map(); this._fmeta = {}; this._fdots = [];
    this._flowEl = document.createElement('div');
    this._flowEl.className = 'flowwrap';
    this._flowEl.innerHTML = '<div class="flowbody"></div>';
    this._wasNarrow = false;
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        const n = this._flowNarrow();
        if (n !== this._wasNarrow && this._flowEl.isConnected) { this._wasNarrow = n; this._rebuildFlow(); }
      }).observe(this._flowEl);
    }
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="app"><nav class="side"></nav><div class="main"><div class="top"></div><div class="content"></div></div></div><dialog class="pop"></dialog>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    if (this._obs) this._obs.disconnect();
    this._obs = new MutationObserver((muts) => { for (const m of muts) { if (m.type === 'characterData') this._trNode(m.target); else m.addedNodes.forEach((n) => this._trNode(n)); } });
    this._obs.observe(this.shadowRoot, { childList: true, subtree: true, characterData: true });
    this._side = $('.side'); this._top = $('.top'); this._content = $('.content'); this._dialog = $('dialog');
    this.shadowRoot.addEventListener('click', (ev) => this._click(ev));
    this.shadowRoot.addEventListener('pointermove', (ev) => this._hover(ev));
    this.shadowRoot.addEventListener('pointerleave', () => this._hideTip(), true);
    this._dialog.addEventListener('click', (ev) => { if (ev.target === this._dialog || ev.target.closest('.x')) this._dialog.close(); });
    this._dialog.addEventListener('close', () => { this._popup = null; this._dialog.innerHTML = ''; });
    this._applyTheme();
    if (this._hass) this.hass = this._hass;
  }


  static getStubConfig() { return {}; }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: 'full' }; }

  connectedCallback() {
    this._tick = setInterval(() => this._ring(), 250);
    this._refresh = setInterval(() => { this._reloadConfig(); this._render(true); }, 60000);
    this._last = 0;
    const loop = (ts) => { this._raf = requestAnimationFrame(loop); this._flowFrame(ts); };
    this._raf = requestAnimationFrame(loop);
  }

  disconnectedCallback() {
    clearInterval(this._tick); clearInterval(this._refresh); cancelAnimationFrame(this._raf);
    if (this._dialog && this._dialog.open) this._dialog.close();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._view === 'house' && this._houseEl) this._houseEl.hass = hass;
    if (!this._settings) { this._load(); return; }
    const watched = Object.values(this._settings.keys);
    const sig = watched.map((id) => { const s = hass.states[id]; return s ? s.state : ''; }).join('|') + this._view + this._range + +this._date;
    /* HA only pushes a state to the browser when it changes, so the newest change on any watched sensor marks the last poll. */
    for (const id of watched) { const st = hass.states[id]; const t = st ? Date.parse(st.last_reported || st.last_updated) || 0 : 0; if (t > this._lastData) this._lastData = Math.min(t, Date.now()); }
    if (sig !== this._signature) { this._signature = sig; this._render(); }
  }

  /* Translate the texts of a new part of the page when a language other than English is chosen. */
  _trNode(node) {
    if (!UI.patterns.length && !Object.keys(UI.exact).length) return;
    if (node.nodeType === 11) { node.childNodes.forEach((c) => this._trNode(c)); return; }
    if (node.nodeType === 3) { const t = translateText(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t; return; }
    if (node.nodeType !== 1 || node.tagName === 'STYLE') return;
    for (const a of ['title', 'aria-label']) { const v = node.getAttribute(a); if (v) { const t = translateText(v); if (t !== v) node.setAttribute(a, t); } }
    node.childNodes.forEach((c) => this._trNode(c));
    if (node.shadowRoot) this._trNode(node.shadowRoot);
  }

  async _loadLang(language) {
    LOCALE = language === 'da' ? 'da-DK' : 'en-GB';
    UI = { exact: {}, patterns: [] };
    if (language !== 'en') {
      try { const r = await fetch(`${BASE}/lang/${language}.json?v=${VERSION}`, { cache: 'no-cache' }); UI = { exact: {}, patterns: [], ...((await r.json()).ui || {}) }; } catch (e) { /* English */ }
    }
    this._lang = language;
    this._trNode(this.shadowRoot);
  }

  async _reloadConfig() {
    try {
      const c = await this._hass.callWS({ type: `${DOMAIN}/config`, language: this._hass.language });
      if (c && c.fast_interval) this._settings.fast_interval = c.fast_interval;
      if (c && c.language && c.language !== this._lang) { Object.assign(this._settings, { states: c.states, names: c.names, language: c.language, forced: c.forced }); await this._loadLang(c.language); this._signature = null; this._render(); }
    } catch (e) { /* keep the old value */ }
  }

  async _load() {
    if (this._loading) return;
    this._loading = true;
    try {
      const base = await this._hass.callWS({ type: `${DOMAIN}/config`, language: this._hass.language });
      this._settings = { ...base, ...DEFAULTS };
      await this._loadLang(base.language || 'en');
      this._fetchAlarms(true);
      for (const k of Object.keys(DEFAULTS)) if (this._config[k] !== undefined && this._config[k] !== '') this._settings[k] = this._config[k];
      this._view = 'house';
      this._render();
    } catch (err) {
      this._content.innerHTML = `<div class="msg">${err && err.code === 'not_configured' ? 'Add the Huawei Modbus integration under Settings → Devices &amp; services.' : esc((err && err.message) || err)}</div>`;
    } finally { this._loading = false; }
  }

  /* ---------- theme ---------- */
  _theme() { let v = this._config.theme; try { v = localStorage.getItem(THEME_KEY) || v; } catch (e) { /* no storage */ } return ['light', 'dark'].includes(v) ? v : 'auto'; }
  _applyTheme() { const t = this._theme(); if (t === 'auto') this.removeAttribute('theme'); else this.setAttribute('theme', t); }
  _cycleTheme() {
    const next = { auto: 'light', light: 'dark', dark: 'auto' }[this._theme()];
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* no storage */ }
    this._applyTheme(); this._render(); this._redrawCharts();
  }

  /* ---------- values ---------- */
  _id(key) { return this._settings.keys[key]; }
  _st(key) { const id = this._id(key); return id ? this._hass.states[id] : undefined; }
  _n(key) { const s = this._st(key); const v = s ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; }
  _role(role) { const id = this._settings.entities[role]; const s = id && this._hass.states[id]; const v = s ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; }
  _w(role) { const v = this._role(role); if (v === null) return null; const id = this._settings.entities[role]; const u = this._hass.states[id].attributes.unit_of_measurement; const w = v * (u === 'kW' ? 1000 : 1); return Math.abs(w) < this._settings.deadband_w ? 0 : w; }
  _kwh(key) { const s = this._st(key); if (!s) return null; const v = parseFloat(s.state); if (!Number.isFinite(v)) return null; const u = s.attributes.unit_of_measurement; return v * (u === 'Wh' ? 0.001 : u === 'MWh' ? 1000 : 1); }
  _first(...keys) { for (const k of keys) { const v = this._kwh(k); if (v !== null) return v; } return null; }
  /* "12.3 kWh" for numbers, the text itself otherwise. */
  _f(key, d) {
    const s = this._st(key); if (!s || ['unknown', 'unavailable'].includes(s.state)) return '–';
    const v = parseFloat(s.state); const u = s.attributes.unit_of_measurement || '';
    if (!Number.isFinite(v) || (s.attributes.device_class === 'timestamp')) {
      if (s.attributes.device_class === 'timestamp') { const t = new Date(s.state); return Number.isNaN(+t) ? s.state : t.toLocaleString(LOCALE, { dateStyle: 'short', timeStyle: 'medium' }); }
      const tr = (this._settings.states || {})[key];
      return esc((tr && tr[s.state]) || s.state);
    }
    const dec = d !== undefined ? d : (s.attributes.suggested_display_precision ?? (Number.isInteger(v) ? 0 : (Math.abs(v) >= 100 ? 1 : 2)));
    if (u === 'W' || u === 'kW') return fmtPower(u === 'kW' ? v * 1000 : v);
    if (u === 'Wh' || u === 'kWh' || u === 'MWh') return fmtEnergy(v * (u === 'Wh' ? 0.001 : u === 'MWh' ? 1000 : 1), Math.min(dec, 2));
    return `${num(v, dec)}${u ? ` ${esc(u)}` : ''}`;
  }
  _kw(w) { return w === null ? '–' : fmtPower(w); }
  _title() { return this._settings.title || 'Plant'; }
  _has(...keys) { return keys.some((k) => this._id(k)); }

  /* ---------- tree and header ---------- */
  _nodes() {
    const t = this._settings.topology || {}, out = [{ id: 'house', icon: 'mdi:home-lightning-bolt', label: 'Overview', l: 0 }, { id: 'plant', icon: 'mdi:chart-areaspline', label: 'Stats', l: 0 }];
    if (t.has_emma) out.push({ id: 'emma', icon: 'mdi:server-network', label: 'EMMA', l: 1 });
    out.push({ id: 'inverter', icon: 'mdi:solar-power-variant', label: 'Inverter', l: t.has_emma ? 2 : 1 });
    for (const n of Object.keys(t.towers || {}).sort()) out.push({ id: `tower${n}`, icon: 'mdi:battery-charging-high', label: `Battery ${n}`, l: t.has_emma ? 3 : 2, tower: n });
    out.push({ id: 'alarms', icon: 'mdi:bell-alert-outline', label: 'Alarms', l: 0 });
    return out;
  }

  _renderChrome() {
    const nodes = this._nodes();
    this._side.innerHTML = `<h3>Devices</h3>${nodes.map((n) => `<button class="node l${n.l}${n.id === this._view ? ' on' : ''}${n.id === 'alarms' ? this._alarmDot().replace(' blink warn', ' blink warn').replace(/^ /, ' ') : ''}" data-view="${n.id}"><ha-icon icon="${n.icon}"></ha-icon>${esc(n.label)}<span class="dot${n.id === 'alarms' ? this._alarmDot() : this._statusOk(n) ? '' : ' off'}"></span></button>`).join('')}`;
    const cur = nodes.find((n) => n.id === this._view) || nodes[0];
    const theme = this._theme();
    const icon = { auto: 'mdi:theme-light-dark', light: 'mdi:white-balance-sunny', dark: 'mdi:weather-night' }[theme];
    this._top.innerHTML = `<img class="logo" src="/huawei_modbus_static/img/logo.png" alt="Huawei Modbus" width="44" height="44"><div><h2>${esc(this._view === 'plant' || this._view === 'house' ? this._title() : cur.label)}</h2><div class="sub">${esc(this._view === 'plant' ? 'Statistics' : this._view === 'house' ? 'Overview' : this._title())}</div></div><div class="grow"></div>
      <div class="pill" title="Time until the next update from the device"><svg class="ring" viewBox="0 0 24 24"><circle class="bg" cx="12" cy="12" r="9"/><circle class="fg" cx="12" cy="12" r="9" stroke-dasharray="56.55" stroke-dashoffset="0"/></svg><span>Live · <b class="secs">–</b></span></div>
      <button class="tbtn" data-act="theme" title="Theme: ${theme === 'auto' ? 'follow Home Assistant' : theme}"><ha-icon icon="${icon}"></ha-icon></button>`;
    this._ring();
  }

  _statusOk(n) {
    const key = n.id === 'inverter' ? 'inverter_status' : n.tower ? `tower${n.tower}_status` : null;
    const s = key && this._st(key);
    return !s || !/fault|error|offline|stand/i.test(s.state);
  }

  _ring() {
    const fg = this.shadowRoot.querySelector('.ring .fg'), secs = this.shadowRoot.querySelector('.secs');
    if (!fg || !this._settings) return;
    const every = this._settings.fast_interval || 15, since = Math.max(0, (Date.now() - this._lastData) / 1000);
    if (!this._lastData) { secs.textContent = 'waiting'; fg.setAttribute('stroke-dashoffset', '56.55'); return; }
    /* Keeps counting in step with the poll interval even while the values stand still and HA sends nothing new. */
    const left = every - (since % every);
    secs.textContent = `${Math.ceil(left)} s`;
    fg.setAttribute('stroke-dashoffset', String(56.55 * (1 - left / every)));
  }

  /* ---------- rendering ---------- */
  _render() {
    if (!this._settings || !this._hass) return;
    this._renderChrome();
    const v = this._view;
    if (v === 'house' && this._houseEl && this._houseEl.isConnected) return; /* the house card keeps itself up to date */
    let html;
    if (v === 'house') html = '<div class="houseslot"></div>';
    else if (v === 'plant') html = this._plant();
    else if (v === 'emma') html = this._emma();
    else if (v === 'inverter') html = this._inverter();
    else if (v === 'alarms') { html = this._alarmsPage(); this._fetchAlarms(); }
    else html = this._tower(v.replace('tower', ''));
    this._content.innerHTML = html;
    for (const [id, h] of Object.entries(this._chartHtml)) { const el = this._content.querySelector(`.chart[data-id="${id}"]`); if (el) el.innerHTML = h; }
    for (const [id, h] of Object.entries(this._legendHtml)) { const el = this._content.querySelector(`[data-legend="${id}"]`); if (el) el.innerHTML = h; }
    this._mountFlow();
    this._mountHouse();
    this._loadCharts();
  }

  /* The house picture is the separate house card, kept as one element so it does not reload its images. */
  _mountHouse() {
    const slot = this._content.querySelector('.houseslot');
    if (!slot) return;
    if (!customElements.get('huawei-modbus-card')) { slot.innerHTML = '<div class="msg">The house card is not loaded.</div>'; return; }
    if (!this._houseEl) {
      this._houseEl = document.createElement('huawei-modbus-card');
      this._houseEl.setConfig({ show_weather: true, show_stats: true, show_mode_button: true, clickable: true });
    }
    this._houseEl.hass = this._hass;
    slot.replaceWith(this._houseEl);
  }

  /* The flow lives in one persistent element so its controls survive updates and the dots keep moving without restarting. */
  _mountFlow() {
    const slot = this._content.querySelector('.flowslot');
    if (!slot) { this._fdots = []; return; }
    slot.replaceWith(this._flowEl);
    this._rebuildFlow();
  }
  _flowNarrow() { const w = this._flowEl ? this._flowEl.clientWidth : 0; return w > 0 && w < 460; }
  _rebuildFlow() {
    this._flowEl.querySelector('.flowbody').innerHTML = this._flow();
    this._fdots = [...this._flowEl.querySelectorAll('path[data-k]')].map((path) => ({ path, k: path.dataset.k, circles: [...this._flowEl.querySelectorAll(`circle[data-k="${path.dataset.k}"]`)] }));
    this._flowFrame(this._last, true);
  }

  _kwOf(...keys) {
    for (const k of keys) { const st = this._st(k); const v = st ? parseFloat(st.state) : NaN; if (Number.isFinite(v) && v > 0) return st.attributes.unit_of_measurement === 'W' ? v / 1000 : v; }
    return null;
  }
  _maxKw(id) {
    const towers = Object.keys((this._settings.topology || {}).towers || { 1: 1 }).length;
    if (id === 'solar') return this._kwOf('inverter_rated_power', 'emma_inverter_rated_power') || 10;
    if (id === 'battery') return this._kwOf('battery_maximum_charge_power', 'tower1_maximum_charge_power') || 5 * towers;
    return 11;
  }
  /* Dot speed in drawing units per second: 5 % of the top speed at a trickle, up to 50 % at the equipment's full kW. */
  _flowSpeeds() {
    for (const m of Object.values(this._fmeta)) m.speed = 300 * (0.05 + 0.45 * Math.pow(Math.min(m.w / 1000 / this._maxKw(m.from), 1), 0.7));
  }
  _flowFrame(ts, still) {
    const dt = still || !this._last ? 0 : Math.min((ts - this._last) / 1000, 0.1);
    if (ts) this._last = ts;
    if (!this._flowEl.isConnected) return;
    for (const d of this._fdots) {
      if (!d.path.getTotalLength) continue;
      const len = d.path.getTotalLength(), m = this._fmeta[d.k];
      if (!len || !m) continue;
      const ph = ((this._phase.get(d.k) || 0) + (m.speed || 0) * dt) % len;
      this._phase.set(d.k, ph);
      d.circles.forEach((c, i) => { const pt = d.path.getPointAtLength((ph + (i * len) / d.circles.length) % len); c.setAttribute('cx', pt.x.toFixed(1)); c.setAttribute('cy', pt.y.toFixed(1)); });
    }
  }

  _stat(label, value, unit) { return `<div class="stat"><div class="n">${value}${unit ? `<small>${esc(unit)}</small>` : ''}</div><div class="t">${esc(label)}</div></div>`; }
  _rows(list) { const rows = list.filter(([, key]) => this._has(key)).map(([label, key, d]) => `<div class="row"><span>${esc(label)}</span><b>${this._f(key, d)}</b></div>`).join(''); return rows || '<div class="empty">No data from the device.</div>'; }

  _plant() {
    const s = this._settings;
    const yieldToday = this._first('inverter_energy_today', 'emma_solar_energy_today');
    const total = this._first('inverter_energy_total', 'emma_solar_energy_total');
    const cons = this._kwh('emma_consumption_today');
    const exp = this._kwh('emma_grid_export_today');
    const used = yieldToday === null ? null : Math.max(0, yieldToday - (exp || 0));
    const kpi = (icon, color, value, unit, label) => `<div class="kpi"><div class="ic" style="background:${color}"><ha-icon icon="${icon}"></ha-icon></div><div><div class="n">${value === null ? '–' : num(value, value >= 1000 ? 0 : 2)}<small>${unit}</small></div><div class="t">${label}</div></div></div>`;
    const totalMwh = total === null ? null : total / 1000;
    const kpis = `<div class="kpis">${kpi('mdi:white-balance-sunny', COLORS.solar, yieldToday, 'kWh', 'Yield today')}
      ${total === null ? '' : `<div class="kpi"><div class="ic" style="background:#f97316"><ha-icon icon="mdi:solar-power-variant"></ha-icon></div><div><div class="n">${num(totalMwh, 2)}<small>MWh</small></div><div class="t">Total yield</div></div></div>`}
      ${kpi('mdi:home-lightning-bolt', COLORS.load, cons, 'kWh', 'Consumption today')}
      ${kpi('mdi:home-battery', COLORS.soc, used, 'kWh', 'Solar used at home today')}</div>`;
    return `${kpis}<div class="two"><div class="card"><h4>Energy flow</h4><div class="flowslot"></div></div><div class="card"><h4>Environmental benefits</h4>${this._env(total)}</div></div>
      <div class="card"><h4><span>Energy</span><span class="grow"></span>${this._rangeControls()}</h4>${this._energySummary()}<div class="chart" data-id="energy"><div class="empty">Loading…</div></div><div class="legend" data-legend="energy"></div></div>`;
  }

  /* Battery with four bars, one bar per 25 %, coloured by the state of charge. */
  _batterySvg(soc) {
    const bars = soc === null ? 0 : soc <= 0 ? 0 : Math.max(1, Math.round(soc / 25));
    const rects = [0, 1, 2, 3].map((i) => `<rect x="7" y="${30 - i * 7}" width="10" height="5" rx="1" fill="currentColor" fill-opacity="${i < bars ? 1 : 0.14}"/>`).join('');
    return `<svg viewBox="0 0 24 40" width="26" height="42" aria-hidden="true"><rect x="9" y="1" width="6" height="3" rx="1" fill="currentColor"/><rect x="3.5" y="4.5" width="17" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>${rects}</svg>`;
  }

  _flow() {
    const solar = this._w('solar'), bat = this._w('battery'), grid = this._w('grid'), house = this._w('house');
    const soc = this._role('soc');
    const e = (k) => this._kwh(k);
    const kwh = (v, t) => (v === null ? '' : `${fmtEnergy(v)} ${t}`);
    /* A narrow card (a phone) gets a taller drawing, so the texts of the four parts do not run into each other. */
    const narrow = this._flowNarrow();
    const G = narrow
      ? { H: 700, C: [300, 290], solar: [300, 60], house: [300, 580], grid: [70, 290], battery: [530, 290] }
      : { H: 320, C: [300, 125], solar: [300, 40], house: [300, 235], grid: [60, 125], battery: [540, 125] };
    const N = [
      { id: 'solar', x: G.solar[0], y: G.solar[1], pos: 'right', icon: 'mdi:solar-power-variant', color: COLORS.solar, label: 'Solar', v: solar, show: this._has('emma_solar_power', 'inverter_dc_power') || solar !== null,
        x2: kwh(this._first('inverter_energy_today', 'emma_solar_energy_today'), 'today') },
      { id: 'battery', x: G.battery[0], y: G.battery[1], pos: 'below', svg: this._batterySvg(soc), color: soc === null ? COLORS.battery : soc >= 60 ? '#22c55e' : soc >= 20 ? '#eab308' : '#ef4444', label: bat > 0 ? 'Charging' : bat < 0 ? 'Discharging' : 'Battery',
        v: bat === null ? null : Math.abs(bat), show: bat !== null, soc: soc === null ? '' : `${num(soc, 0)} %`, x2: bat < 0 ? kwh(e('emma_battery_discharge_today'), 'out today') : kwh(e('emma_battery_charge_today'), 'in today') },
      { id: 'grid', x: G.grid[0], y: G.grid[1], pos: 'below', icon: 'mdi:transmission-tower', color: COLORS.grid, label: grid > 0 ? 'Importing' : grid < 0 ? 'Exporting' : 'Grid', v: grid === null ? null : Math.abs(grid), show: grid !== null,
        x2: [kwh(e('emma_grid_import_today'), 'imported'), kwh(e('emma_grid_export_today'), 'exported')] },
      { id: 'house', x: G.house[0], y: G.house[1], pos: 'right', icon: 'mdi:home-lightning-bolt', color: COLORS.load, label: 'Home', v: house, show: house !== null, x2: kwh(e('emma_consumption_today'), 'today') },
    ].filter((n) => n.show);
    /* Who feeds whom. Sources: solar, battery discharge, grid import. Sinks: home, battery charge, grid export.
       The home takes from solar first, then battery, then grid. Grid and battery never feed each other both ways at once. */
    const src = { solar: Math.max(solar || 0, 0), battery: Math.max(-(bat || 0), 0), grid: Math.max(grid || 0, 0) };
    const sink = { house: Math.max(house || 0, 0), battery: Math.max(bat || 0, 0), grid: Math.max(-(grid || 0), 0) };
    const f = {};
    const take = (to, from) => { if (from === to) return; const a = Math.min(sink[to], src[from]); if (a > 0) { f[`${from}>${to}`] = a; sink[to] -= a; src[from] -= a; } };
    for (const to of ['house', 'battery', 'grid']) for (const from of ['solar', 'battery', 'grid']) take(to, from);
    /* Every line runs in to the centre and turns out to its target with a rounded corner. */
    const C = G.C, R = 34, GAP = 30, pos = { solar: G.solar, house: G.house, grid: G.grid, battery: G.battery };
    const unit = (id) => { const d = [pos[id][0] - C[0], pos[id][1] - C[1]]; const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; };
    const edge = (id) => { const u = unit(id); return [pos[id][0] - u[0] * GAP, pos[id][1] - u[1] * GAP]; };
    const route = (from, to) => {
      const a = edge(from), b = edge(to), ua = unit(from), ub = unit(to);
      if (ua[0] + ub[0] === 0 && ua[1] + ub[1] === 0) return `M${a[0]},${a[1]} L${b[0]},${b[1]}`;
      const p1 = [C[0] + ua[0] * R, C[1] + ua[1] * R], p2 = [C[0] + ub[0] * R, C[1] + ub[1] * R];
      return `M${a[0]},${a[1]} L${p1[0]},${p1[1]} Q${C[0]},${C[1]} ${p2[0]},${p2[1]} L${b[0]},${b[1]}`;
    };
    const has = (id) => N.some((n) => n.id === id);
    const color = { solar: COLORS.solar, battery: COLORS.battery, grid: COLORS.grid };
    const base = Object.keys(pos).filter(has).map((id) => { const a = edge(id); return `<path class="link" d="M${C[0]},${C[1]} L${a[0]},${a[1]}"/>`; }).join('');
    this._fmeta = {};
    const active = Object.entries(f).filter(([k]) => k.split('>').every(has)).map(([k, w]) => {
      const [from, to] = k.split('>'), d = route(from, to), c = color[from];
      this._fmeta[k] = { from, w, speed: 0 };
      const dots = [0, 1, 2, 3, 4].map(() => `<circle class="dot" data-k="${k}" r="3.2" cx="-20" cy="-20" fill="${c}" style="color:${c}"/>`).join('');
      return `<path class="link on" data-k="${k}" d="${d}" style="stroke:${c};color:${c}"/>${dots}`;
    }).join('');
    this._flowSpeeds();
    const tipRows = {
      solar: [['Today', this._first('inverter_energy_today', 'emma_solar_energy_today'), 'kWh'], ['Peak today', this._kwOf('inverter_peak_power_today'), 'kW']],
      battery: [['Charged today', e('emma_battery_charge_today'), 'kWh'], ['Discharged today', e('emma_battery_discharge_today'), 'kWh']],
      grid: [['Imported today', e('emma_grid_import_today'), 'kWh'], ['Exported today', e('emma_grid_export_today'), 'kWh']],
      house: [['Consumed today', e('emma_consumption_today'), 'kWh'], ['This month', e('emma_consumption_month'), 'kWh']],
    };
    const nodes = N.map((n) => `<button class="fn ${n.pos}" data-pop="${n.id}" style="left:${n.x / 6}%;top:${n.y / (G.H / 100)}%;--c:${n.color}"><span class="c">${n.svg || `<ha-icon icon="${n.icon}"></ha-icon>`}</span>
      <span class="txt"><span class="v">${n.v === null ? '–' : powerParts(n.v)[0]} <small>${n.v === null ? 'W' : powerParts(n.v)[1]}${n.soc ? ` | ${n.soc}` : ''}</small></span><span class="l">${n.label}</span>${[].concat(n.x2).filter(Boolean).map((t) => `<span class="x">${t}</span>`).join('')}</span>
      <span class="tip"><b>${n.id[0].toUpperCase() + n.id.slice(1)}</b>${tipRows[n.id].filter((r) => r[1] !== null).map((r) => `<div><span>${r[0]}</span><b>${r[2] === 'kW' ? fmtPower(r[1] * 1000) : fmtEnergy(r[1])}</b></div>`).join('')}<div style="opacity:.7"><span>Click for details</span></div></span></button>`).join('');
    return `<div class="flow${narrow ? ' narrow' : ''}" style="aspect-ratio:600/${G.H}"><svg viewBox="0 0 600 ${G.H}">${base}${active}</svg>${nodes}</div>`;
  }

  _env(total) {
    const s = this._settings;
    if (total === null) return '<div class="empty">No yield data.</div>';
    const co2 = total * s.co2_kg_per_kwh;
    const tile = (img, v, u, l) => `<div class="t"><img src="${BASE}/img/impact/${img}.webp" alt=""><div class="n">${num(v, 0)}</div><div class="u">${u}</div><div class="l">${l}</div></div>`;
    return `<div class="env">${tile('coal', total * s.coal_kg_per_kwh, 'kg', 'Coal saved')}${tile('co2', co2, 'kg', 'CO₂ avoided')}${tile('gas', total * s.gas_m3_per_kwh, 'm³', 'Natural gas')}${tile('oil', total * s.oil_l_per_kwh, 'litres', 'Oil saved')}${tile('tree', co2 / s.co2_kg_per_tree_year, 'trees', 'Trees, one year')}</div>
      <div class="note">Based on ${num(total, 0)} kWh produced in total. Factors: ${s.co2_kg_per_kwh} kg CO₂ and ${s.coal_kg_per_kwh} kg coal per kWh, ${s.co2_kg_per_tree_year} kg CO₂ per tree and year. Gas and oil are estimates.</div>`;
  }

  _rangeControls() {
    const r = this._range, d = this._date;
    const label = r === 'day' ? d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }) : r === 'month' ? d.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' }) : r === 'year' ? String(d.getFullYear()) : 'Since start';
    const seg = ['day', 'month', 'year', 'lifetime'].map((x) => `<button class="${x === r ? 'on' : ''}" data-range="${x}">${{ day: 'Day', month: 'Month', year: 'Year', lifetime: 'Lifetime' }[x]}</button>`).join('');
    const nav = r === 'lifetime' ? '' : `<span class="calhost"><span class="nav"><button data-step="-1"><ha-icon icon="mdi:chevron-left"></ha-icon></button><button class="dl" data-act="cal" title="Pick a date">${label}</button><button data-step="1"><ha-icon icon="mdi:chevron-right"></ha-icon></button></span>${this._cal ? this._calendar() : ''}</span>`;
    return `<span class="seg">${seg}</span>${nav}`;
  }

  /* A small calendar under the date: days for Day, months for Month, years for Year. */
  _calendar() {
    const r = this._range, c = this._cal, now = new Date(), sel = this._date;
    const mn = (i) => new Date(2000, i, 1).toLocaleDateString(LOCALE, { month: 'short' });
    const arrows = (a, b) => `<button data-cal="nav" data-v="${-a}"><ha-icon icon="mdi:chevron-double-left"></ha-icon></button>${b ? `<button data-cal="nav" data-v="${-b}"><ha-icon icon="mdi:chevron-left"></ha-icon></button>` : ''}`;
    let head, body;
    if (r === 'day') {
      const first = new Date(c.y, c.m, 1), lead = (first.getDay() + 6) % 7, days = new Date(c.y, c.m + 1, 0).getDate();
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = new Date(c.y, c.m, 1 - lead + i), out = d.getMonth() !== c.m, fut = d > now;
        const cls = `d${out ? ' out' : ''}${+startOfDay(d) === +startOfDay(now) ? ' now' : ''}${+startOfDay(d) === +sel ? ' sel' : ''}`;
        cells.push(`<button class="${cls}" ${fut ? 'disabled' : `data-cal="pick" data-v="${d.getFullYear()}-${d.getMonth()}-${d.getDate()}"`}>${d.getDate()}</button>`);
        if (i % 7 === 6 && i >= lead + days - 1) break;
      }
      const wd = Array.from({ length: 7 }, (_, i) => `<div class="wd">${new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE, { weekday: 'short' }).slice(0, 2)}</div>`).join('');
      head = `<div class="ch"><div>${arrows(12, 1)}</div><b>${new Date(c.y, c.m, 1).toLocaleDateString(LOCALE, { month: 'short', year: 'numeric' })}</b><div><button data-cal="nav" data-v="1"><ha-icon icon="mdi:chevron-right"></ha-icon></button><button data-cal="nav" data-v="12"><ha-icon icon="mdi:chevron-double-right"></ha-icon></button></div></div>`;
      body = `<div class="g">${wd}${cells.join('')}</div>`;
    } else if (r === 'month') {
      head = `<div class="ch"><div>${arrows(12, 0)}</div><b>${c.y}</b><div><button data-cal="nav" data-v="12"><ha-icon icon="mdi:chevron-double-right"></ha-icon></button></div></div>`;
      body = `<div class="g c3">${Array.from({ length: 12 }, (_, i) => { const d = new Date(c.y, i, 1), fut = d > now; return `<button class="d${sel.getFullYear() === c.y && sel.getMonth() === i ? ' sel' : ''}${now.getFullYear() === c.y && now.getMonth() === i ? ' now' : ''}" ${fut ? 'disabled' : `data-cal="pick" data-v="${c.y}-${i}-1"`}>${mn(i)}</button>`; }).join('')}</div>`;
    } else {
      const y0 = c.y - (c.y % 12);
      head = `<div class="ch"><div>${arrows(12, 0)}</div><b>${y0} – ${y0 + 11}</b><div><button data-cal="nav" data-v="12"><ha-icon icon="mdi:chevron-double-right"></ha-icon></button></div></div>`;
      body = `<div class="g c3">${Array.from({ length: 12 }, (_, i) => { const y = y0 + i, fut = y > now.getFullYear(); return `<button class="d${sel.getFullYear() === y ? ' sel' : ''}${now.getFullYear() === y ? ' now' : ''}" ${fut ? 'disabled' : `data-cal="pick" data-v="${y}-0-1"`}>${y}</button>`; }).join('')}</div>`;
    }
    return `<div class="calwrap">${head}${body}<button class="today" data-cal="today">${r === 'day' ? 'Today' : r === 'month' ? 'This month' : 'This year'}</button></div>`;
  }

  _calClick(t) {
    const a = t.dataset.cal;
    if (a === 'nav') {
      const v = +t.dataset.v, c = this._cal;
      if (this._range === 'day') { const d = new Date(c.y, c.m + v, 1); this._cal = { y: d.getFullYear(), m: d.getMonth() }; } else this._cal = { y: c.y + v, m: c.m };
      this._render();
      return;
    }
    let d;
    if (a === 'today') d = new Date(); else { const [y, m, dd] = t.dataset.v.split('-').map(Number); d = new Date(y, m, dd); }
    d = startOfDay(d); if (d > new Date()) return;
    if (this._range === 'month') d = new Date(d.getFullYear(), d.getMonth(), 1); else if (this._range === 'year') d = new Date(d.getFullYear(), 0, 1);
    this._date = d; this._cal = null; this._signature = null; this._render();
  }

  _energySummary() {
    if (this._range !== 'day' || +this._date !== +startOfDay(new Date())) return '';
    const parts = [['Yield', this._first('inverter_energy_today', 'emma_solar_energy_today')], ['Consumption', this._kwh('emma_consumption_today')], ['Bought', this._kwh('emma_grid_import_today')], ['Sold', this._kwh('emma_grid_export_today')]];
    return `<div class="sumrow">${parts.filter((p) => p[1] !== null).map((p) => `<span>${p[0]}<b>${num(p[1], 2)} kWh</b></span>`).join('')}</div>`;
  }

  _emma() {
    const grid = [['Grid power', 'emma_grid_power'], ['Solar power', 'emma_solar_power'], ['Home power', 'emma_house_power'], ['Battery power', 'emma_battery_power'], ['Battery level', 'emma_battery_soc'], ['Backup level', 'emma_backup_soc']];
    const energy = [['Solar today', 'emma_solar_energy_today'], ['Consumption today', 'emma_consumption_today'], ['Bought today', 'emma_grid_import_today'], ['Sold today', 'emma_grid_export_today'], ['Battery charged today', 'emma_battery_charge_today'], ['Battery discharged today', 'emma_battery_discharge_today'], ['Bought this month', 'emma_grid_import_month'], ['Sold this month', 'emma_grid_export_month'], ['Bought total', 'emma_grid_import_total'], ['Sold total', 'emma_grid_export_total']];
    const meter = [['Power phase 1', 'meter_power_l1'], ['Power phase 2', 'meter_power_l2'], ['Power phase 3', 'meter_power_l3'], ['Voltage phase 1', 'meter_voltage_l1'], ['Voltage phase 2', 'meter_voltage_l2'], ['Voltage phase 3', 'meter_voltage_l3'], ['Current phase 1', 'meter_current_l1'], ['Current phase 2', 'meter_current_l2'], ['Current phase 3', 'meter_current_l3'], ['Power factor', 'meter_power_factor'], ['Imported total', 'meter_energy_import_total'], ['Exported total', 'meter_energy_export_total']];
    return `<div class="card"><h4>Live values</h4><div class="grid">${this._rows(grid)}</div></div><div class="card"><h4>Energy</h4><div class="grid">${this._rows(energy)}</div></div><div class="card"><h4>Meter</h4><div class="grid">${this._rows(meter)}</div></div>`;
  }

  _inverter() {
    const n = (this._settings.topology || {}).pv_strings || 0;
    const strings = Array.from({ length: n }, (_, i) => i + 1).map((i) => `<tr><td>PV${i}</td><td>${this._f(`inverter_pv${i}_voltage`)}</td><td>${this._f(`inverter_pv${i}_current`)}</td><td>${this._f(`inverter_pv${i}_power`)}</td></tr>`).join('');
    const status = this._st('inverter_status');
    const top = [['AC power', 'inverter_ac_power'], ['DC input power', 'inverter_dc_power'], ['Yield today', 'inverter_energy_today'], ['Yield total', 'inverter_energy_total'], ['Peak power today', 'inverter_peak_power_today'], ['Efficiency', 'inverter_efficiency']];
    const out = [['Reactive power', 'inverter_reactive_power'], ['Power factor', 'inverter_power_factor'], ['Grid frequency', 'inverter_frequency'], ['Voltage phase A', 'inverter_voltage_l1'], ['Voltage phase B', 'inverter_voltage_l2'], ['Voltage phase C', 'inverter_voltage_l3'], ['Current phase A', 'inverter_current_l1'], ['Current phase B', 'inverter_current_l2'], ['Current phase C', 'inverter_current_l3']];
    const info = [['Internal temperature', 'inverter_temperature'], ['Insulation resistance', 'inverter_insulation_resistance'], ['Startup time', 'inverter_startup_time'], ['Shutdown time', 'inverter_shutdown_time'], ['Model', 'inverter_model'], ['Serial number', 'inverter_serial_number'], ['Firmware', 'inverter_firmware']];
    return `<div class="card"><h4><span>Inverter</span><span class="grow"></span><span class="pill"><b>${status ? esc((((this._settings.states || {}).inverter_status) || {})[status.state] || status.state) : '–'}</b></span></h4><div class="stats">${top.filter(([, k]) => this._has(k)).map(([l, k]) => this._stat(l, this._f(k))).join('')}</div></div>
      <div class="card"><h4>PV strings</h4><div class="scroll"><table><tr><th>String</th><th>Input voltage</th><th>Input current</th><th>Power</th></tr>${strings}</table></div></div>
      <div class="card"><h4><span>Power, last 24 hours</span></h4><div class="chart" data-id="inv"><div class="empty">Loading…</div></div><div class="legend" data-legend="inv"></div></div>
      <div class="two"><div class="card"><h4>Grid output</h4><div class="grid">${this._rows(out)}</div></div><div class="card"><h4>Device</h4><div class="grid">${this._rows(info)}</div></div></div>`;
  }

  /* Time to full / empty (calculated by the integration): clock time follows HA's time zone or the option. */
  _batteryEstimate() {
    const st = this._st('battery_flow_state'), usable = this._n('battery_usable_level');
    if (!st || usable === null) return null;
    const flow = Number(st.attributes.raw_value ?? 0), avg = this._n('battery_power_avg') || 0, mins = this._n('battery_time_to_limit');
    const ex = (this._st('battery_time_to_limit') || { attributes: {} }).attributes;
    const lo = this._n('battery_discharge_cutoff_soc'), hi = this._n('battery_charge_cutoff_soc');
    return { flow, avg, mins, usable, lo, hi, ex, soc: this._n('battery_soc') };
  }
  _dur(mins) {
    if (mins === null || mins === undefined) return T('calculating…');
    if (mins > 2880) return T('more than 48 h');
    const h = Math.floor(mins / 60), m = Math.round(mins % 60);
    return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
  }
  _clock(mins) {
    if (mins === null || mins === undefined || mins > 2880) return '';
    const tz = this._settings.time_zone || undefined, d = new Date(Date.now() + mins * 60000);
    let t;
    try { t = d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', timeZone: tz }); } catch (e) { t = d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }); }
    const day = (x) => { try { return x.toLocaleDateString('en-CA', { timeZone: tz }); } catch (e) { return x.toLocaleDateString('en-CA'); } };
    return `${T(day(d) === day(new Date()) ? 'about' : 'tomorrow, about')} ${t}`;
  }
  _batteryHero() {
    const e = this._batteryEstimate();
    if (!e) return `<div class="bt" style="--c:${COLORS.neutral}"><div><span class="chip">Battery estimate</span><div class="big">Waiting for data</div><div class="sub">The estimate sensors are not available yet. Restart Home Assistant after updating the integration, then wait about a minute.</div></div></div>`;
    const col = e.flow === 1 ? COLORS.soc : e.flow === 2 ? COLORS.battery : COLORS.neutral;
    const label = e.flow === 1 ? 'Charging' : e.flow === 2 ? 'Discharging' : 'Idle';
    const ar = e.flow === 1 ? '<path class="ar" d="M5 13l5-5 5 5M5 8l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      : e.flow === 2 ? '<path class="ar" d="M5 7l5 5 5-5M5 12l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M5 10h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    const what = T(e.flow === 1 ? 'until full' : 'until empty');
    const big = e.flow === 0 ? 'Standing by' : this._dur(e.mins);
    const sub = e.flow === 0 ? 'The battery is neither charging nor discharging.' : `${what}${this._clock(e.mins) ? ` · ${this._clock(e.mins)}` : ''}`;
    const lim = e.flow === 0 || !e.ex.power_used_w ? '–' : fmtPower(e.ex.power_used_w);
    const kwh = e.ex.energy_to_target_kwh;
    return `<div class="bt" style="--c:${col}"><div>
      <span class="chip"><svg viewBox="0 0 20 20">${ar}</svg>${T(label)} · ${fmtPower(Math.abs(e.avg))} (${Math.round((e.ex.window_s || 60) / 60 * 10) / 10} ${T('min average')})</span>
      <div class="big">${esc(big)}</div><div class="sub">${esc(sub)}</div></div>
      <div><div class="bar"><i style="width:${num(e.usable, 1)}%"></i></div>
      <div class="scale"><span>0 % · ${e.lo === null ? '–' : num(e.lo, 0)} % ${T('level')}</span><span>${num(e.usable, 0)} % ${T('usable')}</span><span>100 % · ${e.hi === null ? '–' : num(e.hi, 0)} % ${T('level')}</span></div>
      <div class="mini"><div><b>${e.soc === null ? '–' : num(e.soc, 1)} %</b>Raw level</div><div><b>${kwh === undefined ? '–' : `${num(kwh, 2)} kWh`}</b>Left to ${e.flow === 1 ? 'fill' : 'use'}</div><div><b>${lim}</b>Power used</div></div></div></div>`;
  }
  /* ---------- alarms ---------- */
  _fetchAlarms(force) {
    if (!this._hass || (!force && Date.now() - (this._alarmsAt || 0) < 5000)) return;
    this._alarmsAt = Date.now();
    this._hass.callWS({ type: `${DOMAIN}/alarm_log` }).then((r) => {
      this._alarmLog = r;
      this._renderChrome();
      if (this._view === 'alarms') { this._signature = null; this._render(); }
    }).catch(() => { /* keep what we have */ });
  }

  /* Colour of the Alarms menu dot: green (steady) = nothing active or everything checked, yellow (blinking) = warnings, red (blinking) = alarms. */
  _alarmDot() {
    const open = ((this._alarmLog && this._alarmLog.events) || []).filter((e) => e.off === null && e.ack === null);
    if (!open.length) return '';
    return open.some((e) => e.type === 'Alarm') ? ' blink bad' : ' blink warn';
  }

  _alarmsPage() {
    const log = this._alarmLog || {};
    const events = log.events || [], signals = log.signals || [];
    const tz = this._settings.time_zone || undefined;
    const MON = this._lang === 'da' ? ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fmt = (t) => {
      if (!t) return '–';
      const d = new Date(t * 1000);
      let o;
      try { o = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).formatToParts(d); } catch (e) { o = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d); }
      const g = (k) => (o.find((p) => p.type === k) || {}).value;
      return `${g('day')} ${MON[+g('month') - 1]}, ${g('hour')}:${g('minute')}`;
    };
    const dur = (a, b) => {
      const sec = Math.max(0, Math.round((b || Date.now() / 1000) - a)), h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
      return h ? `${h} h ${String(m).padStart(2, '0')} min` : m ? `${m} min` : `${sec} s`;
    };
    const tags = (type) => `<span class="atag">${esc(T(type))}</span>`;
    const open = events.filter((e) => e.off === null).sort((a, b) => b.on - a.on);
    const unchecked = events.filter((e) => e.ack === null).length;
    const act = (e) => (e.ack === null ? `<button class="chk" data-ack="${e.id}">${esc(T('Check'))}</button>` : `${esc(T('Checked'))} ${esc(fmt(e.ack))}`);
    const names = (type) => { const l = open.filter((e) => e.type === type).map((e) => e.text || e.key); return !l.length ? T('None') : l.length <= 2 ? l.join(', ') : `${l.length} ${T(type === 'Alarm' ? 'alarms' : 'warnings')}`; };
    const st = this._st('inverter_status');
    const stText = st ? ((((this._settings.states || {}).inverter_status) || {})[st.state] || st.state) : '–';
    const tile = (color, icon, big, small) => `<div class="atile"><div class="ic" style="background:${color}"><ha-icon icon="${icon}"></ha-icon></div><div><b>${esc(big)}</b><small>${esc(T(small))}</small></div></div>`;
    const tiles = `<div class="atiles">${tile('#ef4444', 'mdi:alert', names('Alarm'), 'Active alarms')}${tile('#f97316', 'mdi:alert-outline', names('Warning'), 'Active warnings')}${tile('#8b5cf6', 'mdi:solar-power', stText, 'Status')}</div>`;
    const activeRows = open.map((e) => `<div class="arow act${e.type === 'Alarm' ? '' : ' w'}"><div class="m"><div class="t">${esc(e.text || e.key)}${tags(e.type)}</div><div class="s">${esc(T('since'))} ${esc(fmt(e.on))}</div></div><div class="r">${act(e)}<span class="onoff on${e.type === 'Alarm' ? '' : ' w'}"><i></i>${esc(T('On'))}</span></div></div>`).join('');
    const active = `<div class="card"><h4><span>${esc(T('Active alarms and warnings'))}</span><span class="grow"></span>${unchecked ? `<button class="chk all" data-ackall="1">${esc(T('Check all'))}</button>` : ''}</h4>
      ${open.length ? `<div class="alist">${activeRows}</div>` : `<div class="okline"><i></i>${esc(T('No active alarms or warnings'))}</div>`}
      <div class="note">${esc(T('Check only marks an entry as seen in Home Assistant. Nothing is written to the inverter.'))}</div></div>`;
    const histRows = events.map((e) => `<div class="arow"><div class="m"><div class="t">${esc(e.text || e.key)}${tags(e.type)}</div><div class="s">${esc(fmt(e.on))} – ${e.off === null ? esc(T('Still active')) : `${esc(fmt(e.off))} · ${esc(dur(e.on, e.off))}`}</div></div><div class="r">${act(e)}</div></div>`).join('');
    const hist = `<div class="card"><h4><span>${esc(T('Alarm history'))}</span><span class="grow"></span><span class="cnt">${events.length}</span></h4>${events.length ? `<div class="alist">${histRows}</div>` : `<div class="empty">${esc(T('No alarms have been recorded yet.'))}</div>`}</div>`;
    const last = {};
    for (const e of events) if (!last[e.key] || e.on > last[e.key].on) last[e.key] = e;
    const sigRows = signals.map((g) => { const e = last[g.key], on = e && e.off === null; return { g, e, on }; })
      .sort((a, b) => (b.on - a.on) || (a.g.type === b.g.type ? a.g.text.localeCompare(b.g.text) : a.g.type === 'Alarm' ? -1 : 1))
      .map(({ g, e, on }) => `<div class="arow"><div class="m"><div class="t">${esc(g.text)}${g.code ? `<span class="atag">#${g.code}</span>` : ''}${tags(g.type)}</div><div class="s">${on ? `${esc(T('since'))} ${esc(fmt(e.on))}` : e ? `${esc(T('last alarm'))} ${esc(fmt(e.on))}` : esc(T('never logged'))}</div></div><div class="r"><span class="onoff${on ? ` on${g.type === 'Alarm' ? '' : ' w'}` : ''}"><i></i>${esc(T(on ? 'On' : 'Off'))}</span></div></div>`).join('');
    const sig = `<div class="card"><h4><span>${esc(T('All monitored signals'))}</span><span class="grow"></span><span class="cnt">${signals.length}</span></h4><div class="alist">${sigRows}</div></div>`;
    return `<div class="alarms">${tiles}${active}${hist}${sig}</div>`;
  }

  _tower(t) {
    const top = this._settings.topology || {}, mods = (top.towers || {})[t] || 0;
    const p = `tower${t}_`;
    const soc = this._n(`${p}soc`), power = this._n(`${p}power`);
    const rows = Array.from({ length: mods }, (_, i) => i + 1).map((m) => {
      const k = `${p}module${m}_`, ms = this._n(`${k}soc`), mp = this._n(`${k}power`);
      return `<div class="mod" style="--soc:${COLORS.soc}" title="Module ${m}"><div class="fill" style="width:${ms === null ? 0 : ms}%"></div><div class="a">${ms === null ? '–' : num(ms, 1)}<small>% SOC</small></div><div class="b">${mp === null ? '–' : fmtPower(mp)}<small>${mp === null ? 'charge / discharge' : mp < 0 ? 'discharging' : mp > 0 ? 'charging' : 'idle'}</small></div></div>`;
    }).reverse().join('');
    const head = `<div class="head"><span>Battery ${t}</span><b>${soc === null ? '–' : `${num(soc, 1)} %`} · ${power === null ? '–' : fmtPower(power)}</b></div>`;
    const est = this._batteryEstimate(), tile = this._stat(!est ? 'Time to full / empty' : est.flow === 0 ? 'Idle' : est.flow === 1 ? 'Time until full' : 'Time until empty', !est || est.flow === 0 ? '–' : this._dur(est.mins));
    const stats = [['Status', `${p}status`], ['Rated capacity', 'battery_rated_capacity'], ['Charged today', `${p}charge_today`], ['Discharged today', `${p}discharge_today`], ['Bus voltage', `${p}bus_voltage`], ['Bus current', `${p}bus_current`], ['Temperature', `${p}temperature`]];
    const totals = [['Total charged', `${p}charge_total`], ['Total discharged', `${p}discharge_total`], ['State of health', `${p}soh`], ['Max charge power', 'battery_maximum_charge_power'], ['Max discharge power', 'battery_maximum_discharge_power'], ['End-of-charge level', 'battery_charge_cutoff_soc'], ['End-of-discharge level', 'battery_discharge_cutoff_soc'], ['Software version', `${p}software_version`]];
    const table = Array.from({ length: mods }, (_, i) => i + 1).map((m) => { const k = `${p}module${m}_`; return `<tr><td>Module ${m}</td><td>${this._f(`${k}status`)}</td><td>${this._f(`${k}power`)}</td><td>${this._f(`${k}voltage`)}</td><td>${this._f(`${k}temp_max`)}</td><td>${this._f(`${k}temp_min`)}</td><td>${this._f(`${k}discharge_total`)}</td><td>${this._f(`${k}soc`)}</td></tr>`; }).join('');
    return `${Number(t) === 1 ? this._batteryHero() : ''}<div class="bat"><div class="card"><h4>Battery stack</h4><div class="stack">${head}${rows}</div></div>
      <div style="display:flex;flex-direction:column;gap:16px;min-width:0"><div class="card"><h4>Real-time data</h4><div class="stats">${tile}${stats.filter(([, k]) => this._has(k)).map(([l, k]) => this._stat(l, this._f(k))).join('')}</div></div>
      <div class="card"><h4><span>State of charge and power</span><span class="grow"></span><span class="seg"><button class="${this._range === 'day' ? 'on' : ''}" data-range="day">24 h</button><button class="${this._range === 'month' ? 'on' : ''}" data-range="month">7 days</button></span></h4><div class="chart" data-id="bat${t}"><div class="empty">Loading…</div></div><div class="legend" data-legend="bat${t}"></div></div></div></div>
      <div class="card"><h4>Battery modules</h4><div class="scroll"><table><tr><th>Module</th><th>Status</th><th>Power</th><th>Voltage</th><th>Highest temp.</th><th>Lowest temp.</th><th>Total discharged</th><th>SOC</th></tr>${table}</table></div></div>
      <div class="card"><h4>Totals</h4><div class="grid">${this._rows(totals)}</div></div>`;
  }

  /* ---------- clicks, popups ---------- */
  _click(ev) {
    if (this._cal && !ev.target.closest('.calhost')) { this._cal = null; this._render(); }
    const t = ev.target.closest('[data-view],[data-ack],[data-ackall],[data-range],[data-step],[data-act],[data-pop],[data-cal],[data-lg],.x');
    if (!t) return;
    if (t.dataset.cal) { this._calClick(t); return; }
    if (t.dataset.ack || t.dataset.ackall) {
      /* "Check" only marks the entry as seen in Home Assistant; nothing is written to the inverter. */
      this._hass.callService(DOMAIN, 'acknowledge_alarms', t.dataset.ack ? { id: +t.dataset.ack } : {}).then(() => this._fetchAlarms(true));
      return;
    }
    if (t.dataset.lg) { const k = t.dataset.lg; if (this._hidden.has(k)) this._hidden.delete(k); else this._hidden.add(k); this._draw('energy', this._content, null, 'day'); return; }
    if (t.dataset.act === 'cal') { const d = this._date; this._cal = this._cal ? null : { y: d.getFullYear(), m: d.getMonth() }; this._render(); return; }
    if (t.dataset.view) { this._view = t.dataset.view; this._range = this._view.startsWith('tower') ? 'day' : this._range; this._signature = null; this._render(); }
    else if (t.dataset.range) { this._range = t.dataset.range; this._signature = null; this._render(); }
    else if (t.dataset.step) this._step(+t.dataset.step);
    else if (t.dataset.act === 'theme') this._cycleTheme();
    else if (t.dataset.pop) this._open(t.dataset.pop);
  }

  _step(dir) {
    const d = new Date(this._date);
    if (this._range === 'day') d.setDate(d.getDate() + dir); else if (this._range === 'month') d.setMonth(d.getMonth() + dir); else d.setFullYear(d.getFullYear() + dir);
    if (d > new Date()) return;
    this._date = d; this._signature = null; this._render();
  }

  _open(role) {
    const e = (k) => this._kwh(k), f = (k, d) => this._f(k, d);
    const defs = {
      solar: { title: 'Solar', color: COLORS.solar, chart: ['solar'], stats: [['Power now', this._kw(this._w('solar'))], ['Yield today', f('inverter_energy_today')], ['Peak power today', f('inverter_peak_power_today')], ['Yield this month', f('emma_solar_energy_month')], ['Yield this year', f('emma_solar_energy_year')], ['Yield total', f('inverter_energy_total')], ['PV1 power', f('inverter_pv1_power')], ['PV2 power', f('inverter_pv2_power')]] },
      battery: { title: 'Battery', color: COLORS.battery, chart: ['soc', 'battery'], stats: [['Level', f('emma_battery_soc', 0)], ['Power now', this._kw(this._w('battery'))], ['Charged today', f('emma_battery_charge_today')], ['Discharged today', f('emma_battery_discharge_today')], ['Charged total', f('emma_battery_charge_total')], ['Discharged total', f('emma_battery_discharge_total')], ['Capacity', f('emma_battery_rated_capacity')], ['Temperature', f('tower1_temperature')]] },
      grid: { title: 'Grid', color: COLORS.grid, chart: ['grid'], stats: [['Power now', this._kw(this._w('grid'))], ['Bought today', f('emma_grid_import_today')], ['Sold today', f('emma_grid_export_today')], ['Bought this month', f('emma_grid_import_month')], ['Sold this month', f('emma_grid_export_month')], ['Bought total', f('emma_grid_import_total')], ['Sold total', f('emma_grid_export_total')], ['Voltage L1', f('meter_voltage_l1')]] },
      house: { title: 'Home', color: COLORS.load, chart: ['house'], stats: [['Power now', this._kw(this._w('house'))], ['Consumed today', f('emma_consumption_today')], ['This month', f('emma_consumption_month')], ['This year', f('emma_consumption_year')], ['Total', f('emma_consumption_total')]] },
    };
    void e;
    const d = defs[role]; if (!d) return;
    const stats = d.stats.filter((s) => s[1] !== '–').map((s) => this._stat(s[0], s[1])).join('');
    this._dialog.innerHTML = `<div class="sheet"><div class="bar"><h2 style="color:${d.color}">${d.title}</h2><button class="x" aria-label="Close">✕</button></div><div class="stats">${stats}</div><h4 style="margin:16px 0 8px;font-size:15px">Last 24 hours</h4><div class="chart" data-id="pop"><div class="empty">Loading…</div></div><div class="legend" data-legend="pop"></div></div>`;
    this._popup = role;
    if (!this._dialog.open) this._dialog.showModal();
    this._draw('pop', this._dialog, d.chart.map((r) => ({ role: r })), 'day');
  }

  /* ---------- charts ---------- */
  _loadCharts() {
    const v = this._view;
    if (v === 'plant') this._draw('energy', this._content, null, this._range);
    else if (v === 'inverter') this._draw('inv', this._content, [{ role: 'solar' }, { key: 'inverter_ac_power', name: 'AC power', color: COLORS.load }], 'day');
    else if (v.startsWith('tower')) {
      const t = v.replace('tower', '');
      this._draw(`bat${t}`, this._content, [{ key: `tower${t}_soc`, name: 'State of charge', color: COLORS.soc, axis: 'r' }, { key: `tower${t}_power`, name: 'Power', color: COLORS.battery, scale: 0.001 }], this._range === 'month' ? 'week' : 'day');
    }
  }

  _redrawCharts() { for (const id of Object.keys(this._chartHtml)) delete this._chartHtml[id]; this._legendHtml = {}; this._cache.clear(); this._render(); }

  _series(def) {
    const S = this._settings;
    if (def.role) {
      const id = S.entities[def.role];
      const meta = { solar: ['Solar', COLORS.solar], battery: ['Battery', COLORS.battery], grid: ['Grid', COLORS.grid], house: ['Home', COLORS.load], soc: ['Battery level', COLORS.soc] }[def.role];
      return { id, role: def.role, name: meta[0], color: meta[1], axis: def.role === 'soc' ? 'r' : 'l', scale: def.role === 'soc' ? 1 : 0.001 };
    }
    return { id: this._id(def.key), name: def.name, color: def.color, axis: def.axis || 'l', scale: def.scale === undefined ? 0.001 : def.scale };
  }

  async _draw(id, root, defs, range) {
    const box = root.querySelector(`.chart[data-id="${id}"]`); if (!box) return;
    try {
      let html, legend;
      if (id === 'energy') {
        if (range === 'day') defs = [{ role: 'solar' }, { role: 'house' }, { role: 'soc' }, { role: 'battery' }];
        else { const r = await this._bars(range); html = r.html; legend = r.legend; }
      }
      if (!html) { const r = await this._lines(id, defs.map((d) => this._series(d)).filter((s) => s.id), range === 'week' ? 'week' : 'day'); html = r.html; legend = r.legend; }
      this._chartHtml[id] = html;
      this._legendHtml[id] = legend || '';
      const cur = root.querySelector(`.chart[data-id="${id}"]`); if (!cur) return;
      cur.innerHTML = html;
      const lg = root.querySelector(`[data-legend="${id}"]`); if (lg) lg.innerHTML = legend || '';
    } catch (err) { box.innerHTML = `<div class="empty">${esc((err && err.message) || 'No chart data')}</div>`; }
  }

  async _fetch(key, ttl, fn) {
    const hit = this._cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.data;
    const data = await fn(); this._cache.set(key, { at: Date.now(), data }); return data;
  }

  async _lines(id, series, span) {
    const today = startOfDay(new Date());
    let start, end;
    if (span === 'week') { end = new Date(); start = new Date(end - 7 * 86400000); } else { start = id === 'pop' || id.startsWith('bat') || id === 'inv' ? new Date(Date.now() - 86400000) : new Date(this._date); end = id === 'energy' ? new Date(+start + 86400000) : new Date(); if (id === 'energy' && +start === +today) end = new Date(); }
    const ids = series.map((s) => s.id);
    const data = await this._fetch(`h|${ids.join()}|${+start}|${+end}`, +end > Date.now() - 600000 ? 90000 : 3600000, () => this._hass.callWS({ type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), entity_ids: ids, include_start_time_state: true, significant_changes_only: false, minimal_response: true, no_attributes: true }));
    const full = id === 'energy' ? [+start, +start + 86400000] : [+start, +end];
    const lines = series.map((s) => ({ ...s, pts: (data[s.id] || []).map((p) => [Math.max(+start, (p.lu ?? p.last_updated ?? 0) * (p.lu ? 1000 : 1)), parseFloat(p.s ?? p.state) * s.scale]).filter((p) => Number.isFinite(p[1])) }));
    if (id === 'energy') return this._lineSvg(id, this._energyLines(lines), full, false);
    return this._lineSvg(id, lines, full, span === 'week');
  }

  /* The day chart of the plant: six lines like the FusionSolar page, three of them switched off until clicked in the legend. */
  _energyLines(lines) {
    const by = Object.fromEntries(lines.map((l) => [l.role, l]));
    const times = [...new Set(['solar', 'house', 'battery'].flatMap((r) => ((by[r] && by[r].pts) || []).map((p) => p[0])))].sort((a, b) => a - b);
    const walk = (l) => { let i = -1; return (t) => { if (!l) return null; while (i + 1 < l.pts.length && l.pts[i + 1][0] <= t) i++; return i < 0 ? null : l.pts[i][1]; }; };
    const sol = walk(by.solar), hou = walk(by.house), bat = walk(by.battery);
    const mk = (key, name, color, fn) => ({ key, name, color, axis: 'l', hidden: this._hidden.has(key), pts: times.map((t) => [t, fn(sol(t), hou(t), bat(t))]).filter((p) => p[1] !== null) });
    const out = [];
    if (by.solar) out.push({ ...by.solar, key: 'pv', name: 'PV output', hidden: this._hidden.has('pv') });
    if (by.house) out.push({ ...by.house, key: 'cons', name: 'Total consumption', hidden: this._hidden.has('cons') });
    if (by.soc) out.push({ ...by.soc, key: 'soc', name: 'Battery SOC', hidden: this._hidden.has('soc') });
    if (by.solar && by.house) out.push(mk('pv_self', 'Consumed from PV', '#ec4899', (s2, h) => (s2 === null || h === null ? null : Math.min(Math.max(s2, 0), Math.max(h, 0)))));
    if (by.battery) {
      out.push(mk('charge', 'Battery (charge)', '#38bdf8', (s2, h, b) => (b === null ? null : Math.max(b, 0))));
      out.push(mk('discharge', 'Battery (discharge)', '#1d4ed8', (s2, h, b) => (b === null ? null : Math.max(-b, 0))));
    }
    return out;
  }

  _lineSvg(id, lines, [t0, t1], long) {
    const W = 760, H = 250, m = { l: 46, r: 40, t: 10, b: 24 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    const all0 = lines; lines = lines.filter((l) => !l.hidden);
    const left = lines.filter((l) => l.axis === 'l'), right = lines.filter((l) => l.axis === 'r');
    const all = left.flatMap((l) => l.pts.map((p) => p[1]));
    const lo = Math.min(0, ...all), hi = niceMax(Math.max(0.1, ...all, Math.abs(lo)));
    const lmin = lo < 0 ? -hi : 0, lmax = hi;
    const X = (t) => m.l + ((t - t0) / (t1 - t0)) * pw, YL = (v) => m.t + (1 - (v - lmin) / (lmax - lmin)) * ph, YR = (v) => m.t + (1 - v / 100) * ph;
    let out = `<svg viewBox="0 0 ${W} ${H}" data-chart="${id}">`;
    for (let i = 0; i <= 4; i++) { const v = lmin + ((lmax - lmin) * i) / 4, y = YL(v); out += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${m.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${num(v, hi < 5 ? 1 : 0)}</text>`; }
    if (right.length) for (let i = 0; i <= 4; i++) out += `<text x="${W - m.r + 6}" y="${YR(i * 25) + 4}" font-size="11" fill="var(--muted)">${i * 25}%</text>`;
    const ticks = long ? 7 : 6;
    for (let i = 0; i <= ticks; i++) { const t = t0 + ((t1 - t0) * i) / ticks, d = new Date(t); out += `<text x="${X(t)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">${long ? d.toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric' }) : d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}</text>`; }
    for (const l of lines) {
      if (!l.pts.length) continue;
      const Y = l.axis === 'r' ? YR : YL;
      const pts = l.pts.map((p) => `${X(Math.min(t1, p[0])).toFixed(1)},${Y(p[1]).toFixed(1)}`);
      const last = l.pts[l.pts.length - 1], endX = X(Math.min(t1, Math.max(last[0], Math.min(t1, Date.now()))));
      const path = `M${pts.join('L')}L${endX.toFixed(1)},${Y(last[1]).toFixed(1)}`;
      if (l.axis === 'l') out += `<path d="${path}L${endX.toFixed(1)},${Y(0)}L${pts[0].split(',')[0]},${Y(0)}Z" fill="${l.color}" opacity=".12"/>`;
      out += `<path d="${path}" fill="none" stroke="${l.color}" stroke-width="1.2" stroke-linejoin="round"/>`;
    }
    out += `<line class="cursor" x1="0" x2="0" y1="${m.t}" y2="${m.t + ph}" stroke="var(--muted)" opacity="0"/></svg><div class="tt"></div>`;
    this._chartData[id] = { kind: 'line', lines, t0, t1, m, W, H, pw };
    const legend = all0.map((l) => `<span${l.key ? ` class="lg${l.hidden ? ' off' : ''}" data-lg="${l.key}" title="Click to show or hide"` : ''}><i style="background:${l.color}"></i>${esc(T(l.name))}${l.axis === 'l' ? ' (kW)' : ' (%)'}</span>`).join('');
    return { html: out, legend };
  }

  async _bars(range) {
    const keys = [['inverter_energy_total', 'Yield', COLORS.solar], ['emma_consumption_total', 'Consumption', COLORS.load], ['emma_grid_import_total', 'Bought', COLORS.grid], ['emma_grid_export_total', 'Sold', COLORS.soc]].filter((k) => this._id(k[0]));
    const d = this._date; let start, end, period;
    if (range === 'month') { start = new Date(d.getFullYear(), d.getMonth(), 1); end = new Date(d.getFullYear(), d.getMonth() + 1, 1); period = 'day'; }
    else if (range === 'year') { start = new Date(d.getFullYear(), 0, 1); end = new Date(d.getFullYear() + 1, 0, 1); period = 'month'; }
    else { start = new Date(2020, 0, 1); end = new Date(); end.setDate(end.getDate() + 1); period = 'month'; }
    const ids = keys.map((k) => this._id(k[0]));
    const res = await this._fetch(`s|${ids.join()}|${range}|${+start}`, 300000, () => this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: end.toISOString(), statistic_ids: ids, period, types: ['change'] }));
    const cats = new Map();
    keys.forEach((k, si) => (res[this._id(k[0])] || []).forEach((p) => { const c = cats.get(p.start) || { t: p.start, v: keys.map(() => 0) }; c.v[si] = Math.max(0, p.change || 0); cats.set(p.start, c); }));
    const list = [...cats.values()].sort((a, b) => a.t - b.t);
    if (!list.length) return { html: '<div class="empty">No history yet for this period. Statistics start when the integration was set up.</div>', legend: '' };
    const W = 760, H = 250, m = { l: 46, r: 10, t: 10, b: 24 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    const max = niceMax(Math.max(0.1, ...list.flatMap((c) => c.v)));
    const slot = pw / list.length, bw = Math.max(2, Math.min(18, (slot * 0.8) / keys.length));
    let out = `<svg viewBox="0 0 ${W} ${H}" data-chart="energy">`;
    for (let i = 0; i <= 4; i++) { const v = (max * i) / 4, y = m.t + (1 - i / 4) * ph; out += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${m.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${num(v, max < 5 ? 1 : 0)}</text>`; }
    const step = Math.max(1, Math.ceil(list.length / 12));
    list.forEach((c, i) => {
      const x0 = m.l + i * slot + (slot - bw * keys.length) / 2;
      c.v.forEach((v, si) => { const h = (v / max) * ph; out += `<rect x="${(x0 + si * bw).toFixed(1)}" y="${(m.t + ph - h).toFixed(1)}" width="${(bw - 1).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${keys[si][2]}"/>`; });
      const dt = new Date(c.t);
      if (i % step === 0) out += `<text x="${m.l + i * slot + slot / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">${period === 'day' ? dt.getDate() : dt.toLocaleDateString(LOCALE, { month: 'short', year: range === 'lifetime' ? '2-digit' : undefined })}</text>`;
    });
    out += `<rect class="cursor" x="0" y="${m.t}" width="${slot}" height="${ph}" fill="var(--fg)" opacity="0"/></svg><div class="tt"></div>`;
    this._chartData.energy = { kind: 'bar', list, keys, m, W, H, slot, period, range };
    return { html: out, legend: keys.map((k) => `<span><i style="background:${k[2]}"></i>${k[1]} (kWh)</span>`).join('') };
  }

  /* ---------- hover on charts ---------- */
  _hover(ev) {
    const svg = ev.composedPath().find((e) => e.tagName === 'svg' && e.dataset && e.dataset.chart);
    if (!svg) { this._hideTip(); return; }
    const data = this._chartData[svg.dataset.chart]; if (!data) return;
    const box = svg.parentElement, tt = box.querySelector('.tt'), cur = svg.querySelector('.cursor');
    const r = svg.getBoundingClientRect(), sx = (ev.clientX - r.left) / r.width * data.W;
    let html = '', cx = 0;
    if (data.kind === 'line') {
      const t = data.t0 + ((sx - data.m.l) / data.pw) * (data.t1 - data.t0);
      if (t < data.t0 || t > data.t1) { this._hideTip(); return; }
      cx = sx;
      const d = new Date(t);
      html = `<b>${data.t1 - data.t0 > 2 * 86400000 ? d.toLocaleString(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}</b>`;
      for (const l of data.lines) { let v = null; for (const p of l.pts) { if (p[0] <= t) v = p[1]; else break; } if (v !== null) html += `<div><span style="color:${l.color}">●</span> ${esc(l.name)}: <b>${num(v, l.axis === 'r' ? 0 : 2)} ${l.axis === 'r' ? '%' : 'kW'}</b></div>`; }
      cur.setAttribute('x1', cx); cur.setAttribute('x2', cx); cur.setAttribute('opacity', '.5');
    } else {
      const i = Math.floor((sx - data.m.l) / data.slot);
      if (i < 0 || i >= data.list.length) { this._hideTip(); return; }
      const c = data.list[i], d = new Date(c.t);
      cx = data.m.l + i * data.slot + data.slot / 2;
      html = `<b>${data.period === 'day' ? d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }) : d.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}</b>` + data.keys.map((k, si) => `<div><span style="color:${k[2]}">●</span> ${k[1]}: <b>${num(c.v[si], 1)} kWh</b></div>`).join('');
      cur.setAttribute('x', cx - data.slot / 2); cur.setAttribute('opacity', '.07');
    }
    tt.innerHTML = html; tt.style.opacity = '.95';
    tt.style.left = `${Math.min(Math.max(cx / data.W * r.width, 70), r.width - 70)}px`; tt.style.top = '38px';
  }

  _hideTip() { this.shadowRoot.querySelectorAll('.tt').forEach((t) => { t.style.opacity = '0'; }); this.shadowRoot.querySelectorAll('.cursor').forEach((c) => c.setAttribute('opacity', '0')); }
}

if (!customElements.get('huawei-modbus-stats-card')) {
  customElements.define('huawei-modbus-stats-card', HuaweiModbusStatsCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'huawei-modbus-stats-card', name: 'Huawei Modbus Statistics', description: 'Plant overview, device pages and history for the Huawei Modbus integration.', preview: false });
}

/* The page in the Home Assistant sidebar. Home Assistant gives a custom panel `hass`, `narrow`, `route` and `panel`,
 * but never calls setConfig and shows no top bar, so this small wrapper creates the card and (on a narrow screen)
 * adds the button that opens the sidebar. */
class HuaweiModbusPanel extends HTMLElement {
  constructor() {
    super();
    this._hass = null; this._card = null; this._bar = null; this._narrow = false;
  }
  connectedCallback() { this._build(); }
  _build() {
    if (this._card) return;
    const card = document.createElement('huawei-modbus-stats-card');
    card.setConfig({});
    const bar = document.createElement('div');
    bar.style.cssText = 'display:none;align-items:center;height:48px;padding:0 4px;background:var(--app-header-background-color, var(--primary-color));color:var(--app-header-text-color, #fff);';
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Menu');
    btn.style.cssText = 'width:48px;height:48px;border:0;background:none;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;--mdc-icon-size:24px;';
    btn.innerHTML = '<ha-icon icon="mdi:menu"></ha-icon>';
    btn.addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true })));
    bar.appendChild(btn);
    this.style.display = 'block';
    this.appendChild(bar); this.appendChild(card);
    this._bar = bar; this._card = card;
    this._apply();
  }
  _apply() {
    if (this._bar) this._bar.style.display = this._narrow ? 'flex' : 'none';
    if (this._card && this._hass) this._card.hass = this._hass;
  }
  set hass(hass) { this._hass = hass; this._build(); this._apply(); }
  set narrow(value) { this._narrow = !!value; this._apply(); }
  set route(_value) { /* not used */ }
  set panel(_value) { /* not used */ }
}

if (!customElements.get('huawei-modbus-panel')) customElements.define('huawei-modbus-panel', HuaweiModbusPanel);

