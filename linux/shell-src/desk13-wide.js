// QOS 1.4 · sidebar layout for list apps in desktop windows
const D13_SPLIT = ['settings', 'notes', 'reminders'];
let d13down = null;
document.addEventListener('pointerdown', e => { d13down = e.target; }, true);
{ const _mv = mountView; mountView = function (w, v, animate) {
    if (D13.on && w.el && w.el.classList.contains('w13') && D13_SPLIT.includes(w.id)) {
      w.el.classList.add('split13');
      // a click in the sidebar replaces the detail pane instead of stacking pages
      const root = w.stack[0];
      if (root && w.stack.length > 1 && d13down && root.el.contains(d13down)) {
        while (w.stack.length > 1) { const x = w.stack.pop(); x.onLeave && x.onLeave(); x.el.remove(); }
        root.el.classList.remove('under'); animate = false; }
    }
    return _mv(w, v, animate); }; }

// keyboard shortcuts (desktop): Ctrl+M minimise, Ctrl+` / Alt+` next window, Ctrl+Alt+L lock, Super alone = Launchpad
{ let metaOnly = false;
  addEventListener('keydown', e => { if (!D13.on) return; metaOnly = e.key === 'Meta' && !e.repeat;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey && k === 'm' && WM.cur && WM.wins[WM.cur]) { e.preventDefault(); d13min(WM.cur); }
    else if ((mod || e.altKey) && e.key === '`') { e.preventDefault(); const ids = Object.keys(WM.wins).filter(i => !WM.wins[i].closing13); if (!ids.length) return;
      const n = ids[(ids.indexOf(WM.cur) + 1) % ids.length]; launch(n); }
    else if (e.ctrlKey && e.altKey && k === 'l') { e.preventDefault(); d13lock(); } }, true);
  addEventListener('keyup', e => { if (D13.on && e.key === 'Meta' && metaOnly && !$('#os > .lock')) d13launchpad(); metaOnly = false; }, true); }
