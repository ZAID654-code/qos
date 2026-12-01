// QOS 1.3 · laptop desktop: menu bar, dock, Launchpad, real windows, desktop Control Centre, login screen · © 2026 Zaid
// Only runs inside linuxMode() (QOS Linux on a computer). The iPhone / web / Android builds keep the phone shell.
const D13 = { z: 30, on: false, cascade: 0 };
const M13 = {
  logo: '<svg viewBox="0 0 24 24"><circle cx="11.2" cy="11.2" r="7.2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M14.6 14.6 20 20" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.8 12.6a9 9 0 0 1 12.4 0"/><path d="M9 16.1a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="19.3" r="1.3" fill="currentColor" stroke="none"/></svg>',
  wired: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>',
  cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4.5" width="18" height="6" rx="3"/><circle cx="17.9" cy="7.5" r="1.6" fill="currentColor"/><rect x="3" y="13.5" width="18" height="6" rx="3"/><circle cx="6.1" cy="16.5" r="1.6" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13.5 2 5 13.5h6L10 22l9-12h-6.2z" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10.5" width="14" height="10" rx="2.4" fill="currentColor"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8.5"/><path d="M6.6 6.8a7.6 7.6 0 1 0 10.8 0"/></svg>',
  restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.5v4.4h-4.4"/></svg>',
  sleep: '<svg viewBox="0 0 24 24"><path d="M19 14.8A7.6 7.6 0 0 1 9.2 5a7.6 7.6 0 1 0 9.8 9.8z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>',
  rocket: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7.6" height="7.6" rx="2.2" fill="currentColor"/><rect x="13.4" y="3" width="7.6" height="7.6" rx="2.2" fill="currentColor"/><rect x="3" y="13.4" width="7.6" height="7.6" rx="2.2" fill="currentColor"/><rect x="13.4" y="13.4" width="7.6" height="7.6" rx="2.2" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.6 4.6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg>',
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.2 17a8.6 8.6 0 1 1 15.6 0"/><path d="m12 13.2 4-4.6"/><circle cx="12" cy="13.6" r="1.4" fill="currentColor"/></svg>',
};
const isDesk = () => D13.on;
const d13name = () => (S.user || 'QOS').trim() || 'QOS';
const d13initials = () => d13name().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
function d13batt() { const b = SYS && SYS.battery; if (b == null) return ''; const lv = Math.max(0, Math.min(100, Math.round(b)));
  return `<span class="bt13" title="Battery ${lv}%${SYS.charging ? ', charging' : ''}"><small>${lv}%</small><i><b style="width:${lv}%;${lv <= 15 && !SYS.charging ? 'background:#ff453a' : ''}"></b></i>${SYS.charging ? M13.bolt : ''}</span>`; }

// ---------- menu bar ----------
function d13menuBar() {
  let mb = $('#mb13'); if (!mb) { mb = h('<header id="mb13" role="menubar"></header>'); osEl.prepend(mb);
    mb.addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (!b) return; const k = b.dataset.mb, r = b.getBoundingClientRect();
      if (k === 'logo') return d13menu(r, [['About QOS', () => launch('settings')], ['System Settings…', () => launch('settings')], ['App Store…', () => launch('store')], ['Software Update…', () => { launch('settings'); const w = WM.wins.settings; if (w) makeCtx(w).push(updatesView(makeCtx(w))); }], null,
        ['Lock Screen', () => lockScreen()], ['Sleep', () => d13power('suspend')], ['Restart…', () => d13power('reboot')], ['Shut Down…', () => d13power('shutdown')]]);
      if (k === 'app') { const id = WM.cur; if (!id) return d13menu(r, [['Launchpad', () => d13launchpad()], ['Files', () => launch('files')], ['Browser', () => launch('web')]]);
        const a = APPS[id]; return d13menu(r, [['About ' + a.name, () => launch('store', { app: id })], null, ['Minimize', () => d13min(id)], ['Zoom', () => d13zoom(id)], null, ['Quit ' + a.name, () => d13close(id)]]); }
      if (k === 'cc' || k === 'net' || k === 'vol' || k === 'bat') return openCC();
      if (k === 'clock') return openCC(); }); }
  const d = new Date(), id = WM.cur, a = id && APPS[id];
  const net = SYS && SYS.wifi_ssid ? M13.wifi : navigator.onLine ? (SYS && SYS.ip ? M13.wired : M13.wifi) : '<small>Offline</small>';
  mb.innerHTML = `<div class="l"><button data-mb="logo" class="lg13" aria-label="QOS menu">${M13.logo}</button><button data-mb="app" class="an13">${esc(a ? a.name : 'Desktop')}</button></div>
    <div class="r"><button data-mb="bat" aria-label="Battery">${d13batt()}</button><button data-mb="net" aria-label="Network">${net}</button><button data-mb="vol" aria-label="Sound">${M13.vol}</button><button data-mb="cc" aria-label="Control Centre">${M13.cc}</button>
    <button data-mb="clock" class="ck13 num">${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}&nbsp;&nbsp;${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</button></div>`;
}
function d13menu(r, items) { d13closeMenus(); const m = h(`<div class="mn13" role="menu">${items.map((it, i) => it ? `<button data-i="${i}" role="menuitem">${esc(it[0])}</button>` : '<hr>').join('')}</div>`);
  osEl.append(m); const o = osEl.getBoundingClientRect(); m.style.left = Math.min(r.left - o.left, o.width - m.offsetWidth - 8) + 'px'; m.style.top = (r.bottom - o.top + 4) + 'px';
  m.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; d13closeMenus(); items[b.dataset.i][1](); }; }
function d13closeMenus() { $$('.mn13', osEl).forEach(x => x.remove()); }
async function d13power(action) { d13closeMenus(); if (action !== 'suspend') { const t = action === 'reboot' ? 'Restart' : 'Shut Down';
    if (!(await ask(t + ' now?', 'Anything that isn’t saved will be lost.', { ok: t, danger: action === 'shutdown' }))) return; }
  qd('/power', { action }).then(r => { if (r && r.ok === false) toast(r.error || 'Couldn’t do that'); }).catch(() => toast('QOS daemon isn’t responding')); }

// ---------- dock ----------
function d13dock() {
  let dk = $('#dk13'); if (!dk) { dk = h('<nav id="dk13" aria-label="Dock"></nav>'); osEl.append(dk);
    dk.addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (!b) return; HW.tap(); const id = b.dataset.dk;
      if (id === '__lp') return d13launchpad(); const w = WM.wins[id];
      if (w && WM.cur === id && !w.el.classList.contains('min13')) return d13min(id);
      launch(id, null, $('.ic', b)); });
    dk.addEventListener('contextmenu', e => { const b = e.target.closest('[data-dk]'); if (!b || b.dataset.dk === '__lp') return; e.preventDefault(); const id = b.dataset.dk, inDock = S.dock.includes(id);
      d13menu(b.getBoundingClientRect(), [['Open', () => launch(id)], [inDock ? 'Remove from Dock' : 'Keep in Dock', () => { S.dock = inDock ? S.dock.filter(x => x !== id) : S.dock.concat(id); save(); d13dock(); }], ...(WM.wins[id] ? [null, ['Quit', () => d13close(id)]] : [])]); }); }
  const pinned = S.dock.filter(id => APPS[id]), running = Object.keys(WM.wins).filter(id => APPS[id] && !pinned.includes(id));
  const item = id => `<button class="di13 ${WM.wins[id] ? 'run' : ''}" data-dk="${id}" aria-label="${esc(APPS[id].name)}">${iconHTML(id)}<span class="tip">${esc(APPS[id].name)}</span></button>`;
  dk.innerHTML = `<button class="di13" data-dk="__lp" aria-label="Launchpad"><span class="ic lp13">${M13.rocket}</span><span class="tip">Launchpad</span></button>${pinned.map(item).join('')}${running.length ? '<i class="sep13"></i>' + running.map(item).join('') : ''}`;
}

// ---------- Launchpad ----------
function d13launchpad() { if ($('#lp13')) return d13closeLP(); closeCC(); d13closeMenus();
  const all = [...new Set([...S.dock, ...homeApps()])].filter(id => APPS[id] && !APPS[id].hidden);
  const lp = h(`<div id="lp13" role="dialog" aria-label="Launchpad"><label class="lps13">${M13.search}<input placeholder="Search apps" autocomplete="off" spellcheck="false"></label><div class="lpg13"></div></div>`); osEl.append(lp);
  const grid = $('.lpg13', lp), inp = $('input', lp);
  const draw = () => { const q = inp.value.trim().toLowerCase(), list = q ? all.filter(id => APPS[id].name.toLowerCase().includes(q)) : all;
    grid.innerHTML = list.map(id => `<button class="ai" data-lp="${id}">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('') || `<div class="lpe13">No apps match “${esc(inp.value)}”</div>`; };
  draw(); inp.oninput = draw; setTimeout(() => inp.focus(), 60);
  inp.onkeydown = e => { if (e.key === 'Enter') { const f = $('[data-lp]', grid); if (f) { d13closeLP(); launch(f.dataset.lp); } } };
  lp.onclick = e => { const b = e.target.closest('[data-lp]'); if (b) { d13closeLP(); return launch(b.dataset.lp); } if (!e.target.closest('.lps13')) d13closeLP(); };
  lp.oncontextmenu = e => { const b = e.target.closest('[data-lp]'); if (!b) return; e.preventDefault(); const id = b.dataset.lp; d13menu(b.getBoundingClientRect(), [['Open', () => { d13closeLP(); launch(id); }], [S.dock.includes(id) ? 'Remove from Dock' : 'Keep in Dock', () => { S.dock = S.dock.includes(id) ? S.dock.filter(x => x !== id) : S.dock.concat(id); save(); d13dock(); }], ...(!APPS[id].core ? [null, ['Remove app', () => { d13closeLP(); uninstall(id); }]] : [])]); }; }
function d13closeLP() { const l = $('#lp13'); if (l) { l.classList.add('out'); setTimeout(() => l.remove(), 200); } }

// ---------- windows ----------
const D13_EXT = id => { const a = APPS[id]; return id === 'web' || id === 'terminal' || (/^w_/.test(id) && a && a.web) || (a && a.lx); };
function d13place(w) { const o = osEl.getBoundingClientRect(), W = Math.min(1080, o.width - 140), H = Math.min(720, o.height - 150), n = D13.cascade++ % 6;
  Object.assign(w.el.style, { width: W + 'px', height: H + 'px', left: Math.round((o.width - W) / 2 + (n - 2) * 26) + 'px', top: Math.round(Math.max(40, (o.height - H) / 2 - 22 + (n - 2) * 22)) + 'px' }); }
function d13focus(id) { const w = id && WM.wins[id]; Object.values(WM.wins).forEach(x => x.el.classList.toggle('focus13', x === w));
  if (w) { w.el.style.zIndex = ++D13.z; WM.cur = id; } else WM.cur = null; d13menuBar(); d13dock(); }
function d13top(except) { const vis = Object.values(WM.wins).filter(x => x.id !== except && !x.el.classList.contains('min13') && !x.closing13); vis.sort((a, b) => (+b.el.style.zIndex || 0) - (+a.el.style.zIndex || 0)); return vis[0] ? vis[0].id : null; }
function d13min(id) { const w = WM.wins[id]; if (!w) return; const a = APPS[id]; a.hide && a.hide(makeCtx(w)); w.el.classList.add('min13'); w.hidden = true; d13focus(d13top(id)); }
function d13zoom(id) { const w = WM.wins[id]; if (!w) return; const s = w.el.style;
  if (w.zoom13) { Object.assign(s, w.zoom13); w.zoom13 = null; w.el.classList.remove('max13'); }
  else { w.zoom13 = { left: s.left, top: s.top, width: s.width, height: s.height }; const o = osEl.getBoundingClientRect(); Object.assign(s, { left: '0px', top: '28px', width: o.width + 'px', height: (o.height - 28) + 'px' }); w.el.classList.add('max13'); } }
function d13close(id) { const w = WM.wins[id]; if (!w) return; w.closing13 = true; w.el.classList.add('closing13'); closeApp(id); setTimeout(() => { d13dock(); }, 340); }
function d13bindWin(w) { const el = w.el, tb = $('.tb13', el);
  el.addEventListener('pointerdown', () => { if (WM.cur !== w.id) d13focus(w.id); }, true);
  tb.addEventListener('click', e => { const b = e.target.closest('[data-wb]'); if (!b) return; e.stopPropagation(); const k = b.dataset.wb; if (k === 'c') d13close(w.id); if (k === 'm') d13min(w.id); if (k === 'z') d13zoom(w.id); });
  tb.addEventListener('dblclick', e => { if (!e.target.closest('[data-wb]')) d13zoom(w.id); });
  let drag = null; tb.addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('[data-wb]')) return; drag = { x: e.clientX - el.offsetLeft, y: e.clientY - el.offsetTop }; tb.setPointerCapture(e.pointerId); el.classList.add('drag13'); });
  tb.addEventListener('pointermove', e => { if (!drag) return; if (w.zoom13) { d13zoom(w.id); drag.x = el.offsetWidth / 2; } const o = osEl.getBoundingClientRect();
    el.style.left = Math.max(-el.offsetWidth + 120, Math.min(o.width - 120, e.clientX - drag.x)) + 'px'; el.style.top = Math.max(28, Math.min(o.height - 60, e.clientY - drag.y)) + 'px'; });
  tb.addEventListener('pointerup', () => { drag = null; el.classList.remove('drag13'); });
  const rs = $('.rs13', el); let r0 = null;
  rs.addEventListener('pointerdown', e => { r0 = { x: e.clientX, y: e.clientY, w: el.offsetWidth, h: el.offsetHeight }; rs.setPointerCapture(e.pointerId); el.classList.add('drag13'); e.stopPropagation(); });
  rs.addEventListener('pointermove', e => { if (!r0) return; el.style.width = Math.max(460, r0.w + e.clientX - r0.x) + 'px'; el.style.height = Math.max(320, r0.h + e.clientY - r0.y) + 'px'; });
  rs.addEventListener('pointerup', () => { r0 = null; el.classList.remove('drag13'); }); }
function d13launch(id, arg) { const a = APPS[id]; closeCC(); d13closeLP(); d13closeMenus(); while (closeTop());
  if (!installed(id) && !a.hidden) { S.installed.push(id); save(); }
  let w = WM.wins[id];
  if (w) { const was = w.el.classList.contains('min13'); w.el.classList.remove('hide', 'min13'); w.hidden = false; if (was || WM.cur !== id) a.show && a.show(makeCtx(w), arg); if (arg != null && a.reopen) a.reopen(makeCtx(w), arg); }
  else { w = { id, data: {}, stack: [] };
    w.el = h(`<section class="win w13" aria-label="${esc(a.name)}"><div class="tb13"><span class="tl13"><button data-wb="c" aria-label="Close"></button><button data-wb="m" aria-label="Minimize"></button><button data-wb="z" aria-label="Zoom"></button></span><b>${esc(a.name)}</b></div><div class="views"></div><i class="rs13"></i></section>`);
    WM.wins[id] = w; osEl.insertBefore(w.el, $('#dk13')); d13place(w); d13bindWin(w);
    try { a.open(makeCtx(w), arg); } catch (e) { console.error(e); mountView(w, { title: a.name, render: b => b.innerHTML = `<div class="empty">${svg('info')}<b>${esc(a.name)} couldn’t start</b><span>${esc(e.message)}</span></div>` }); }
    w.el.classList.add('open13'); setTimeout(() => w.el.classList.remove('open13'), 400); }
  d13focus(id); RECENT.unshift(id); RECENT.splice(0, RECENT.length, ...new Set(RECENT)); }

// ---------- Control Centre (desktop) ----------
function d13cc() { if ($('#cc13')) return closeCC(); d13closeMenus(); d13closeLP(); while (closeTop());
  const dark = document.documentElement.dataset.theme === 'night', s = SYS || {}, now = (window.NowPlaying && NowPlaying()) || null;
  const net = s.wifi_ssid ? s.wifi_ssid : navigator.onLine ? (s.ip ? 'Wired network' : 'Connected') : 'Not connected';
  const slider = (k, ic, label, val) => `<div class="cm13 sl13"><b>${label}</b><label class="rg13 ${val == null ? 'off' : ''}">${ic}<input type="range" min="${k === 'brightness' ? 5 : 0}" max="100" value="${val == null ? 100 : val}" data-set="${k}" ${val == null ? 'disabled' : ''}></label>${val == null ? `<small>${k === 'brightness' ? 'This screen’s brightness is set by the computer' : 'No sound device found'}</small>` : ''}</div>`;
  const cc = h(`<div id="cc13" role="dialog" aria-label="Control Centre"><div class="ccr13">
      <div class="cm13 big13"><button class="tg13 ${navigator.onLine ? 'on' : ''}" data-k="wifi">${M13.wifi}<span><b>Network</b><small>${esc(net)}</small></span></button>
        <button class="tg13 ${dark ? 'on' : ''}" data-k="theme">${M13.moon}<span><b>Dark Mode</b><small>${dark ? 'On' : 'Off'}</small></span></button>
        <button class="tg13 ${S.lite ? 'on' : ''}" data-k="lite">${M13.speed}<span><b>Speed Mode</b><small>${S.lite ? 'On: fewer effects' : 'Off: full effects'}</small></span></button></div>
      <div class="ccc13"><button class="cm13 sq13" data-k="lock">${M13.lock}<small>Lock</small></button><button class="cm13 sq13" data-k="settings">${M13.gear}<small>Settings</small></button>${s.battery != null ? `<div class="cm13 sq13 bt">${d13batt()}<small>${SYS.charging ? 'Charging' : 'Battery'}</small></div>` : `<button class="cm13 sq13" data-k="power">${M13.power}<small>Power</small></button>`}</div></div>
    ${slider('brightness', M13.sun, 'Display', s.brightness)}${slider('volume', M13.vol, 'Sound', s.volume)}
    ${now ? `<div class="cm13 np13"><span><b>${esc(now.title)}</b><small>${esc(now.sub || '')}</small></span><button data-np>${svg(now.playing ? 'pause' : 'play')}</button></div>` : ''}
    <div class="cm13 nt13"><div class="h"><b>Notifications</b>${NOTIF.length ? '<button data-clear>Clear</button>' : ''}</div>${NOTIF.length ? NOTIF.slice(0, 5).map((n, i) => `<button class="row" data-n="${i}">${iconHTML(n.app, 'xs')}<span class="tx"><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small></span><small class="t">${ago(n.t)}</small></button>`).join('') : '<p>No new notifications</p>'}</div>
    <div class="pw13"><button data-p="suspend">${M13.sleep}<small>Sleep</small></button><button data-p="reboot">${M13.restart}<small>Restart</small></button><button data-p="shutdown">${M13.power}<small>Shut Down</small></button></div></div>`);
  osEl.append(cc);
  let tm = null; $$('[data-set]', cc).forEach(r => r.oninput = () => { const k = r.dataset.set, v = +r.value; if (SYS) SYS[k] = v; clearTimeout(tm); tm = setTimeout(() => qd('/set', { [k]: v }).catch(() => {}), 120); });
  cc.onclick = e => { const t = e.target.closest('[data-k]'), n = e.target.closest('[data-n]'), p = e.target.closest('[data-p]');
    if (t) { HW.tap(); const k = t.dataset.k;
      if (k === 'theme') { S.theme = dark ? 'paper' : 'night'; save(); applyTheme(); }
      if (k === 'lite') { S.lite = !S.lite; S.liteUser = true; save(); applyLite(); }
      if (k === 'wifi') { closeCC(); return launch('settings'); } if (k === 'lock') { closeCC(); return lockScreen(); } if (k === 'settings') { closeCC(); return launch('settings'); }
      if (k === 'power') { closeCC(); return d13menu(t.getBoundingClientRect(), [['Sleep', () => d13power('suspend')], ['Restart…', () => d13power('reboot')], ['Shut Down…', () => d13power('shutdown')]]); }
      closeCC(); setTimeout(d13cc, 10); return; }
    if (p) { closeCC(); return d13power(p.dataset.p); }
    if (e.target.closest('[data-np]')) { window.NowPlayingToggle && NowPlayingToggle(); closeCC(); setTimeout(d13cc, 40); return; }
    if (e.target.closest('[data-clear]')) { NOTIF.length = 0; Store.set('notifs', NOTIF); closeCC(); setTimeout(d13cc, 10); return; }
    if (n) { const x = NOTIF[n.dataset.n]; closeCC(); launch(x.open || x.app, x.arg); } }; }

// ---------- login / lock screen (desktop) ----------
function d13lock() { if ($('#os > .lock')) return; d13closeMenus(); d13closeLP(); closeCC();
  const pin = S.pin ? String(S.pin) : '';
  const el = h(`<div class="lock lock13" role="dialog" aria-label="Locked"><div class="lk13t"><div class="dt"></div><div class="tm num"></div></div>
    <div class="lk13u"><div class="av13">${esc(d13initials())}</div><b>${esc(d13name())}</b>
      ${pin ? `<form class="pf13"><input type="password" inputmode="numeric" autocomplete="off" placeholder="Enter Password" aria-label="Password"><button aria-label="Log in">${M13.arrow}</button></form><small class="hint13">Your QOS passcode</small>`
            : `<button class="go13">Log In ${M13.arrow}</button><small class="hint13">Press Enter or click to log in</small>`}</div>
    <div class="lk13p"><button data-p="suspend">${M13.sleep}<small>Sleep</small></button><button data-p="reboot">${M13.restart}<small>Restart</small></button><button data-p="shutdown">${M13.power}<small>Shut Down</small></button></div></div>`);
  osEl.append(el); { const hm = $('#home'), cs = hm && getComputedStyle(hm); if (cs && cs.backgroundImage && cs.backgroundImage !== 'none') { el.style.backgroundImage = cs.backgroundImage; el.style.backgroundColor = cs.backgroundColor; } }
  const tick = () => { const n = new Date(); $('.tm', el).textContent = n.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, ''); $('.dt', el).textContent = n.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
  tick(); const iv = setInterval(tick, 10000);
  const open = () => { clearInterval(iv); removeEventListener('keydown', key, true); el.classList.add('out13'); setTimeout(() => { el.remove(); d13menuBar(); HW.chime(); }, 380); };
  const inp = $('input', el);
  const key = e => { if (!el.isConnected) return removeEventListener('keydown', key, true); if (!pin && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } else if (pin && document.activeElement !== inp && e.key.length === 1) inp.focus(); };
  addEventListener('keydown', key, true);
  if (pin) { setTimeout(() => inp.focus(), 80); $('form', el).onsubmit = e => { e.preventDefault(); if (inp.value === pin) return open(); inp.value = ''; $('.lk13u form', el).animate([{ transform: 'translateX(-12px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'none' }], 360); $('.hint13', el).textContent = 'Wrong password, try again'; };
    inp.oninput = () => { if (inp.value.length >= pin.length && inp.value === pin) open(); }; }
  else $('.go13', el).onclick = open;
  $$('[data-p]', el).forEach(b => b.onclick = () => d13power(b.dataset.p)); }

// ---------- switch the shell into desktop mode ----------
function desk13Init() { if (D13.on) return; D13.on = true; document.documentElement.classList.add('desk13');
  const _launch = launch; launch = function (id, arg, fromEl) { if (!APPS[id]) return; if (D13_EXT(id)) { d13closeLP(); return _launch(id, arg, fromEl); } return d13launch(id, arg); };
  goHome = function () { while (closeTop()); closeCC(); d13closeLP(); d13closeMenus(); const cur = WM.cur; d13focus(d13top(cur)); };
  goBack = function () { if (closeTop()) return; if ($('#cc13') || $('#cc')) return closeCC(); if ($('#lp13')) return d13closeLP(); if ($('.mn13')) return d13closeMenus(); const w = WM.cur && WM.wins[WM.cur]; if (!w) return; const v = w.stack[w.stack.length - 1]; if (v && v.onBack && v.onBack() === true) return; popView(w); };
  const _openCC = openCC; openCC = function () { return d13cc(); };
  const _closeCC = closeCC; closeCC = function () { const c = $('#cc13'); if (c) { c.classList.add('out'); setTimeout(() => c.remove(), 180); } _closeCC(); };
  lockScreen = d13lock;
  drawSB = function () { d13menuBar(); };
  const _bh = buildHome; buildHome = function () { const home = $('#home'); if (!home) return; home.innerHTML = '<div class="desk13bg"></div>'; applyWall(); d13dock(); };
  home13click();
  d13menuBar(); buildHome(); setInterval(d13menuBar, 15000);
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'q' && WM.cur) { e.preventDefault(); d13close(WM.cur); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w' && WM.cur) { e.preventDefault(); d13close(WM.cur); }
    if (e.key === 'F4' || (e.altKey && e.key === ' ') || e.key === 'Meta' && false) d13launchpad(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.mn13,[data-mb],#dk13')) d13closeMenus(); if ($('#cc13') && !e.target.closest('#cc13,[data-mb]')) closeCC(); }, true);
  // a lock screen opened before the switch is the phone one: swap it for the desktop login
  const old = $('#os > .lock:not(.lock13)'); if (old) { old.remove(); d13lock(); }
}
function home13click() { const home = $('#home'); if (!home || home._d13) return; home._d13 = true;
  home.addEventListener('pointerdown', e => { if (e.target === home || e.target.classList.contains('desk13bg')) d13focus(null); });
  home.addEventListener('dblclick', e => { if (e.target === home || e.target.classList.contains('desk13bg')) d13launchpad(); }); }
{ const _lm13 = linuxMode; linuxMode = function (p) { _lm13(p); try { desk13Init(); } catch (e) { console.error('desk13', e); } }; }
