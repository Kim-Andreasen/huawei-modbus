/* Makes the "Huawei Modbus" entry in the Home Assistant sidebar blink red/yellow while there are
 * unchecked active alarms/warnings. Purely cosmetic and fully guarded: if Home Assistant changes its
 * sidebar markup this simply does nothing. Same rule as the dot inside the dashboard: only active
 * entries that are not yet checked count; all checked (or none) = normal colour, no blinking. */
(() => {
  if (window.__huaweiModbusSidebar) return;
  window.__huaweiModbusSidebar = true;
  const PATH = '/huawei-modbus';
  const STYLE_ID = 'hm-sidebar-style';
  const CSS = `
    .hm-blink-bad, .hm-blink-bad * { color:#ef4444 !important; --mdc-icon-color:#ef4444 !important; --icon-primary-color:#ef4444 !important; --primary-text-color:#ef4444 !important; }
    .hm-blink-warn, .hm-blink-warn * { color:#f59e0b !important; --mdc-icon-color:#f59e0b !important; --icon-primary-color:#f59e0b !important; --primary-text-color:#f59e0b !important; }
    .hm-blink-bad { animation:hmblink .8s ease-in-out infinite; } .hm-blink-warn { animation:hmblink 1.6s ease-in-out infinite; }
    @keyframes hmblink { 0%, 100% { opacity:1; } 50% { opacity:.25; } }`;

  function deepFind(root, test, out = [], depth = 0) {
    if (!root || depth > 12) return out;
    const kids = root.children ? [...root.children] : [];
    if (root.shadowRoot) kids.push(...root.shadowRoot.children);
    for (const k of kids) { if (test(k)) out.push(k); deepFind(k, test, out, depth + 1); }
    return out;
  }
  function items() {
    const main = document.querySelector('home-assistant');
    if (!main) return [];
    return deepFind(main, (n) => n.tagName === 'A' && (n.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '').startsWith(PATH));
  }
  function ensureStyle(item) {
    const root = item.getRootNode();
    if (root && root.nodeType === 11 && !root.getElementById(STYLE_ID)) {
      const s = document.createElement('style'); s.id = STYLE_ID; s.textContent = CSS; root.appendChild(s);
    }
  }
  let level = '';
  function apply() {
    for (const a of items()) {
      try {
        ensureStyle(a);
        a.classList.toggle('hm-blink-bad', level === 'bad');
        a.classList.toggle('hm-blink-warn', level === 'warn');
      } catch (e) { /* ignore */ }
    }
  }
  async function poll() {
    try {
      const hass = document.querySelector('home-assistant')?.hass;
      if (hass && hass.callWS) {
        const r = await hass.callWS({ type: 'huawei_modbus/alarm_log' });
        const open = ((r && r.events) || []).filter((e) => e.off === null && e.ack === null);
        level = !open.length ? '' : open.some((e) => e.type === 'Alarm') ? 'bad' : 'warn';
      }
    } catch (e) { /* not ready / no integration */ }
    apply();
  }
  setInterval(poll, 10000);
  setInterval(apply, 2000); /* the sidebar re-renders; keep the class on */
  setTimeout(poll, 3000);
})();
