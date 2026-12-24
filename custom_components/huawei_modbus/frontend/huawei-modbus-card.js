/* Huawei Modbus: animated energy card. Sensors and settings come from the Huawei Modbus integration. */
const DOMAIN = 'huawei_modbus';
const BASE = `/${DOMAIN}_static`;
const VERSION = '0.6.1';
const MAX_WIDTH = 1024;
/* Estimates: fuel needed to make the same electricity in a power plant. */
const DEFAULTS = { deadband_w: 30, co2_kg_per_kwh: 0.475, coal_kg_per_kwh: 0.4, co2_kg_per_tree_year: 18.3, gas_m3_per_kwh: 0.19, oil_l_per_kwh: 0.25 };
const MODE_KEY = 'huawei_modbus_card_mode';
const L0 = {"paths": {"grid": "M 540.5 838 L 540.5 759 Q 540.5 747.5 552 747.5 L 607 747 Q 618 747 618 737", "house": "M 598 686 L 566 686 Q 554.5 686 554.5 674.5 L 554.5 658", "battery": "M 655.5 739 L 655.5 770 Q 655.5 781.5 668 781.5 L 746 778", "ev": "M 674.5 657 L 674.5 636 Q 674.5 624 688 624 L 901 621.5 Q 913 621.5 913 633 L 913 696", "solar": "M 700 470 C 700 545, 640 570, 640 657"}, "paths_by_image": {"_no_battery_no_charger": {"grid": "M 540.5 838 L 540.5 759 Q 540.5 747.5 552 747.5 L 598 747 Q 609 747 609 737", "house": "M 592 686 L 566 686 Q 554.5 686 554.5 674.5 L 554.5 658", "solar": "M 700 470 C 700 545, 632 570, 632 660"}}, "badges": {"solar": {"x": 1345, "y": 392, "to": [1085, 465]}, "house": {"x": 395, "y": 545, "to": [540, 630]}, "inverter": {"x": 800, "y": 556, "to": [672, 668]}, "grid": {"x": 430, "y": 900, "to": [538, 848]}, "battery": {"x": 800, "y": 900, "to": [801, 836]}, "ev": {"x": 1090, "y": 850, "to": [930, 756]}}, "badges_by_image": {"_no_battery_no_charger": {"inverter": {"x": 800, "y": 556, "to": [662, 670]}}}, "sky": {"left": 110, "width": 1450, "horizon": 290, "height": 195, "sun_size": 230, "moon_size": 96}, "soc_bar": {"x": 789, "y": 672, "w": 26, "h": 144}, "colors": {"solar": "#ffc21a", "battery": "#38bdf8", "grid": "#ff4d4d"}, "stats_left": 84.5, "stats_bottom": 1.2};
const CSS = `  .fade { transition: opacity 2s ease; }
  .body { transition: opacity 1s ease var(--odelay, 0s), transform 0s linear var(--delay); }
  .sun { transform: translate(var(--sun-x), var(--sun-y)); --delay: var(--sun-delay); --odelay: var(--sun-odelay); }
  .moon { transform: translate(var(--moon-x), var(--moon-y)); --delay: var(--moon-delay); --odelay: var(--moon-odelay); }
  .flow { transition: opacity .6s; }
  .flow path { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
  .halo { stroke-width: 11; opacity: .28; }
  .dots { stroke-width: 6.5; stroke-dasharray: 3 27; animation: run 2s linear infinite; filter: drop-shadow(0 0 5px currentColor) drop-shadow(0 0 2px currentColor); }
  .cable { fill: none; stroke: #24262a; stroke-width: 8.5; stroke-linecap: round; stroke-linejoin: round; }
  .shine { fill: none; stroke: rgba(255,255,255,.18); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .gland { fill: #24262a; }
  .conduit { fill: none; stroke: #ffc21a; stroke-width: 2.5; stroke-dasharray: 9 7; opacity: .75; }
  .casing { stroke: rgba(15,23,42,.8); stroke-width: 5; stroke-linecap: round; }
  .leader { stroke: #fff; stroke-width: 2; stroke-linecap: round; }
  .star { fill: #fff; animation: twinkle 4s ease-in-out infinite; }
  @keyframes twinkle { 0%, 100% { opacity: .15; } 50% { opacity: .85; } }
  .soc-track { fill: rgba(15,23,42,.55); stroke: rgba(255,255,255,.7); stroke-width: 1.5; }
  .soc-fill { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .8s ease; animation: none 1.6s ease-in-out infinite; filter: drop-shadow(0 0 5px currentColor) drop-shadow(0 0 12px currentColor); }
  @keyframes pulse { 50% { opacity: .5; } }
  @media (prefers-reduced-motion: reduce) { .star, .soc-fill { animation: none !important; } }
  .pin { fill: #fff; stroke: rgba(15,23,42,.6); stroke-width: 2; }
  @keyframes run { to { stroke-dashoffset: -180; } }
  @media (prefers-reduced-motion: reduce) { .dots { animation: none; } }
  .b { position:absolute; transform:translate(-50%,-50%); flex-direction:column; align-items:center; gap:.1cqw;
       padding:.45cqw .9cqw; border-radius:.9cqw; white-space:nowrap;
       background:rgba(15,23,42,.58); border:1px solid rgba(255,255,255,.28); box-shadow:0 .4cqw 1.2cqw rgba(0,0,0,.28);
       backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); color:#fff; line-height:1.15; }
  .l { font-size:max(8px,.95cqw); opacity:.8; letter-spacing:.02em; }
  .v { font-size:max(10px,1.45cqw); font-weight:700; font-variant-numeric:tabular-nums; }
  .key { position:absolute; right:1.2%; bottom:2%; display:flex; gap:.9cqw; padding:.45cqw 1cqw; border-radius:.9cqw; color:#fff;
         font-size:max(8px,.95cqw); background:rgba(15,23,42,.58); border:1px solid rgba(255,255,255,.28); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
  .key i { display:inline-block; width:.8cqw; height:.8cqw; min-width:6px; min-height:6px; border-radius:50%; margin-right:.3cqw; }
  .panel { container-type:inline-size; background:linear-gradient(180deg,#0b1220,#13203a); color:#fff; }
  .panel:empty { display:none; }
  .pin { padding:1.6cqw 2cqw 1.5cqw; }
  .ph { display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:.4cqw 2cqw; font-size:max(11px,1.4cqw); }
  .ph b { font-size:max(13px,1.8cqw); }
  .ph span { opacity:.7; }
  .tiles { display:grid; grid-template-columns:repeat(5,1fr); gap:1.2cqw; margin:1.1cqw 0 1.2cqw; }
  .tile { display:flex; flex-direction:column; align-items:center; gap:.25cqw; padding:.9cqw .4cqw 1cqw; border-radius:1.3cqw; text-align:center;
          background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1); }
  .tile img { width:8.5cqw; height:8.5cqw; object-fit:contain; filter:drop-shadow(0 .4cqw .5cqw rgba(0,0,0,.35)); }
  .tv { font-size:max(13px,2.1cqw); font-weight:700; font-variant-numeric:tabular-nums; line-height:1.1; }
  .tu { font-size:max(9px,1cqw); opacity:.7; }
  .tl { font-size:max(9px,1.1cqw); opacity:.85; }
  .today { display:flex; flex-wrap:wrap; align-items:baseline; gap:.5cqw 2.6cqw; padding-top:1cqw; border-top:1px solid rgba(255,255,255,.12); font-size:max(10px,1.25cqw); }
  .today .k { opacity:.7; margin-right:.5cqw; }
  .today b { font-variant-numeric:tabular-nums; }
  .note { margin-top:.9cqw; font-size:max(8px,.85cqw); opacity:.5; }
  @container (max-width:600px) { .tiles { grid-template-columns:repeat(3,1fr); } .tile img { width:11cqw; height:11cqw; } }
  @container (max-width:600px) { .b { padding:2px 5px; border-radius:6px; } .l { display:none; } }
  :host { display: block; }
  ha-card { position: relative; overflow: hidden; box-sizing: border-box; margin: 0 auto; }
  .frame { position: relative; width: 100%; aspect-ratio: 1672 / 941; container-type: inline-size; }
  svg.scene * { pointer-events: none; }
  .overlay { pointer-events: none; }
  .b { pointer-events: auto; cursor: pointer; }
  .b:hover { border-color: rgba(255,255,255,.75); }
  svg.scene .hit { pointer-events: all; fill: transparent; stroke: transparent; stroke-width: 2; cursor: pointer; }
  svg.scene .hit:hover { stroke: rgba(255,255,255,.55); fill: rgba(255,255,255,.07); }
  svg.scene .hit.sky:hover { stroke: transparent; fill: transparent; }
  .static svg.scene .hit, .static .b { cursor: default; }
  .static svg.scene .hit:hover { stroke: transparent; fill: transparent; }
  .corner { position: absolute; right: 10px; top: 10px; display: flex; gap: 6px; }
  .chip { display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 10px; border-radius: 17px; border: 1px solid rgba(255,255,255,.18);
          background: rgba(15,23,42,.34); color: rgba(255,255,255,.88); font: inherit; font-size: 12px; cursor: pointer; --mdc-icon-size: 18px; }
  .chip b { font-size: 14px; }
  .chip span { opacity: .75; }
  .chip:hover { background: rgba(15,23,42,.6); }
  .mode { padding: 0 8px; }
  .pop { width: min(560px, 94vw); max-height: 88vh; padding: 0; border: none; border-radius: 16px; overflow: auto;
         background: var(--primary-background-color, #fff); color: var(--primary-text-color, #111); box-shadow: 0 12px 48px rgba(0,0,0,.45); }
  .ring { display:flex; gap:18px; align-items:center; flex-wrap:wrap; justify-content:center; padding:6px 0 4px; }
  .ring svg { width:190px; height:190px; flex:none; }
  .ring .info { flex:1; min-width:180px; }
  .ring .chipx { display:inline-block; padding:4px 12px; border-radius:20px; font-weight:600; font-size:13px; background:color-mix(in srgb, var(--c) 18%, transparent); color:var(--c); }
  .ring .t { font-size:30px; font-weight:700; margin:6px 0 0; } .ring .s { opacity:.65; font-size:13px; }
  .ring dl { display:grid; grid-template-columns:auto auto; gap:4px 14px; margin:12px 0 0; font-size:13px; } .ring dt { opacity:.65; } .ring dd { margin:0; text-align:right; font-variant-numeric:tabular-nums; }
  .arrows { font-weight:700; letter-spacing:-2px; animation:bpulse 1.6s ease-in-out infinite; } @keyframes bpulse { 0%,100% { opacity:.4 } 50% { opacity:1 } }
  .pop::backdrop { background: rgba(0,0,0,.45); }
  .sheet { padding: 12px 16px 16px; }
  .bar { display: flex; align-items: center; justify-content: space-between; }
  .bar h2 { margin: 0; font-size: 20px; font-weight: 500; }
  .close { border: none; background: none; color: inherit; font-size: 18px; cursor: pointer; padding: 8px; }
  .facts { display: flex; flex-wrap: wrap; gap: 8px 20px; }
  .facts:empty { display: none; }
  .facts p { width: 100%; margin: 4px 0; }
  .facts span { display: block; font-size: 12px; opacity: .65; }
  .cards { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
  @media (max-width:600px) { .chip span { display: none; } }
  .layer { position: absolute; inset: 0; }
  .msg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center; }
`;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const RATIO = 1672 / 941;
const ICONS = {
  'clear-night': 'night', cloudy: 'cloudy', exceptional: 'cloudy-alert', fog: 'fog', hail: 'hail', lightning: 'lightning',
  'lightning-rainy': 'lightning-rainy', partlycloudy: 'partly-cloudy', pouring: 'pouring', rainy: 'rainy', snowy: 'snowy',
  'snowy-rainy': 'snowy-rainy', sunny: 'sunny', windy: 'windy', 'windy-variant': 'windy-variant',
};
const weatherIcon = (state, night) => `mdi:weather-${night && state === 'sunny' ? 'night' : night && state === 'partlycloudy' ? 'night-partly-cloudy' : ICONS[state] || 'cloudy'}`;
/* Click areas on the house, placed relative to the pin of each part: [dx, dy, width, height]. */
const HOTSPOTS = { house: [-16, -28, 60, 58], inverter: [-76, -12, 90, 86], battery: [-58, -202, 106, 208], ev: [-26, -64, 50, 70] };
const SOLAR_ROOF = '396,358 1004,392 1146,526 506,514';
const SKY_AREA = 'M-2000 -600H3700V590H1275L1040 372L300 326L122 590H-2000Z';
const DEFAULT_DETAILS = {
  solar: ['solar', 'pv_today', 'pv_total'], house: ['house'], inverter: ['inverter'],
  grid: ['grid', 'import_today', 'export_today'], battery: ['soc', 'battery'], ev: ['ev'],
};

/* Sun elevation/azimuth, good to a fraction of a degree. */
function sunAt(ms, latDeg, lon) {
  const R = Math.PI / 180, lat = latDeg * R;
  const d = ms / 86400000 - 10957.5, g = (357.529 + 0.98560028 * d) * R;
  const l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
  const H = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * R - ra;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) / R;
  const az = (Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(H)) / R + 360) % 360;
  return { el, az, dec };
}

/* Moon elevation/azimuth (low-precision series, about 1 degree) - used to show the moon in daylight when it is really up. */
function moonAt(ms, latDeg, lon) {
  const R = Math.PI / 180, lat = latDeg * R;
  const d = ms / 86400000 - 10957.5;
  const L = (218.316 + 13.176396 * d) * R, M = (134.963 + 13.064993 * d) * R, F = (93.272 + 13.22935 * d) * R;
  const lam = L + 6.289 * R * Math.sin(M), bet = 5.128 * R * Math.sin(F), e = 23.439 * R;
  const ra = Math.atan2(Math.sin(lam) * Math.cos(e) - Math.tan(bet) * Math.sin(e), Math.cos(lam));
  const dec = Math.asin(Math.sin(bet) * Math.cos(e) + Math.cos(bet) * Math.sin(e) * Math.sin(lam));
  const H = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * R - ra;
  const el0 = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) / R;
  const el = el0 - 0.95 * Math.cos(el0 * R); /* parallax: the moon is close */
  const az = (Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(H)) / R + 360) % 360;
  return { el, az };
}

/* Where to draw the sun or the moon (0..1 across and up), and which moon picture to use. */
function skyAt(ms, lat, lon) {
  const R = Math.PI / 180, cl = (v) => clamp(v, 0, 1);
  const now = sunAt(ms, lat, lon), up = now.el > -0.833;
  let sx = 0.62, sy = 0.8, mx = 0.62, my = 0.8;
  if (up) {
    const rise = Math.acos(clamp(Math.sin(now.dec) / Math.cos(lat * R), -1, 1)) / R;
    sx = cl((now.az - rise) / (360 - 2 * rise));
    sy = cl(now.el / (90 - lat + now.dec / R));
  } else {
    const rise = Math.acos(clamp(Math.sin(now.dec) / Math.cos(lat * R), -1, 1)) / R;
    sx = cl((now.az - rise) / (360 - 2 * rise));
    sy = 0;
    let back = 1, fwd = 1;
    while (back < 144 && sunAt(ms - back * 600000, lat, lon).el <= -0.833) back++;
    while (fwd < 144 && sunAt(ms + fwd * 600000, lat, lon).el <= -0.833) fwd++;
    mx = back / (back + fwd);
    my = 0.2 + 0.8 * Math.sin(Math.PI * mx);
  }
  const age = (((ms / 1000 - 947182440) / 86400) % 29.530588853 + 29.530588853) % 29.530588853;
  const moon = age < 1 || age > 28.5 ? 1 : age < 3.9 ? 2 : age < 6.4 ? 3 : age < 8.4 ? 4 : age < 13.8 ? 5
    : age < 15.8 ? 6 : age < 21.1 ? 7 : age < 23.1 ? 8 : age < 25.6 ? 9 : 10;
  /* the real moon: drawn in daylight too while it is above the horizon (never lower than the sun's own path) */
  const mo = moonAt(ms, lat, lon);
  const moonDay = { up: mo.el > 1, pos: [cl(0.12 + 0.76 * (mo.az - 90) / 180), cl(mo.el / Math.max(90 - lat + now.dec / R, 30))], el: mo.el, az: mo.az };
  return { up, el: now.el, sun: [sx, sy], moon: [mx, my], moonImage: moon, moonDay };
}

class HuaweiEnergyCard extends HTMLElement {
  setConfig(config) {
    this._config = config || {};
    this._settings = null;
    this._loading = false;
    this._signature = null;
    this._built = null;
    this._popup = null;
    this._cornerHtml = null;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div class="frame"></div><div class="panel"></div><div class="corner"></div></ha-card><dialog class="pop"></dialog>`;
    this._card = this.shadowRoot.querySelector('ha-card');
    this._frame = this.shadowRoot.querySelector('.frame');
    this._corner = this.shadowRoot.querySelector('.corner');
    this._panel = this.shadowRoot.querySelector('.panel');
    this._dialog = this.shadowRoot.querySelector('dialog');
    this._card.addEventListener('click', (ev) => this._click(ev));
    this._dialog.addEventListener('click', (ev) => { if (ev.target === this._dialog || ev.target.closest('.close')) this._dialog.close(); });
    this._dialog.addEventListener('close', () => { this._popup = null; this._dialog.innerHTML = ''; });
    /* The dialog is on the top layer, so it has to make way for Home Assistant's own history dialog. */
    this._dialog.addEventListener('hass-more-info', () => this._dialog.close());
    this._fit();
    if (this._hass) this.hass = this._hass;
  }

  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement('huawei-modbus-card-editor'); }
  getCardSize() { return 9; }
  getGridOptions() { return { columns: 'full' }; }

  connectedCallback() {
    this._timer = setInterval(() => this._update(true), 60000);
    this._onResize = () => this._fit();
    window.addEventListener('resize', this._onResize);
    this._observer = new ResizeObserver(() => requestAnimationFrame(this._onResize));
    this._observer.observe(this);
    this._fit();
    this._update(true);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    window.removeEventListener('resize', this._onResize);
    this._observer.disconnect();
    if (this._dialog && this._dialog.open) this._dialog.close();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._card) return;
    if (this._popup) {
      this._popup.cards.forEach((card) => { card.hass = hass; });
      if (this._popup.weather && hass.states[this._popup.weather]) this._facts();
      if (this._popup.target === 'battery_ring') this._ring();
    }
    if (!this._settings) { this._load(); return; }
    this._update(false);
  }

  /* The card is as large as the window allows without scrolling, always in the picture's own ratio. */
  _fit() {
    if (!this._card || !this.isConnected) return;
    const width = this.clientWidth;
    if (!width) return;
    let top = this.getBoundingClientRect().top;
    /* A card far down the page (or scrolled away) is sized to one screen below the header. */
    if (top < 0 || top > window.innerHeight * 0.35) top = 56;
    /* The picture plus the panel below it (about 0.2 of the width) must fit on one screen; never wider than MAX_WIDTH. */
    const panel = this._panel && this._panel.innerHTML ? 0.2 : 0;
    const byHeight = Math.max(240, window.innerHeight - top - 10) / (1 / RATIO + panel);
    const next = `${Math.floor(Math.min(width, MAX_WIDTH, byHeight))}px`;
    if (this._card.style.width !== next) this._card.style.width = next;
  }

  _click(ev) {
    if (!this._settings) return;
    const node = ev.composedPath().find((n) => n.dataset && (n.dataset.target || n.dataset.mode));
    if (!node) return;
    if (node.dataset.mode) {
      const order = ['auto', 'light', 'dark'];
      const option = order[(order.indexOf(this._mode()) + 1) % order.length];
      try { localStorage.setItem(MODE_KEY, option); } catch (err) { this._modeMemory = option; }
      this._update(true);
    } else if (this._config.clickable !== false) {
      this._open(node.dataset.target);
    }
  }

  _weatherId() {
    if (this._config.show_weather === false) return null;
    const states = this._hass.states, usable = (id) => states[id] && states[id].state !== 'unavailable';
    if (this._config.weather_entity) return this._config.weather_entity;
    const all = Object.keys(states).filter((id) => id.startsWith('weather.') && usable(id));
    const registry = this._hass.entities || {};
    return all.find((id) => registry[id] && registry[id].platform === 'met') || all[0] || null;
  }

  /* The sensors listed in a detail window: the configured list, else the part's own sensors. */
  _detailIds(target) {
    const E = this._settings.entities;
    const configured = (this._config.details || {})[target];
    const ids = configured && configured.length ? configured : DEFAULT_DETAILS[target].map((k) => E[k]);
    return [...new Set(ids.filter((id) => id && this._hass.states[id]))];
  }

  /* Battery estimate from the integration's calculated sensors. */
  _est() {
    const k = this._settings.keys || {}, st = (key) => (k[key] ? this._hass.states[k[key]] : undefined);
    const num = (key) => { const x = st(key), v = x ? parseFloat(x.state) : NaN; return Number.isFinite(v) ? v : null; };
    const f = st('battery_flow_state'), usable = num('battery_usable_level');
    if (!f || usable === null) return null;
    const t = st('battery_time_to_limit');
    return { flow: Number(f.attributes.raw_value ?? 0), avg: num('battery_power_avg') || 0, mins: num('battery_time_to_limit'), usable,
      ex: (t && t.attributes) || {}, lo: num('battery_discharge_cutoff_soc'), hi: num('battery_charge_cutoff_soc'), soc: num('battery_soc'),
      maxc: num('battery_maximum_charge_power'), maxd: num('battery_maximum_discharge_power') };
  }
  /* Text of the chosen language (frontend/lang/<language>.json, "ui"), English when there is none. */
  _t(text) { const x = this._text && this._text.ui && this._text.ui.exact; return x && x[text] !== undefined ? x[text] : text; }
  _dur(mins) {
    if (mins === null || mins === undefined) return this._t('calculating…');
    if (mins > 2880) return this._t('more than 48 h');
    const h = Math.floor(mins / 60), m = Math.round(mins % 60);
    return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
  }
  _clock(mins) {
    if (mins === null || mins === undefined || mins > 2880) return '';
    const tz = this._settings.time_zone || undefined, d = new Date(Date.now() + mins * 60000), loc = this._text.locale;
    const t = (o) => { try { return o(tz); } catch (e) { return o(undefined); } };
    const clock = t((z) => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: z }));
    const same = t((z) => d.toLocaleDateString('en-CA', { timeZone: z })) === t((z) => new Date().toLocaleDateString('en-CA', { timeZone: z }));
    return `${this._t(same ? 'about' : 'tomorrow, about')} ${clock}`;
  }
  _ring() {
    const e = this._est(), box = this._dialog.querySelector('.facts');
    if (!e || !box) return;
    const col = e.flow === 1 ? '#10b981' : e.flow === 2 ? '#22b8e6' : '#94a3b8';
    const label = this._t(e.flow === 1 ? 'Charging' : e.flow === 2 ? 'Discharging' : 'Idle');
    const C = 2 * Math.PI * 78, dash = (Math.max(0, Math.min(100, e.usable)) / 100) * C;
    const big = e.flow === 0 ? this._t('Standing by') : this._dur(e.mins), sub = e.flow === 0 ? '' : `${this._t(e.flow === 1 ? 'until full' : 'until empty')}${this._clock(e.mins) ? ` · ${this._clock(e.mins)}` : ''}`;
    const W = (v) => (v === null || v === undefined ? '–' : `${Math.round(v).toLocaleString(this._text.locale)} W`);
    box.style.display = 'block';
    box.innerHTML = `<div class="ring" style="--c:${col}"><svg viewBox="0 0 190 190"><circle cx="95" cy="95" r="78" fill="none" stroke="rgba(148,163,184,.3)" stroke-width="14"/>
      <circle cx="95" cy="95" r="78" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 95 95)"/>
      <text x="95" y="96" text-anchor="middle" font-size="36" font-weight="700" fill="currentColor">${Math.round(e.usable)}%</text><text x="95" y="120" text-anchor="middle" font-size="12" fill="currentColor" opacity=\".65\">${this._t('usable')}</text></svg>
      <div class="info"><span class="chipx">${label}</span><div class="t">${esc(big)}</div><div class="s">${esc(sub)}</div>
      <dl><dt>${this._t('Average power')} (${Math.round((e.ex.window_s || 60) / 60 * 10) / 10} min)</dt><dd>${W(Math.abs(e.avg))}</dd><dt>${this._t('Raw battery level')}</dt><dd>${e.soc === null ? '–' : e.soc.toFixed(1)} %</dd>
      <dt>${this._t('0 % / 100 % set at')}</dt><dd>${e.lo === null ? '–' : Math.round(e.lo)} % / ${e.hi === null ? '–' : Math.round(e.hi)} %</dd>
      <dt>${this._t('Max charge / discharge')}</dt><dd>${W(e.maxc)} / ${W(e.maxd)}</dd></dl></div></div>`;
  }

  async _open(target) {
    const L = this._text, E = this._settings.entities;
    const weather = target === 'sky' ? this._weatherId() : null;
    if (target === 'sky' && !weather) return;
    const ring = target === 'battery_ring';
    const title = target === 'sky' ? L.weather : L[ring ? 'battery' : target];
    this._dialog.innerHTML = `<div class="sheet"><div class="bar"><h2>${esc(title)}</h2><button class="close" aria-label="${esc(L.close)}">✕</button></div><div class="facts"></div><div class="cards"></div></div>`;
    const popup = { target, weather, cards: [] };
    this._popup = popup;
    if (!this._dialog.open) this._dialog.showModal();
    if (ring) this._ring();

    let configs;
    if (target === 'sky') {
      const features = this._hass.states[weather].attributes.supported_features || 0;
      configs = [['daily', 1], ['hourly', 2]].filter((f) => features & f[1])
        .map(([type], i) => ({ type: 'weather-forecast', entity: weather, forecast_type: type, show_current: i === 0, show_forecast: true }));
      if (!configs.length) configs = [{ type: 'weather-forecast', entity: weather, show_forecast: false }];
      this._facts();
    } else {
      const graph = (keys) => {
        const entities = keys.map((k) => E[k]).filter((id) => id && this._hass.states[id]);
        return entities.length ? [{ type: 'history-graph', hours_to_show: 24, entities }] : [];
      };
      const ids = ring ? [] : this._detailIds(target);
      configs = ring ? [] : [...(target === 'battery' ? [...graph(['soc']), ...graph(['battery'])] : graph([target])),
        ...(ids.length ? [{ type: 'entities', entities: ids, state_color: false }] : [])];
    }
    const helpers = await window.loadCardHelpers();
    if (this._popup !== popup) return;
    const make = (config) => {
      const el = helpers.createCardElement(config);
      el.hass = this._hass;
      el.addEventListener('ll-rebuild', (ev) => {
        ev.stopPropagation();
        const fresh = make(config);
        el.replaceWith(fresh);
        popup.cards[popup.cards.indexOf(el)] = fresh;
      }, { once: true });
      return el;
    };
    popup.cards = configs.map(make);
    this._dialog.querySelector('.cards').append(...popup.cards);
    if (!popup.cards.length && !ring) this._dialog.querySelector('.cards').textContent = L.no_data;
  }

  _facts() {
    const state = this._hass.states[this._popup.weather], a = state.attributes, L = this._text;
    const fact = (label, value, unit) => (value === undefined || value === null ? '' : `<div><span>${esc(label)}</span><b>${esc(Math.round(value * 10) / 10)} ${esc(unit || '')}</b></div>`);
    this._dialog.querySelector('.facts').innerHTML = `<p>${esc(L[`cond_${state.state}`] || state.state)}</p>`
      + fact(L.temperature, a.temperature, a.temperature_unit) + fact(L.wind, a.wind_speed, a.wind_speed_unit)
      + fact(L.gust, a.wind_gust_speed, a.wind_speed_unit) + fact(L.humidity, a.humidity, '%')
      + fact(L.cloud, a.cloud_coverage, '%') + fact(L.pressure, a.pressure, a.pressure_unit) + fact(L.uv, a.uv_index, '');
  }

  /* Weather and day/night button in the top right corner. */
  _cornerContent(night) {
    const L = this._text, id = this._weatherId(), state = id && this._hass.states[id];
    let html = '';
    if (state && state.state !== 'unavailable') {
      const a = state.attributes;
      html += `<button class="chip" data-target="sky" title="${esc(L.weather)}"><ha-icon icon="${weatherIcon(state.state, night)}"></ha-icon>
        <b>${a.temperature === undefined ? '–' : `${Math.round(a.temperature)}°`}</b>
        <span>${esc(L[`cond_${state.state}`] || state.state)}${a.wind_speed === undefined ? '' : ` · ${Math.round(a.wind_speed)} ${esc(a.wind_speed_unit)}`}</span></button>`;
    }
    const mode = this._mode();
    if (this._config.show_mode_button !== false) {
      const icon = mode === 'light' ? 'mdi:white-balance-sunny' : mode === 'dark' ? 'mdi:weather-night' : 'mdi:theme-light-dark';
      html += `<button class="chip mode" data-mode="1" title="${esc(L[`mode_${mode}`] || mode)}"><ha-icon icon="${icon}"></ha-icon></button>`;
    }
    if (html !== this._cornerHtml) { this._corner.innerHTML = html; this._cornerHtml = html; }
  }

  async _load() {
    if (this._loading) return;
    this._loading = true;
    try {
      const base = await this._hass.callWS({ type: `${DOMAIN}/config`, language: this._hass.language });
      const settings = { ...base, ...DEFAULTS };
      for (const k of ['max_power_w', 'deadband_w', 'invert_grid', 'invert_battery', 'co2_kg_per_kwh', 'coal_kg_per_kwh', 'co2_kg_per_tree_year', 'gas_m3_per_kwh', 'oil_l_per_kwh']) {
        if (this._config[k] !== undefined && this._config[k] !== '') settings[k] = this._config[k];
      }
      const lang = async (name) => (await fetch(`${BASE}/lang/${name}.json?v=${VERSION}`, { cache: 'no-cache' })).json();
      const en = await lang('en');
      this._text = settings.language === 'en' ? en : { ...en, ...(await lang(settings.language).catch(() => ({}))) };
      this._settings = settings;
      this._built = null;
      this._update(true);
    } catch (err) {
      this._built = null;
      this._frame.innerHTML = `<div class="msg">${err && err.code === 'not_configured'
        ? 'Add the Huawei Modbus integration under Settings → Devices &amp; services.' : esc((err && err.message) || err)}</div>`;
    } finally {
      this._loading = false;
    }
  }

  /* Day/night override, kept in this browser only: auto, light (always day) or dark (always night). */
  _mode() {
    let v = this._modeMemory;
    try { v = localStorage.getItem(MODE_KEY) || v; } catch (err) { /* storage not available */ }
    return ['light', 'dark'].includes(v) ? v : 'auto';
  }

  _state(id) { const s = id && this._hass.states[id]; return s ? s.state : undefined; }

  _number(id) { const v = parseFloat(this._state(id)); return Number.isFinite(v) ? v : null; }

  _installed(n) { return !!this._settings.entities[n]; }

  /* Power in W: unit converted, sign corrected, never negative for solar/EV, small values are 0. */
  _power(n) {
    const s = this._settings, id = s.entities[n];
    let v = this._number(id);
    if (v === null) return null;
    const unit = this._hass.states[id].attributes.unit_of_measurement;
    v *= unit === 'kW' ? 1000 : unit === 'MW' ? 1000000 : 1;
    if ((n === 'grid' && s.invert_grid) || (n === 'battery' && s.invert_battery)) v = -v;
    if (n === 'solar' || n === 'ev') v = Math.max(0, v);
    return Math.abs(v) < s.deadband_w ? 0 : v;
  }

  _energy(n) {
    const id = this._settings.entities[n], v = this._number(id);
    if (v === null) return null;
    const unit = this._hass.states[id].attributes.unit_of_measurement;
    return v * (unit === 'Wh' ? 0.001 : unit === 'MWh' ? 1000 : 1);
  }

  _update(force) {
    if (!this._settings || !this._hass) return;
    const s = this._settings;
    const watched = [...Object.values(s.entities), this._mode()];
    const weather = this._weatherId(), report = weather && this._hass.states[weather];
    const signature = watched.map((id) => this._state(id)).join('|') + (report ? report.last_updated : '');
    if (!force && signature === this._signature) return;
    this._signature = signature;

    const solar = this._installed('solar'), battery = this._installed('battery'), ev = this._installed('ev');
    let image = (solar ? '' : '_no_solar') + (battery ? '' : '_no_battery') + (ev ? '' : '_no_charger');
    if (!solar && !battery) image = ev ? '_no_solar' : '_no_solar_no_charger';
    if (image !== this._built) this._build(image, battery, ev);
    this._apply({ solar, battery, ev });
  }

  /* The picture: only rebuilt when the installed parts change, so animations keep running. */
  _build(image, battery, ev) {
    const P = { ...L0.paths, ...(L0.paths_by_image[image] || {}) };
    const badges = { ...L0.badges, ...(L0.badges_by_image[image] || {}) };
    this._badges = badges;
    const I = `${BASE}/img/`, S = L0.sky, B = L0.soc_bar;
    const flow = (n) => `<g class="flow" style="opacity:var(--${n}-op);color:var(--${n}-c1)"><path class="halo" d="${P[n]}"/>${[1, 2, 3].map((k) =>
      `<path class="dots" d="${P[n]}" style="color:var(--${n}-c${k});opacity:var(--${n}-o${k});stroke-dasharray:var(--${n}-d${k});animation-duration:var(--${n}-dur);animation-direction:var(--${n}-dir)"/>`).join('')}</g>`;
    const moons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) =>
      `<image href="${I}moon_${i}.webp" x="${-S.moon_size / 2}" y="${-S.moon_size / 2}" width="${S.moon_size}" height="${S.moon_size}" style="opacity:var(--m${i})"/>`).join('');
    const leaders = Object.entries(badges).map(([n, b]) =>
      `<g style="opacity:var(--${n}-lead,1)"><line class="casing" x1="${b.x}" y1="${b.y}" x2="${b.to[0]}" y2="${b.to[1]}"/><line class="leader" x1="${b.x}" y1="${b.y}" x2="${b.to[0]}" y2="${b.to[1]}"/><circle class="pin" cx="${b.to[0]}" cy="${b.to[1]}" r="5"/></g>`).join('');
    const stars = Array.from({ length: 90 }, (_, i) => {
      const r = (k) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
      return `<circle class="star" cx="${Math.round(r(12.9898) * 1672)}" cy="${Math.round(8 + r(78.233) * 290)}" r="${(0.9 + r(39.425) * 1.5).toFixed(1)}" style="animation-delay:-${(r(11.135) * 6).toFixed(1)}s;animation-duration:${(3 + r(93.989) * 4).toFixed(1)}s"/>`;
    }).join('');
    const socbar = `<g style="opacity:var(--soc-on)"><rect class="soc-track" x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="9"/><rect class="soc-fill" x="${B.x + 4}" y="${B.y + 4}" width="${B.w - 8}" height="${B.h - 8}" rx="6" style="transform:scaleY(var(--soc));fill:var(--soc-c);color:var(--soc-c);animation-name:var(--soc-anim)"/></g>`;
    /* The full picture has its cables painted in; the others get them drawn. */
    const cables = !image ? '' : ['grid', 'house', 'battery', 'ev']
      .filter((n) => (n !== 'battery' || battery) && (n !== 'ev' || ev))
      .map((n) => `<path class="cable" d="${P[n]}"/><path class="shine" d="${P[n]}"/>`).join('')
      + `<circle class="gland" cx="${P.grid.split(' ')[1]}" cy="${P.grid.split(' ')[2]}" r="8"/>`;
    const pins = Object.fromEntries(Object.entries(badges).map(([n, b]) => [n, b.to]));
    const spot = (n) => { const [dx, dy, w, h] = HOTSPOTS[n]; return `<rect class="hit" data-target="${n === 'battery' ? 'battery_ring' : n}" x="${pins[n][0] + dx}" y="${pins[n][1] + dy}" width="${w}" height="${h}" rx="8"/>`; };
    const hits = (image.includes('_no_solar') ? '' : `<polygon class="hit" data-target="solar" points="${SOLAR_ROOF}"/>`)
      + spot('house') + spot('inverter') + (battery ? spot('battery') : '') + (ev ? spot('ev') : '');
    this._frame.innerHTML = `<div class="layer"><svg class="scene" viewBox="0 0 1672 941" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
<image href="${I}house_day${image}.webp" width="1672" height="941"/>
<image class="fade" href="${I}house_night${image}.webp" width="1672" height="941" style="opacity:var(--night)"/>
<path class="hit sky" data-target="sky" d="${SKY_AREA}"/>
<g class="fade" style="opacity:var(--night)">${stars}</g>
<g class="body sun" style="opacity:var(--sun-op)"><image href="${I}bg_sun.webp" x="${-S.sun_size / 2}" y="${-S.sun_size / 2}" width="${S.sun_size}" height="${S.sun_size}"/></g>
<g class="body moon" style="opacity:var(--moon-op)">${moons}</g>
${cables}
<path class="conduit" d="${P.solar}" style="opacity:var(--solar-op)"/>
${flow('grid')}${flow('house')}${flow('battery')}${flow('ev')}${flow('solar')}
${socbar}
${leaders}
${hits}
</svg></div><div class="layer overlay"></div>`;
    this._overlay = this._frame.querySelector('.overlay');
    this._built = image;
  }

  /* Numbers, colours, speeds, sun and moon. */
  _apply(has) {
    const s = this._settings, t = s.deadband_w, S = L0.sky, C = L0.colors, L = this._text;
    const style = this._card.style;
    const set = (name, value) => style.setProperty(name, value);
    const { latitude, longitude } = this._hass.config;

    const sky = skyAt(Date.now(), latitude, longitude);
    const mode = this._mode();
    const night = mode === 'light' ? false : mode === 'dark' ? true : !sky.up;
    set('--night', night ? 1 : 0);
    /* The sun is only drawn on the day picture and goes away first when it gets dark; the moon is drawn at night
       and also in daylight while it really is above the horizon. */
    const moonUp = sky.moonDay.up; /* the moon is only drawn where it really is, in daylight and at night */
    const moonXY = moonUp ? sky.moonDay.pos : sky.moon;
    /* In daylight mode while the real sun is down it fades out with its elevation: gone below -5 degrees. */
    set('--sun-op', night ? 0 : sky.up ? 1 : clamp((sky.el + 5) / 4.2, 0, 1));
    set('--moon-op', !moonUp ? 0 : night ? 1 : 0.85);
    set('--sun-odelay', night ? '0s' : '1.2s');
    set('--moon-odelay', !moonUp ? '0s' : night ? '1.2s' : '0s');
    set('--sun-x', `${S.left + S.width * sky.sun[0]}px`);
    set('--sun-y', `${S.horizon - S.height * sky.sun[1]}px`);
    set('--moon-x', `${S.left + S.width * moonXY[0]}px`);
    set('--moon-y', `${S.horizon - S.height * moonXY[1]}px`);
    set('--sun-delay', night ? '2s' : '0s');
    set('--moon-delay', moonUp ? '0s' : '2s');
    for (let i = 1; i <= 10; i++) set(`--m${i}`, sky.moonImage === i ? 1 : 0);
    const w = {
      solar: has.solar ? this._power('solar') || 0 : 0,
      battery: has.battery ? this._power('battery') || 0 : 0,
      ev: has.ev ? this._power('ev') || 0 : 0,
      grid: this._power('grid') || 0,
      house: this._power('house') || 0,
    };
    /* Dot colour = where the power comes from: everything flowing INTO the inverter colours everything flowing OUT. */
    const maxW = s.max_power_w || 10000;
    const inflow = [[C.solar, w.solar], [C.battery, Math.max(-w.battery, 0)], [C.grid, Math.max(w.grid, 0)]];
    const out = inflow.some((x) => x[1] > t) ? inflow.filter((x) => x[1] > t) : [[C.grid, 1]];
    const mixes = {
      solar: [[C.solar, 1]],
      grid: w.grid < 0 ? out : [[C.grid, 1]],
      battery: w.battery < 0 ? [[C.battery, 1]] : out,
      house: out,
      ev: out,
    };
    const SLOTS = 6;
    const dashes = (k) => (k >= 1 ? '3 27 '.repeat(k - 1) + `3 ${27 + 30 * (SLOTS - k)}` : '3 177');
    for (const [n, mix] of Object.entries(mixes)) {
      const total = mix.reduce((a, x) => a + x[1], 0) || 1;
      const parts = mix.filter((x) => x[1] / total >= 0.03).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const sum = parts.reduce((a, x) => a + x[1], 0) || 1;
      const slots = parts.map((x) => Math.max(1, Math.round((x[1] / sum) * SLOTS)));
      slots[0] = SLOTS - slots.slice(1).reduce((a, x) => a + x, 0);
      /* Speed follows the share of the system size: 0 % = slow, 100 % = full speed. */
      const dur = 180 / (15 + 135 * Math.min(1, Math.abs(w[n]) / maxW));
      set(`--${n}-op`, Math.abs(w[n]) > t ? 1 : 0);
      set(`--${n}-dir`, w[n] < 0 ? 'reverse' : 'normal');
      set(`--${n}-dur`, `${dur.toFixed(1)}s`);
      for (let k = 0; k < 3; k++) {
        const count = slots.slice(k).reduce((a, x) => a + x, 0);
        set(`--${n}-c${k + 1}`, (parts[k] || parts[0])[0]);
        set(`--${n}-o${k + 1}`, parts[k] ? 1 : 0);
        set(`--${n}-d${k + 1}`, dashes(count));
      }
    }
    for (const n of ['solar', 'battery', 'ev']) set(`--${n}-lead`, has[n] ? 1 : 0);
    let soc = has.battery ? this._number(s.entities.soc) : null;
    if (soc !== null) soc = clamp(soc, 0, 100);
    set('--soc-on', soc === null ? 0 : 1);
    set('--soc', (soc || 0) / 100);
    set('--soc-c', soc > 15 ? C.battery : '#ff9f2e');
    set('--soc-anim', w.battery > t ? 'pulse' : 'none');

    this._overlay.innerHTML = this._labels(has, soc, L);
    this._cornerContent(night);
    this._card.classList.toggle('static', this._config.clickable === false);
    this._fit();
  }

  /* Under the picture: what the solar plant has saved in total, and today's energy. */
  _panelHtml(has, L) {
    const s = this._settings, E = s.entities;
    const fmt = (v, d) => (v === null ? '–' : v.toLocaleString(L.locale, { maximumFractionDigits: d, minimumFractionDigits: d }));
    const total = has.solar && E.pv_total ? this._energy('pv_total') : null;
    let html = '';
    if (has.solar && E.pv_total) {
      const co2 = total === null ? null : total * s.co2_kg_per_kwh;
      const per = (f) => (total === null ? null : total * f);
      const tile = (img, value, unit, label) => `<div class="tile"><img src="${BASE}/img/impact/${img}.webp" alt=""><span class="tv">${fmt(value, 0)}</span><span class="tu">${esc(unit)}</span><span class="tl">${esc(label)}</span></div>`;
      html += `<div class="ph"><b>${esc(L.impact)}</b><span>${esc(L.produced)}: ${fmt(total, 0)} kWh</span></div><div class="tiles">`
        + tile('co2', co2, 'kg', L.co2) + tile('coal', per(s.coal_kg_per_kwh), 'kg', L.coal)
        + tile('gas', per(s.gas_m3_per_kwh), 'm³', L.gas) + tile('oil', per(s.oil_l_per_kwh), L.litres, L.oil)
        + tile('tree', co2 === null ? null : co2 / s.co2_kg_per_tree_year, L.trees_unit, L.trees) + '</div>';
    }
    const item = (label, value) => `<span><span class="k">${esc(label)}</span><b>${fmt(value, 1)} kWh</b></span>`;
    let today = '';
    if (has.solar && E.pv_today) today += item(L.solar_today, this._energy('pv_today'));
    if (E.import_today) today += item(L.bought, this._energy('import_today'));
    if ((has.solar || has.battery) && E.export_today) today += item(L.sold, this._energy('export_today'));
    if (today) html += `<div class="today"><b>${esc(L.today)}</b>${today}</div>`;
    if (!html) return '';
    return `<div class="pin">${html}${total === null ? '' : `<div class="note">${esc(L.impact_note)}</div>`}</div>`;
  }

  /* Arrows and time to full / empty, just under the battery's info box. */
  _batteryNote() {
    const e = this._est(), b = this._badges.battery;
    if (!e || e.flow === 0) return e ? `<div class="b batnote" data-target="battery_ring" style="left:${b.x / 16.72}%;top:${(b.y + 60) / 9.41}%;display:flex"><span class="l">${esc(this._t('Idle'))}</span></div>` : '';
    const up = e.flow === 1, txt = `${this._dur(e.mins)} ${this._t(up ? 'to full' : 'to empty')}`;
    return `<div class="b batnote" data-target="battery_ring" style="left:${b.x / 16.72}%;top:${(b.y + 60) / 9.41}%;display:flex"><span class="v"><span class="arrows" style="color:${up ? '#10b981' : '#22b8e6'}">${up ? '▲▲' : '▼▼'}</span> ${esc(txt)}</span></div>`;
  }

  _labels(has, soc, L) {
    const s = this._settings;
    const W = (v) => (v === null ? '–' : `${Math.round(Math.abs(v)).toLocaleString(L.locale)} W`);
    const badge = (n, value, extra) => {
      const b = this._badges[n];
      return `<div class="b ${n}" data-target="${n}" style="left:${b.x / 16.72}%;top:${b.y / 9.41}%;display:flex">
        <span class="l">${esc(L[n])}${extra ? ` · ${esc(extra)}` : ''}</span><span class="v">${value}</span></div>`;
    };
    const solar = has.solar ? this._power('solar') : null, bat = has.battery ? this._power('battery') : null, grid = this._power('grid');
    let inverter = this._power('inverter');
    if (!s.entities.inverter) inverter = (solar || 0) - (bat || 0);
    const gtxt = !grid ? '' : grid > 0 ? L.import : L.export;
    const btxt = !bat ? '' : bat > 0 ? L.charge : L.discharge;

    const key = ['solar', 'battery', 'grid'].filter((k) => k === 'grid' || has[k])
      .map((k) => `<span><i style="background:${L0.colors[k]}"></i>${esc(L[k])}</span>`).join('');
    this._panel.innerHTML = this._config.show_stats === false ? '' : this._panelHtml(has, L);
    const legend = `<div class="key">${key}</div>`;

    return (has.solar ? badge('solar', W(solar)) : '') + badge('house', W(this._power('house'))) + badge('inverter', W(inverter))
      + badge('grid', W(grid), gtxt) + (has.battery ? badge('battery', W(bat) + (soc === null ? '' : ` · ${Math.round(soc)} %`), btxt) + this._batteryNote() : '')
      + (has.ev ? badge('ev', W(this._power('ev'))) : '') + legend;
  }
}

const PARTS = ['solar', 'battery', 'inverter', 'grid', 'house', 'ev'];

/* Settings window of the card ("Edit card"). Which sensors are used is set on the integration. */
class HuaweiEnergyCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._render(); }

  set hass(hass) {
    this._hass = hass;
    if (this._text === undefined) { this._text = null; this._loadText(); }
    if (this._form) this._form.hass = hass;
  }

  async _loadText() {
    let language = 'en';
    try { language = (await this._hass.callWS({ type: `${DOMAIN}/config` })).language || 'en'; } catch (err) { /* not set up yet */ }
    const read = async (name) => (await fetch(`${BASE}/lang/${name}.json?v=${VERSION}`, { cache: 'no-cache' })).json();
    const en = await read('en');
    this._text = language === 'en' ? en : { ...en, ...(await read(language).catch(() => ({}))) };
    this._render();
  }

  _render() {
    const L = this._text;
    if (!L || !this._config || !this._hass) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        const config = { ...ev.detail.value };
        this._config = config;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
      });
      this.append(this._form);
    }
    const toggle = (name) => ({ name, selector: { boolean: {} } });
    this._form.hass = this._hass;
    this._form.schema = [
      toggle('show_weather'),
      { name: 'weather_entity', selector: { entity: { domain: 'weather' } } },
      toggle('show_stats'), toggle('show_mode_button'), toggle('clickable'),
      { name: 'details', type: 'expandable', title: L.ed_details, schema: PARTS.map((name) => ({ name, selector: { entity: { multiple: true } } })) },
    ];
    this._form.computeLabel = (field) => (PARTS.includes(field.name) ? L[field.name] : L[`ed_${field.name}`] || field.name);
    this._form.data = { show_weather: true, show_stats: true, show_mode_button: true, clickable: true, ...this._config };
  }
}

if (!customElements.get('huawei-modbus-card')) {
  customElements.define('huawei-modbus-card-editor', HuaweiEnergyCardEditor);
  customElements.define('huawei-modbus-card', HuaweiEnergyCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'huawei-modbus-card', name: 'Huawei Modbus Card', description: 'Animated house with live energy flows for the Huawei Modbus integration.', preview: false });
}
