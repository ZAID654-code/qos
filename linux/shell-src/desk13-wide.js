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

// QOS 1.4: Bluetooth, Printers, USB & drives in Settings (native Debian tools via qos-daemon)
{ const _sh14 = settingsHome; settingsHome = function (ctx) { const v = _sh14(ctx), r = v.render; v.render = (b, vv) => { r(b, vv);
    const inject = () => { if (!window.QOS_LINUX || $('.hw14', b)) return; const grp = $('.lxgrp .group', b); if (!grp) return;
      const row = (k, ic, col, t, s) => `<button class="row tap hw14" data-hw14="${k}"><span class="ic xs" style="background:linear-gradient(160deg,${col[0]},${col[1]})">${svg(ic)}</span><span class="tx"><b>${t}</b><small>${s}</small></span>${svg('chev', 'class="chev"')}</button>`;
      const wifi = $('[data-lxg="wifi"]', grp);
      const html = row('bt', 'wifi', ['#60a5fa', '#1d4ed8'], 'Bluetooth', 'Headphones, mice, keyboards') + row('print', 'note', ['#a78bfa', '#6d28d9'], 'Printers', 'Add a printer or scanner') + row('drives', 'folder', ['#fbbf24', '#d97706'], 'USB &amp; drives', 'USB sticks, SD cards, other disks');
      (wifi || grp.firstElementChild).insertAdjacentHTML('afterend', html);
      $$('.hw14', grp).forEach(btn => btn.onclick = async e => { e.stopPropagation(); HW.tap(); const k = btn.dataset.hw14; let res;
        try { if (k === 'bt') res = await qd('/launch', { app: 'desktop', id: 'blueman-manager' });
          if (k === 'print') res = await qd('/launch', { app: 'desktop', id: 'system-config-printer' });
          if (k === 'drives') res = await qd('/launch', { app: 'files', path: '/media' }); } catch (err) { res = { ok: false }; }
        if (!res || res.ok === false) toast(k === 'drives' ? 'No drives found. Plug one in and try again.' : 'This tool isn’t installed on this QOS image.'); }); };
    inject(); new MutationObserver(inject).observe(b, { childList: true, subtree: true }); }; return v; }; }
