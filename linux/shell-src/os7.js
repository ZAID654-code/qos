// QOS 7 · realistic system layer · © 2026 Zaid
// Springs + gestures, setup assistant with real consent, internet gating, Claude-powered web in the Claude app.
const QOS_V = '7.4', TERMS_V = '2026.12';
for (const [k, v] of Object.entries({ setup7: false, net: false, netAt: 0, terms: '', termsAt: 0, last: '', birthday: '', country: 'Jordan', clock24: false, zoom: 1, reduce: false, notif: false, theme7: true }))
  if (S[k] === undefined) S[k] = v;
if (S.theme7 && S.theme === 'paper' && !S.setup7) S.theme = 'auto';
const REDUCE = () => S.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const rubber = (o, d, c = .55) => (o * d * c) / (d + c * Math.abs(o));
const project = (v, d = .998) => (v / 1000) * d / (1 - d);
const netOK = () => !!S.net;

// ---------- spring (Apple's damping + response) ----------
function spring({ from = 0, to = 1, v = 0, response = .4, damping = 1, onUpdate, onDone }) {
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response; let x = from, vel = v, last = performance.now(), raf = 0, tm = 0, dead = false; const sc = Math.max(1, Math.abs(to - from));
  const api = { stop() { dead = true; cancelAnimationFrame(raf); clearTimeout(tm); }, get value() { return x; }, get velocity() { return vel; } };
  const upd = y => { try { onUpdate(y); } catch (e) { console.error(e); } };
  if (REDUCE()) { upd(to); onDone && onDone(); return api; }
  const tick = () => { raf = requestAnimationFrame(step); clearTimeout(tm); tm = setTimeout(() => { cancelAnimationFrame(raf); step(); }, 50); };
  const step = () => { if (dead) return; clearTimeout(tm); const t = performance.now(); const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; const n = Math.max(1, Math.ceil(dt / .004)), hh = dt / n;
    for (let i = 0; i < n; i++) { vel += (-k * (x - to) - c * vel) * hh; x += vel * hh; }
    if (Math.abs(vel) < .02 * sc && Math.abs(x - to) < .0025 * sc) { x = to; dead = true; upd(to); onDone && onDone(); return; } upd(x); tick(); };
  tick(); return api; }
// velocity tracker
const VT = () => { const pts = []; return { add(x, y) { const t = performance.now(); pts.push({ x, y, t }); while (pts.length > 2 && t - pts[0].t > 100) pts.shift(); },
  v() { if (pts.length < 2 || performance.now() - pts[pts.length - 1].t > 90) return { x: 0, y: 0 }; const a = pts[0], b = pts[pts.length - 1], dt = Math.max(1, b.t - a.t) / 1000; return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt }; } }; };

// ---------- realistic wallpapers ----------
WALLS.length = 0; WALLS.push(
  'radial-gradient(120% 70% at 15% 5%,#ff8a5c 0,transparent 55%),radial-gradient(90% 60% at 95% 25%,#7b61ff 0,transparent 60%),radial-gradient(110% 70% at 30% 100%,#00b3ff 0,transparent 60%),linear-gradient(160deg,#ff5f6d,#3a1c71)',
  'radial-gradient(100% 70% at 80% 0%,#ffd5a8 0,transparent 55%),radial-gradient(120% 80% at 0% 60%,#f8a5c2 0,transparent 60%),radial-gradient(90% 70% at 90% 100%,#9ad0ff 0,transparent 60%),#f7efe6',
  'radial-gradient(90% 60% at 20% 10%,#1fd1a5 0,transparent 55%),radial-gradient(100% 70% at 100% 50%,#0f7bff 0,transparent 60%),radial-gradient(120% 80% at 10% 100%,#3b1d8f 0,transparent 65%),#06101f',
  'radial-gradient(110% 70% at 50% -10%,#ffb347 0,transparent 55%),radial-gradient(120% 80% at 100% 100%,#c2185b 0,transparent 60%),radial-gradient(100% 80% at 0% 80%,#6a1b9a 0,transparent 60%),#1a0b1e',
  'radial-gradient(100% 60% at 30% 0%,#3a3a40 0,transparent 60%),radial-gradient(100% 80% at 100% 100%,#1f2a44 0,transparent 60%),#050506',
  'linear-gradient(180deg,#9fd7ff 0%,#cfe9ff 38%,#ffe3c4 62%,#e4a77a 63%,#b9714a 78%,#6d3b26 100%)');
if (S.wall >= WALLS.length) S.wall = 0;

// ---------- status bar + island ----------
const fmtClock = d => S.clock24 ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '');
drawSB = function () { const sb = $('#sb'); if (!sb) return; const d = new Date(), b = HW.bat;
  sb.classList.toggle('on-wall', !WM.cur || !!$('#os > .lock'));
  const batt = b ? `<span class="batt num" aria-label="Battery ${Math.round(b.level * 100)}%">${b.charging ? '⚡' : ''}<i><b style="width:${Math.round(b.level * 100)}%;${b.level < .2 && !b.charging ? 'background:#ff3b30' : ''}"></b></i></span>` : '';
  sb.innerHTML = `<span class="num">${fmtClock(d)}</span><span class="r">${NAT ? '<span class="sig"><i></i><i></i><i></i><i></i></span>' : ''}${navigator.onLine ? svg('wifi') : '<small>Offline</small>'}${!netOK() && navigator.onLine ? '<small style="opacity:.7">Net off</small>' : ''}${batt}</span>`; };
function island() { let el = $('#island'); if (!el) { el = h('<div id="island" aria-live="polite"><span class="l"></span><span class="r"></span></div>'); osEl.append(el); el.onclick = () => { if (window.RADIO && RADIO.st) launch('radio'); else if (window.MusicNow) launch('music'); } }
  const np = window.NowPlaying && NowPlaying(); const on = np && np.playing;
  el.classList.toggle('act', !!on); if (on) { $('.l', el).innerHTML = `${svg('music', 'style="width:16px;height:16px"')}<span style="max-width:110px;overflow:hidden;text-overflow:ellipsis">${esc(np.title)}</span>`; $('.r', el).innerHTML = '<span class="bars"><i></i><i></i><i></i></span>'; } }
setInterval(() => osEl && island(), 1000);

// ---------- window motion ----------
function iconRect(id) { const e = $(`#home [data-app="${id}"] .ic`); if (!e) return null; const r = e.getBoundingClientRect(), o = osEl.getBoundingClientRect(); return r.width && r.left >= o.left - 2 && r.right <= o.right + 2 ? r : null; }
function rectState(r, op = 0, rad = .23) { const o = osEl.getBoundingClientRect(), s = r.width / o.width; return { tx: r.left + r.width / 2 - o.left - o.width / 2, ty: r.top + r.height / 2 - o.top - o.height / 2, s, r: rad > 1 ? rad / s : r.width * rad / s, o: op }; }
function winTarget(id) { const o = osEl.getBoundingClientRect(), r = iconRect(id); if (!r) return { tx: 0, ty: o.height * .1, s: .6, r: 60, o: 0 };
  const s = r.width / o.width; return { tx: r.left + r.width / 2 - o.left - o.width / 2, ty: r.top + r.height / 2 - o.top - o.height / 2, s, r: r.width * .23 / s, o: 0 }; }
const FULL = { tx: 0, ty: 0, s: 1, r: 0, o: 1 };
function paintWin(w, st) { const e = w.el; w.st = st; e.style.transform = st.s === 1 && !st.tx && !st.ty ? '' : `translate(${st.tx}px,${st.ty}px) scale(${st.s})`; e.style.borderRadius = st.r ? st.r + 'px' : ''; e.style.opacity = st.o; e.classList.toggle('dragging', st.s < .999); }
let HP = 0; function paintHome(p) { HP = p; const hm = $('#home'); if (!hm) return; hm.style.transform = p ? `scale(${1 - .07 * p})` : ''; hm.style.filter = p ? `brightness(${1 - .35 * p}) blur(${4 * p}px)` : ''; }
function tweenWin(w, from, to, { v = 0, response = .42, damping = 1, done } = {}) { w.anim && w.anim.stop(); const toFull = to.o === 1, hp0 = HP;
  w.anim = spring({ from: 0, to: 1, v, response, damping, onUpdate: q => { const qq = Math.max(0, q); const o = toFull ? 1 - (1 - Math.min(1, qq)) ** 4 : Math.max(0, 1 - Math.min(1, qq) ** 6);
    paintWin(w, { tx: lerp(from.tx, to.tx, q), ty: lerp(from.ty, to.ty, q), s: lerp(from.s, to.s, q), r: lerp(from.r, to.r, Math.min(1, qq)), o: Math.max(from.o === 1 && toFull ? 1 : 0, o) });
    if (toFull && WM.cur === w.id) paintHome(lerp(hp0, 1, Math.min(1, qq))); }, onDone: () => { w.anim = null; done && done(); } }); }

const _launch = launch;
launch = async function (id, arg, fromEl) { const a = APPS[id]; if (!a) return;
  if (a.net && !netOK()) { if (!(await askNet(a))) return; }
  if (IN_CLAUDE && a.net && !['web', 'ask'].includes(id) && !Store.get('cl_ok_' + id, false)) { const r = await claudeNote(a); if (r === 'ask') return launch('ask'); if (r !== 'open') return; }
  const wasOpen = !!WM.wins[id] && WM.cur === id; await _launch(id, arg, fromEl); const w = WM.wins[id]; if (!w || wasOpen) return;
  w.el.classList.remove('opening'); w.el.classList.remove('hide'); $('#home').classList.remove('away');
  const from = w.st && w.st.s < 1 ? w.st : fromEl && fromEl.classList.contains('holder') ? rectState(fromEl.getBoundingClientRect(), 1, 30) : winTarget(id); paintWin(w, from); drawSB(); tweenWin(w, from, FULL, { response: .45 }); };

goHome = function (opts = {}) { while (closeTop()); closeCC(); closeRecents(); const w = WM.cur && WM.wins[WM.cur];
  if (w) { const a = APPS[w.id]; a.hide && a.hide(makeCtx(w)); w.onHide && w.onHide(); w.hidden = true; const id = w.id; WM.cur = null;
    if (opts.instant) { w.el.classList.add('hide'); paintWin(w, FULL); paintHome(0); }
    else { const from = w.st || FULL; tweenWin(w, from, winTarget(id), { v: opts.v || 0, response: .4, done: () => { if (WM.cur !== id) { w.el.classList.add('hide'); paintWin(w, FULL); } } });
      spring({ from: HP, to: 0, response: .4, onUpdate: paintHome }); } }
  WM.cur = null; $('#home').classList.remove('away'); drawSB(); };
const _closeApp = closeApp; closeApp = function (id) { const w = WM.wins[id]; if (w && w.anim) w.anim.stop(); _closeApp(id); };

// swipe-up home bar: 1:1 tracking, projection, pause = app switcher
bindBar = function (w) { const bar = $('.wbar', w.el); let y0 = null, x0 = 0, vt, H = 0, moved = false, pauseT = 0, pausedAt = 0;
  bar.onpointerdown = e => { if (y0 != null) return; y0 = e.clientY; x0 = e.clientX; vt = VT(); vt.add(e.clientX, e.clientY); H = osEl.clientHeight; moved = false; pausedAt = 0; w.anim && w.anim.stop(); bar.setPointerCapture(e.pointerId); };
  bar.onpointermove = e => { if (y0 == null) return; vt.add(e.clientX, e.clientY); const dy = y0 - e.clientY, dx = e.clientX - x0; if (!moved && Math.abs(dy) < 6) return; moved = true;
    const up = dy > 0 ? dy : rubber(dy, H) ; const s = 1 - Math.min(up / H, 1) * .55; paintWin(w, { tx: dx * .9, ty: -Math.max(0, up) * .55 + (dy < 0 ? -up : 0), s: Math.min(1, s), r: 44, o: 1 }); paintHome(Math.max(0, s - .45) / .55);
    clearTimeout(pauseT); pausedAt = 0; if (dy > 110) pauseT = setTimeout(() => { pausedAt = Date.now(); HW.buzz(8); }, 160); };
  const end = e => { if (y0 == null) return; clearTimeout(pauseT); const dy = y0 - e.clientY; y0 = null; const v = vt.v();
    if (!moved) { HW.tap(); return goHome(); }
    if (pausedAt && v.y > -500) return openRecents(w.id);
    const proj = dy + project(-v.y); if (proj > H * .3) { HW.tap(); return goHome({ v: Math.min(4, Math.max(0, -v.y / H)) }); }
    tweenWin(w, w.st || FULL, FULL, { response: .35, damping: .86 }); };
  bar.onpointerup = end; bar.onpointercancel = end; };

// ---------- app switcher ----------
function openRecents(curId) { closeRecents(); const ids = RECENT.filter(id => WM.wins[id]); const o = osEl.getBoundingClientRect();
  const cur = curId && WM.wins[curId]; if (cur) { cur.anim && cur.anim.stop(); cur.el.classList.add('hide'); paintWin(cur, FULL); cur.hidden = true; WM.cur = null; paintHome(0); drawSB(); }
  const r = h(`<div id="recents" role="dialog" aria-label="Open apps">${ids.length ? ids.map(id => `<div class="rcard" data-id="${id}"><div class="lab2">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></div><div class="holder"></div></div>`).join('') : '<div class="empty2">No open apps</div>'}</div>`);
  osEl.append(r);
  $$('.rcard', r).forEach(c => { const w = WM.wins[c.dataset.id], top = w.stack[w.stack.length - 1], cw = $('.holder', c).clientWidth || o.width * .6; if (top) { const cl = top.el.cloneNode(true); cl.querySelectorAll('iframe,video,audio,canvas').forEach(x => x.replaceWith(h('<div style="width:100%;aspect-ratio:16/9;background:var(--sunk)"></div>'))); cl.classList.remove('under', 'enter'); Object.assign(cl.style, { width: o.width + 'px', height: o.height + 'px', transform: `scale(${cw / o.width})`, transformOrigin: '0 0', pointerEvents: 'none', position: 'absolute', left: 0, top: 0 }); $('.holder', c).append(cl); }
    let y0 = null, vt, dy = 0; c.onpointerdown = e => { y0 = e.clientY; dy = 0; vt = VT(); vt.add(0, e.clientY); };
    c.onpointermove = e => { if (y0 == null) return; vt.add(0, e.clientY); dy = e.clientY - y0; if (Math.abs(dy) > 8) { c.setPointerCapture(e.pointerId); c.style.transform = `translateY(${dy < 0 ? dy : rubber(dy, 300)}px)`; } };
    c.onpointerup = e => { if (y0 == null) return; y0 = null; const v = vt.v().y; if (Math.abs(dy) < 8) { closeRecents(); return launch(c.dataset.id, null, $('.holder', c)); }
      if (dy + project(v) < -160) { HW.tap(); const id = c.dataset.id; spring({ from: dy, to: -o.height, v, response: .3, onUpdate: y => c.style.transform = `translateY(${y}px)`, onDone: () => { c.remove(); closeApp(id); if (!$('#recents .rcard')) closeRecents(); } }); }
      else spring({ from: dy, to: 0, response: .3, damping: .8, onUpdate: y => c.style.transform = `translateY(${y}px)` }); }; });
  r.addEventListener('click', e => { if (e.target === r) closeRecents(); });
  const first = $('.rcard', r); if (first) r.scrollLeft = 0; r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: REDUCE() ? 1 : 200 }); }
function closeRecents() { const r = $('#recents'); if (r) { r.remove(); } }
window.QOS_recents = () => openRecents(WM.cur);

// ---------- control centre pull-down (follows the finger) ----------
const _openCC = openCC; openCC = function () { _openCC(); const c = $('#cc'); if (c) { $$('.cct span', c).forEach(s => { if (s.textContent === '1-bit') s.textContent = 'Classic'; }); const g = $('.ccg', c); if (g && !$('[data-rec]', c)) { G.switcher = G.switcher || '<rect x="7" y="3" width="10" height="15" rx="2.5"/><path d="M4 7v11a3 3 0 0 0 3 3h8"/>'; const b = h(`<button class="cct" data-rec aria-label="App switcher">${svg('switcher')}<span>Switcher</span></button>`); b.onclick = e => { e.stopPropagation(); closeCC(); openRecents(WM.cur); }; g.append(b); } } };
function bindSB() { const sb = $('#sb'); let y0 = null, vt, moved = false, H = 0;
  sb.onpointerdown = e => { y0 = e.clientY; vt = VT(); vt.add(0, e.clientY); moved = false; H = osEl.clientHeight; sb.setPointerCapture(e.pointerId); };
  sb.onpointermove = e => { if (y0 == null) return; vt.add(0, e.clientY); const dy = e.clientY - y0; if (!moved && dy < 8) return;
    if (!moved) { moved = true; if (!$('#cc')) openCC(); const c = $('#cc'); if (c) c.style.animation = 'none'; }
    const c = $('#cc'); if (!c) return; const p = Math.min(1.08, dy / (H * .35)); const pp = p > 1 ? 1 + rubber(p - 1, 1) * .1 : p; c.style.opacity = Math.min(1, pp * 1.4); c.style.transform = `translateY(${(pp - 1) * 80}px) scale(${.96 + .04 * Math.min(1, pp)})`; };
  sb.onpointerup = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; const c = $('#cc'); if (!moved) { HW.tap(); return openCC(); } if (!c) return;
    const v = vt.v().y, p = Math.min(1, dy / (H * .35)), open = dy + project(v) > H * .2;
    spring({ from: p, to: open ? 1 : 0, v: v / (H * .35), response: .34, damping: open ? .86 : 1, onUpdate: q => { c.style.opacity = Math.min(1, Math.max(0, q) * 1.4); c.style.transform = `translateY(${(q - 1) * 80}px) scale(${.96 + .04 * Math.min(1, Math.max(0, q))})`; }, onDone: () => { if (!open) c.remove(); else c.style.transform = ''; } }); };
  sb.onpointercancel = () => { y0 = null; }; }

// ---------- home: edit mode (jiggle, remove, drag to reorder) ----------
iconMenu = async function (id) { const a = APPS[id]; if ($('#home').classList.contains('edit')) return;
  const opts = [{ t: 'Open', icon: 'chev' }, { t: 'Edit Home Screen', icon: 'grid' }, { t: S.dock.includes(id) ? 'Remove from dock' : 'Add to dock', icon: 'plus' }, { t: 'About this app', icon: 'info' }];
  if (!a.core) opts.push({ t: 'Remove app', icon: 'trash', danger: true });
  const r = await sheet(a.name, opts, a.desc);
  if (r === 0) launch(id); if (r === 1) editHome(); if (r === 2) { if (S.dock.includes(id)) S.dock = S.dock.filter(x => x !== id); else { if (S.dock.length >= 4) S.dock.pop(); S.dock.unshift(id); } save(); buildHome(); }
  if (r === 3) launch('store', { app: id }); if (r === 4) uninstall(id); };
function editHome() { const hm = $('#home'); hm.classList.add('edit'); HW.buzz(12);
  $$('.ai[data-app]', hm).forEach(b => { if (!APPS[b.dataset.app].core && !$('.rm', b)) b.prepend(h(`<span class="rm" data-rm="${b.dataset.app}" aria-label="Remove">–</span>`)); });
  if (!$('.editbar', hm)) { const d = h('<button class="btn sm pri editbar">Done</button>'); d.onclick = e => { e.stopPropagation(); hm.classList.remove('edit'); buildHome(); }; hm.append(d); }
  if (hm._edit) return; hm._edit = true; let drag = null;
  hm.addEventListener('click', e => { if (!hm.classList.contains('edit')) return; const rm = e.target.closest('[data-rm]'); if (!e.target.closest('.editbar')) { e.stopPropagation(); e.preventDefault(); }
    if (rm) uninstall(rm.dataset.rm).then(ok => { if (ok) setTimeout(editHome, 50); }); }, true);
  hm.addEventListener('pointerdown', e => { if (!hm.classList.contains('edit')) return; const b = e.target.closest('.page .ai[data-app]'); if (!b || e.target.closest('[data-rm]')) return; const r = b.getBoundingClientRect(); drag = { b, x0: e.clientX, y0: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, on: false }; }, true);
  hm.addEventListener('pointermove', e => { if (!drag) return; if (!drag.on && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; e.preventDefault();
    if (!drag.on) { drag.on = true; drag.b.classList.add('drag'); $('.pages', hm).style.overflow = 'hidden'; }
    const place = () => { drag.b.style.transform = 'none'; const r = drag.b.getBoundingClientRect(); drag.b.style.transform = `translate(${e.clientX - drag.ox - r.left}px,${e.clientY - drag.oy - r.top}px) scale(1.15)`; };
    drag.b.style.pointerEvents = 'none'; const t = document.elementFromPoint(e.clientX, e.clientY); drag.b.style.pointerEvents = '';
    const tg = t && t.closest('.page .ai[data-app]'); if (tg && tg !== drag.b && tg.parentNode === drag.b.parentNode) { const kids = [...tg.parentNode.children]; tg.parentNode.insertBefore(drag.b, kids.indexOf(drag.b) < kids.indexOf(tg) ? tg.nextSibling : tg); HW.tap(); }
    place(); }, true);
  const up = () => { if (!drag) return; const d = drag; drag = null; if (!d.on) return; d.b.classList.remove('drag'); d.b.style.transform = ''; $('.pages', hm).style.overflow = '';
    S.order = $$('.page .ai[data-app]', hm).map(x => x.dataset.app); save(); };
  hm.addEventListener('pointerup', up, true); hm.addEventListener('pointercancel', up, true); }

// ---------- internet gating ----------
['json', 'page', 'md', 'f'].forEach(k => { const o = NET[k]; NET[k] = (...a) => netOK() ? o(...a) : Promise.reject(new Error('NOCONSENT')); });
const _why = NET.why; NET.why = e => e && e.message === 'NOCONSENT' ? 'Internet services are off. Turn them on in Settings → Privacy & Internet.' : IN_CLAUDE && e && e.message === 'BLOCKED' ? 'The Claude app blocks live websites. Search and Ask still work here, answered by Claude. Everything else works on the QOS website or the Android app.' : _why(e);
const SERVICES = [['search', 'Web search', 'DuckDuckGo results and Wikipedia instant answers', ['#38bdf8', '#2563eb']], ['yt', 'YouTube', 'Search and play videos (YouTube’s player and terms apply)', ['#ff4d4d', '#c41212']], ['news', 'Daily feed', 'News, scores, prices, refreshed every 3 hours on GitHub', ['#f43f5e', '#9f1239']], ['sun', 'Weather', 'Open-Meteo forecasts for your location', ['#60a5fa', '#1d4ed8']], ['map', 'Maps', 'OpenStreetMap tiles and place search', ['#34d399', '#047857']], ['photo', 'Images & reader', 'Openverse images and r.jina.ai clean reading', ['#a78bfa', '#6d28d9']]].concat(IN_CLAUDE ? [['spark', 'Claude', 'In the Claude app, searches are answered by Claude', ['#f472b6', '#7c3aed']]] : []);
const svcList = () => `<div class="group">${SERVICES.map(([ic, n, d, c]) => `<div class="row svc"><span class="ic" style="background:linear-gradient(160deg,${c[0]},${c[1]})">${svg(ic)}</span><span class="tx"><b>${n}</b><small>${d}</small></span></div>`).join('')}</div>`;
async function grantNet() { S.net = true; S.netAt = Date.now(); save(); drawSB(); if (IN_CLAUDE && window.claude && window.claude.use) { try { await window.claude.use('sample'); } catch (e) {} } }
function askNet(a) { return new Promise(res => { const n = h(`<div class="sheet" role="dialog" aria-label="Internet services" style="max-height:88%"><div class="grab"></div><div class="st">Turn on internet services?</div><div class="sm">${a ? esc(a.name) + ' needs the internet. ' : ''}QOS only goes online after you agree. These free public services will receive your searches and your approximate location:</div><div class="opts" style="padding:0 8px 0">${svcList()}<div class="note" style="padding:6px 12px">Nothing is sent to Zaid or QOS. You can turn this off any time in Settings → Privacy & Internet.</div></div><div style="display:flex;flex-direction:column;gap:8px;padding:8px 16px 4px"><button class="btn pri blk" data-ok>Agree and turn on</button><button class="btn blk" data-no>Not now</button></div></div>`);
  const close = overlay(n, { onClose: v => res(!!v) }); $('[data-ok]', n).onclick = async () => { HW.tap(); await grantNet(); OVL.pop(); close(true); toast('Internet services on'); }; $('[data-no]', n).onclick = () => { OVL.pop(); close(false); }; }); }
function claudeNote(a) { return new Promise(res => { const n = h(`<div class="sheet" role="dialog"><div class="grab"></div><div style="padding:6px 20px 0;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center">${iconHTML(a.id, 'lg')}<div class="st" style="padding:0">${esc(a.name)} needs the full QOS</div><div class="sm" style="padding:0">You’re running QOS inside the Claude app, which blocks live sites like ${esc(a.name)}. Search and Ask work here (Claude answers them). For ${esc(a.name)}, open the QOS website or the Android app.</div></div><div style="display:flex;flex-direction:column;gap:8px;padding:14px 16px 4px"><button class="btn pri blk" data-w>${svg('out')} Open the QOS website</button><button class="btn blk" data-a>${svg('spark')} Ask Claude instead</button><button class="btn blk" data-o style="background:none;color:var(--ink2)">Open anyway</button></div></div>`);
  const close = overlay(n, { onClose: v => res(v) }); const done = v => { OVL.pop(); close(v); };
  $('[data-w]', n).onclick = () => { window.open('https://htmlpreview.github.io/?https://github.com/ZAID654-code/qos/blob/main/index.html', '_blank'); done(null); }; $('[data-a]', n).onclick = () => done('ask'); $('[data-o]', n).onclick = () => { Store.set('cl_ok_' + a.id, true); done('open'); }; }); }

// ---------- Claude-powered web (inside the Claude app) ----------
async function claudeAI() { return window.claude && window.claude.use ? window.claude.use('sample').catch(() => null) : null; }
function aiView(ctx, q, seed) { return { title: q.length > 34 ? q.slice(0, 32) + '…' : q, large: false, actions: [{ icon: 'out', label: 'Search outside', fn: () => openOutside('https://duckduckgo.com/?q=' + encodeURIComponent(q)) }], render(b, v) {
  const msgs = [{ role: 'user', content: `You are the search engine built into QOS, a phone operating system. The user searched: "${q}". ${seed || ''}\nWrite a direct, accurate answer like a great search results page: a one-sentence answer first, then the key facts as short markdown sections or bullets. Keep it under 220 words. If it depends on live data (prices, scores, today’s news, weather) say what you know and that it may be out of date. On the very last line write: RELATED: three short follow-up searches separated by " | ".` }];
  b.innerHTML = `<div class="aiw"><span class="tag">${svg('spark')} Answer · Claude</span><div class="art" dir="auto"><div class="skel" style="height:18px;margin:12px 0 8px;width:90%"></div><div class="skel" style="height:14px;margin-bottom:8px"></div><div class="skel" style="height:14px;width:70%"></div></div></div><div class="rel" style="padding:12px 16px 0;display:flex;flex-wrap:wrap;gap:8px"></div><div class="fu" style="padding:8px 0 0"></div><div style="padding:14px 16px 30px">${field('Ask a follow-up')}</div><div class="note">Answered by Claude inside the Claude app. Live websites open on the QOS website or Android app.</div>`;
  const art = $('.art', b), rel = $('.rel', b); let busy = false;
  const paint = (el, t) => { const parts = t.split(/\n?RELATED:/); el.innerHTML = READ.mdToHTML(parts[0]) || '<p>…</p>'; return parts[1]; };
  const run = async (el) => { busy = true; v.progress(30); const ai = await claudeAI(); if (!ai) { v.progress(null); el.innerHTML = `<p>Claude isn’t available right now. Allow QOS to use Claude when asked, then try again.</p>`; busy = false; return; }
    try { let text = ''; const r = await ai(msgs, { modelTier: 'quick', onText: ({ text: t }) => { text = t; paint(el, t); } }); if (!text && r) text = typeof r === 'string' ? r : r.text || ''; const relS = paint(el, text); msgs.push({ role: 'assistant', content: text });
      if (relS && el === art) rel.innerHTML = relS.split('|').map(s => s.trim()).filter(Boolean).slice(0, 3).map(s => `<button class="chip" data-q="${esc(s)}">${svg('search', 'style="width:14px;height:14px"')} ${esc(s)}</button>`).join(''); }
    catch (e) { el.innerHTML = `<p>${e && e.code === 'rate_limited' ? 'Too many searches. Wait a moment.' : 'Couldn’t get an answer.'}</p>`; } v.progress(null); busy = false; };
  rel.onclick = e => { const c = e.target.closest('[data-q]'); if (c) { HW.tap(); ctx.push(aiView(ctx, c.dataset.q)); } };
  bindField(b, { onSubmit: async t => { if (busy || !t) return; $('.sbar input', b).value = ''; msgs.push({ role: 'user', content: t + '\n(Answer briefly in markdown. No RELATED line.)' }); const box = h(`<div class="aiw" style="margin-top:10px"><span class="tag" style="color:var(--ink2)">${esc(t)}</span><div class="art" dir="auto"><p>…</p></div></div>`); $('.fu', b).append(box); await run($('.art', box)); } });
  b.addEventListener('click', e => { const a = e.target.closest('[data-u]'); if (a) { e.preventDefault(); openOutside(a.dataset.u); } });
  run(art); } }; }
if (IN_CLAUDE) { const _rv = resultsView; resultsView = (ctx, q, tab) => netOK() ? aiView(ctx, q) : netOffView(ctx, q, () => _rv(ctx, q, tab));
  readerView = (ctx, u) => aiView(ctx, host(u), `It is a web address (${u}). Explain what this site or page is and what people use it for. Mention that live pages open on the QOS website or the Android app.`); }
else { const _rv = resultsView; resultsView = (ctx, q, tab) => netOK() ? _rv(ctx, q, tab) : netOffView(ctx, q, () => _rv(ctx, q, tab)); }
function netOffView(ctx, q) { return { title: q, large: false, render(b) { b.innerHTML = `<div class="netoff">${svg('wifi', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Internet services are off</b><p>QOS only goes online after you agree. Turn them on to search for “${esc(q)}”.</p><button class="btn pri" data-on>Review and turn on</button></div>`;
  $('[data-on]', b).onclick = async () => { if (await askNet()) ctx.replace(resultsView(ctx, q)); }; } }; }

// ---------- lock screen (swipe up, 1:1) ----------
lockScreen = function () { if ($('#os > .lock')) return; const d = new Date();
  const el = h(`<div class="lock" role="dialog" aria-label="Lock screen"><div class="dt"></div><div class="tm num"></div><div class="lnotes">${NOTIF.slice(0, 3).map((n, i) => `<button class="ln" data-n="${i}">${iconHTML(n.app, 'xs')}<span class="tx"><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small></span><small style="opacity:.6">${ago(n.t)}</small></button>`).join('')}</div>
    <div class="lbtm"><button data-torch aria-label="Flashlight">${svg('torch')}</button><button data-cam aria-label="Camera">${svg('camera')}</button></div><div class="hint" data-un>Swipe up to open</div><div class="homebar" style="position:absolute;bottom:2px;left:0;right:0"><i style="background:#fff"></i></div>
    ${S.pin ? `<div class="pinwrap"><b style="color:#fff;font-size:20px">Enter Passcode</b><div class="pdots" style="margin:16px 0 26px"><i></i><i></i><i></i><i></i></div><div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => `<button data-k="${k}" ${k === '' ? 'style="visibility:hidden"' : ''}>${k}</button>`).join('')}</div><button data-cancel style="color:#fff;margin-top:18px;font-weight:600">Cancel</button></div>` : ''}</div>`);
  osEl.append(el); el.style.background = WALLS[S.wall]; drawSB(); let after = null;
  const tick = () => { const n = new Date(); $('.tm', el).textContent = fmtClock(n); $('.dt', el).textContent = n.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }; tick(); const iv = setInterval(tick, 10000);
  const H = () => osEl.clientHeight, setY = y => { el.style.transform = y ? `translateY(${y}px)` : ''; el.style.opacity = y < 0 ? Math.max(.2, 1 + y / H()) : 1; };
  const open = (v = 0) => { clearInterval(iv); spring({ from: el._y || 0, to: -H(), v, response: .32, onUpdate: setY, onDone: () => { el.remove(); drawSB(); HW.chime(); if (after) { const a = after; after = null; a(); } } }); };
  const tryOpen = v => { if (S.pin) { spring({ from: el._y || 0, to: 0, response: .3, onUpdate: y => { el._y = y; setY(y); } }); el.classList.add('pinning'); } else open(v); };
  let y0 = null, vt; el.addEventListener('pointerdown', e => { if (el.classList.contains('pinning') || e.target.closest('.lbtm button')) return; y0 = e.clientY; vt = VT(); vt.add(0, e.clientY); });
  el.addEventListener('pointermove', e => { if (y0 == null) return; vt.add(0, e.clientY); const dy = e.clientY - y0; el._y = dy < 0 ? dy : rubber(dy, H()) * .4; setY(el._y); });
  el.addEventListener('pointerup', e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; const v = vt.v().y; const n = e.target.closest('[data-n]');
    if (Math.abs(dy) < 8) { if (n) { const x = NOTIF[n.dataset.n]; after = () => launch(x.open || x.app, x.arg); return tryOpen(0); } if (e.target.closest('[data-un]')) return tryOpen(0); return; }
    if (dy + project(v) < -H() * .25) tryOpen(v); else spring({ from: el._y, to: 0, response: .32, damping: .85, onUpdate: y => { el._y = y; setY(y); } }); });
  $('[data-torch]', el).onclick = () => { HW.tap(); if (NAT && NAT.torch) { HW.torch = !HW.torch; NAT.torch(HW.torch); $('[data-torch]', el).classList.toggle('on', HW.torch); } else toast('The flashlight works in the Android app'); };
  $('[data-cam]', el).onclick = () => { HW.tap(); after = () => launch('camera'); tryOpen(0); };
  if (S.pin) { let code = ''; $('[data-cancel]', el).onclick = () => { el.classList.remove('pinning'); code = ''; $$('.pdots i', el).forEach(x => x.classList.remove('on')); after = null; };
    $$('.pin button', el).forEach(b => press(b, () => { const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (k !== '') code += k; $$('.pdots i', el).forEach((x, i) => x.classList.toggle('on', i < code.length));
      if (code.length === 4) { if (code === S.pin) { el.classList.remove('pinning'); open(0); } else { HW.buzz([60, 40, 60]); $('.pdots', el).animate([{ transform: 'translateX(-14px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-8px)' }, { transform: 'none' }], 360); code = ''; setTimeout(() => $$('.pdots i', el).forEach(x => x.classList.remove('on')), 300); } } })); } };

// ---------- setup assistant ----------
const COUNTRIES = ['Jordan', 'Palestine', 'Saudi Arabia', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Bahrain', 'Oman', 'Egypt', 'Iraq', 'Lebanon', 'Syria', 'Morocco', 'Turkey', 'United Kingdom', 'United States', 'Canada', 'Germany', 'France', 'Other'];
const PLACES = [['Amman', 31.95, 35.93], ['Irbid', 32.55, 35.85], ['Zarqa', 32.07, 36.09], ['Aqaba', 29.53, 35.0], ['Salt', 32.04, 35.73], ['Madaba', 31.72, 35.79], ['Jerusalem', 31.77, 35.22], ['Riyadh', 24.71, 46.68], ['Dubai', 25.2, 55.27], ['Cairo', 30.04, 31.24], ['Beirut', 33.89, 35.5], ['Istanbul', 41.01, 28.98], ['London', 51.51, -0.13], ['New York', 40.71, -74.0]];
const TERMS = `<h3>1. About QOS</h3><p>QOS (“the software”) is a free operating system by Zaid. © 2026 Zaid. All rights reserved. You may use QOS on your own devices. You may not sell it, rebrand it or remove these notices.</p>
<h3>Open-source parts</h3><p>QOS Linux is built on Debian GNU/Linux and includes many open-source programs (for example the Linux kernel, Chromium, LibreOffice, GIMP, VLC, Firefox and Wine). Each of them is covered by its own licence, such as the GNU GPL, and those licences take priority over these terms for those programs. You may use, copy and share those programs as their licences allow. The restrictions in section 1 apply only to QOS’s own code, design and name. Licence texts are in /usr/share/doc on QOS Linux; how to get the source code is in /usr/share/qos/SOURCE.txt.</p><h3>2. Your information stays on this device</h3><p>Your name, birthday, photo, contacts, notes, recordings and settings are saved only in this browser or phone. QOS has no account system and no servers that collect them. Erasing QOS (Settings → Storage → Reset) deletes them.</p>
<h3>3. Internet services</h3><p>QOS stays offline until you turn on Internet services. When you do, the apps send your searches, the pages you open and, for weather and maps, your approximate location to free public services: DuckDuckGo, Wikipedia, YouTube, Openverse, Wikimedia, Open-Meteo, OpenStreetMap, r.jina.ai, GitHub and jsDelivr${IN_CLAUDE ? ', and, inside the Claude app, Claude by Anthropic' : ''}. Each service has its own terms and privacy policy. You can turn Internet services off at any time.</p>
<h3>4. Third-party content</h3><p>Videos, articles, images and news belong to their owners. QOS shows them through the owners’ own players and links and does not host them. YouTube videos play in YouTube’s player under YouTube’s terms.</p>
<h3>5. Permissions</h3><p>Camera, microphone, location and notifications are only used after you allow them, and only for the app you are using.</p>
<h3>6. No warranty</h3><p>QOS is provided “as is”, without warranty of any kind. Answers, prayer times, prices and news may be wrong or out of date. Do not rely on QOS for emergencies, medical, legal or financial decisions.</p>
<h3>7. Changes</h3><p>If these terms change, QOS will ask you to agree again. Version ${TERMS_V}.</p>`;
function setup7() { return new Promise(done => {
  const el = h('<div class="setup" role="dialog" aria-label="Set up QOS"><div class="st-dots"></div></div>'); osEl.append(el);
  const D = { first: S.user || '', last: S.last || '', bday: S.birthday || '', pin: '' }; let i = 0, cur = null;
  const steps = [hello, region, terms, profile, internet, location, notifs, look, passcode, finish];
  const dots = $('.st-dots', el); dots.innerHTML = steps.slice(1, -1).map(() => '<i></i>').join('');
  const show = (n, dir = 1) => { i = n; const s = h(`<div class="st-step">${n > 0 && n < steps.length - 1 ? `<button class="vbtn st-back" data-back>${svg('back')}<span>Back</span></button>` : ''}</div>`); steps[n](s); el.append(s);
    $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === n - 1)); dots.style.opacity = n > 0 && n < steps.length - 1 ? 1 : 0;
    const old = cur; cur = s; const W = el.clientWidth; const b = $('[data-back]', s); if (b) b.onclick = () => show(i - 1, -1);
    if (old) spring({ from: 0, to: 1, response: .45, onUpdate: q => { s.style.transform = `translateX(${(1 - q) * W * dir}px)`; old.style.transform = `translateX(${-q * W * .3 * dir}px)`; old.style.opacity = 1 - q; }, onDone: () => old.remove() }); };
  const next = () => show(i + 1);
  const head = (ic, col, t, sub) => `<div class="ico" style="background:linear-gradient(160deg,${col[0]},${col[1]})">${svg(ic)}</div><h1>${t}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;
  function hello(s) { const words = ['Hello', 'مرحبا', 'Bonjour', 'Hola', 'Ciao', 'Merhaba', 'Hallo']; s.style.justifyContent = 'center'; s.innerHTML = `<div style="flex:1"></div><div class="hello">Hello</div><p class="sub">Welcome to QOS</p><div style="flex:1"></div><div class="foot"><button class="btn pri blk" data-go>Get started</button><small style="color:var(--ink3);text-align:center">© 2026 Zaid</small></div>`;
    let k = 0; const hw = $('.hello', s), iv = setInterval(() => { if (!s.isConnected) return clearInterval(iv); hw.classList.add('out'); setTimeout(() => { k = (k + 1) % words.length; hw.textContent = words[k]; hw.dir = 'auto'; hw.classList.remove('out'); }, 500); }, 2200);
    $('[data-go]', s).onclick = () => { HW.chime(); next(); }; }
  function region(s) { s.insertAdjacentHTML('beforeend', `${head('globe', ['#38bdf8', '#2563eb'], 'Region', 'This sets units, time and the news you see first.')}<div class="fgroup"><label><span>Country</span><select data-c>${COUNTRIES.map(c => `<option ${c === S.country ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label><span>Temperature</span><select data-u><option value="c" ${S.celsius ? 'selected' : ''}>Celsius (°C)</option><option value="f" ${!S.celsius ? 'selected' : ''}>Fahrenheit (°F)</option></select></label><label><span>Time</span><select data-t><option value="12" ${!S.clock24 ? 'selected' : ''}>12-hour (3:30)</option><option value="24" ${S.clock24 ? 'selected' : ''}>24-hour (15:30)</option></select></label></div><div class="foot"><button class="btn pri blk" data-go>Continue</button></div>`);
    $('[data-go]', s).onclick = () => { S.country = $('[data-c]', s).value; S.celsius = $('[data-u]', s).value === 'c'; S.clock24 = $('[data-t]', s).value === '24'; save(); drawSB(); next(); }; }
  function terms(s) { s.insertAdjacentHTML('beforeend', `<h1 style="margin-top:6px">Terms &amp; Conditions</h1><p class="sub">Please read them. You need to agree to use QOS.</p><div class="terms" tabindex="0">${TERMS}</div><div class="foot"><button class="btn pri blk" data-go disabled>Scroll to the end to agree</button><button class="skip" data-no>Disagree</button></div>`);
    const t = $('.terms', s), go = $('[data-go]', s); const chk = () => { if (t.scrollTop + t.clientHeight >= t.scrollHeight - 12) { go.disabled = false; go.textContent = 'Agree'; } }; t.addEventListener('scroll', chk, { passive: true }); setTimeout(chk, 100);
    go.onclick = async () => { if (!(await ask('Terms & Conditions', 'I have read and agree to the QOS Terms & Conditions.', { ok: 'Agree' }))) return; S.terms = TERMS_V; S.termsAt = Date.now(); save(); next(); };
    $('[data-no]', s).onclick = () => alertBox('You need to agree', 'QOS can’t be set up without agreeing to the Terms & Conditions. You can read them again and agree when you’re ready.'); }
  function profile(s) { const av = Store.get('avatar', '');
    s.insertAdjacentHTML('beforeend', `<h1 style="margin-top:6px">About you</h1><p class="sub">Stays on this device. Used to greet you and fill in your profile.</p><button class="avatar" data-pic aria-label="Add photo">${av ? `<img src="${av}" alt="">` : svg('person')}<small>${av ? 'Edit' : 'Add photo'}</small></button><input type="file" accept="image/*" hidden><div class="fgroup"><label><span>First name</span><input data-f autocomplete="given-name" maxlength="24" placeholder="Required" value="${esc(D.first)}"></label><label><span>Last name</span><input data-l autocomplete="family-name" maxlength="24" placeholder="Optional" value="${esc(D.last)}"></label><label><span>Birthday</span><input data-b type="date" value="${esc(D.bday)}"></label></div><div class="foot"><button class="btn pri blk" data-go disabled>Continue</button></div>`);
    const f = $('[data-f]', s), go = $('[data-go]', s), fi = $('input[type=file]', s); const chk = () => go.disabled = !f.value.trim(); f.oninput = chk; chk();
    $('[data-pic]', s).onclick = () => fi.click(); fi.onchange = () => { const file = fi.files[0]; if (!file) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), z = 180; c.width = c.height = z; const m = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, z, z); const u = c.toDataURL('image/jpeg', .82); Store.set('avatar', u); $('[data-pic]', s).innerHTML = `<img src="${u}" alt=""><small>Edit</small>`; URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(file); };
    go.onclick = () => { D.first = f.value.trim(); D.last = $('[data-l]', s).value.trim(); D.bday = $('[data-b]', s).value; S.user = D.first; S.last = D.last; S.birthday = D.bday; save(); next(); }; }
  function internet(s) { s.insertAdjacentHTML('beforeend', `${head('wifi', ['#34d399', '#0ea5e9'], 'Internet services', 'Search, YouTube, news, weather and maps use these free services. QOS stays offline until you agree.')}${svcList()}<p class="sub" style="font-size:14px">They receive your searches and approximate location. Nothing goes to Zaid. Change this any time in Settings.</p><div class="foot"><button class="btn pri blk" data-go>Agree and turn on</button><button class="skip" data-no>Not now</button></div>`);
    $('[data-go]', s).onclick = async () => { await grantNet(); next(); }; $('[data-no]', s).onclick = () => { S.net = false; save(); next(); }; }
  function location(s) { const l = LOC.get(); s.insertAdjacentHTML('beforeend', `${head('pin', ['#fb7185', '#e11d48'], 'Location', 'Used for weather, prayer times and maps. Never shared unless internet services are on.')}<div class="fgroup"><label><span>City</span><select data-city>${PLACES.map(([n]) => `<option ${n === l.name ? 'selected' : ''}>${n}</option>`).join('')}${l.name === 'My location' ? '<option selected>My location</option>' : ''}</select></label></div><div class="foot"><button class="btn pri blk" data-here>${svg('pin')} Use my exact location</button><button class="btn blk" data-go>Use this city</button></div>`);
    $('[data-go]', s).onclick = () => { const c = PLACES.find(x => x[0] === $('[data-city]', s).value); if (c) Store.set('loc', { name: c[0], lat: c[1], lon: c[2] }); next(); };
    $('[data-here]', s).onclick = async e => { const b = e.currentTarget; b.innerHTML = '<span class="spin"></span> Locating…'; const r = await LOC.here(); if (r.name === 'My location') { toast('Location found'); next(); } else { b.innerHTML = svg('pin') + ' Use my exact location'; toast('Location isn’t available here. Pick a city.'); } }; }
  function notifs(s) { s.insertAdjacentHTML('beforeend', `${head('bell', ['#f87171', '#dc2626'], 'Notifications', 'Get alerts for prayer times, timers, downloads and new apps.')}<div style="flex:1"></div><div class="foot"><button class="btn pri blk" data-go>Allow notifications</button><button class="skip" data-no>Not now</button></div>`);
    $('[data-go]', s).onclick = async () => { S.notif = true; try { if (window.Notification && Notification.permission === 'default') await Notification.requestPermission(); } catch (e) {} save(); next(); }; $('[data-no]', s).onclick = () => { S.notif = false; save(); next(); }; }
  function look(s) { const pv = (bg, fg) => `<span class="pv" style="background:${bg};display:flex;flex-direction:column;gap:6px;padding:10px 8px;align-items:center"><i style="width:60%;height:8px;border-radius:4px;background:${fg};opacity:.8"></i><i style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:100%">${('<b style="aspect-ratio:1;border-radius:6px;background:' + fg + ';opacity:.35"></b>').repeat(9)}</i></span>`;
    s.insertAdjacentHTML('beforeend', `<h1 style="margin-top:6px">Appearance</h1><p class="sub">Pick a look. You can change it later.</p><div class="choice">${[['paper', 'Light', '#f2f2f7', '#111'], ['night', 'Dark', '#111', '#fff'], ['auto', 'Auto', 'linear-gradient(90deg,#f2f2f7 50%,#111 50%)', '#888']].map(([k, n, bg, fg]) => `<button data-th="${k}" class="${S.theme === k ? 'on' : ''}">${pv(bg, fg)}${n}</button>`).join('')}</div>
      <div class="fgroup"><div style="padding:12px 16px 8px;font-weight:600;font-size:15px">Wallpaper</div><div style="display:flex;gap:8px;padding:0 16px 14px;overflow-x:auto">${WALLS.map((w, k) => `<button data-wall="${k}" aria-label="Wallpaper ${k + 1}" style="flex:none;width:44px;height:78px;border-radius:10px;background:${w};box-shadow:${S.wall === k ? '0 0 0 3px var(--accent)' : 'inset 0 0 0 1px var(--line)'}"></button>`).join('')}</div>
      <div style="padding:4px 16px 6px;font-weight:600;font-size:15px;display:flex;justify-content:space-between">Text size<small class="num" data-zv style="color:var(--ink2)">${Math.round(S.zoom * 100)}%</small></div><div style="padding:0 16px 14px;display:flex;align-items:center;gap:10px"><small>A</small><input type="range" min="0.85" max="1.3" step="0.05" value="${S.zoom}" data-z style="flex:1;accent-color:var(--accent)"><b style="font-size:20px">A</b></div></div><div class="foot"><button class="btn pri blk" data-go>Continue</button></div>`);
    $$('[data-th]', s).forEach(b => b.onclick = () => { S.theme = b.dataset.th; save(); applyTheme(); $$('[data-th]', s).forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-wall]', s).forEach(b => b.onclick = () => { S.wall = +b.dataset.wall; save(); applyWall(); $$('[data-wall]', s).forEach(x => x.style.boxShadow = x === b ? '0 0 0 3px var(--accent)' : 'inset 0 0 0 1px var(--line)'); });
    $('[data-z]', s).oninput = e => { S.zoom = +e.target.value; $('[data-zv]', s).textContent = Math.round(S.zoom * 100) + '%'; applyZoom(); save(); };
    $('[data-go]', s).onclick = next; }
  function passcode(s) { let code = '', first = null; s.insertAdjacentHTML('beforeend', `${head('lock', ['#94a3b8', '#334155'], 'Create a passcode', 'Locks QOS on this device. 4 digits.')}<div class="pdots" style="margin:4px auto 10px;display:flex;gap:16px"><i></i><i></i><i></i><i></i></div><div class="pin" style="align-self:center">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => `<button data-k="${k}" ${k === '' ? 'style="visibility:hidden"' : ''}>${k}</button>`).join('')}</div><div class="foot" style="margin-top:0"><button class="skip" data-no>Don’t use a passcode</button></div>`);
    const sub = $('.sub', s), dts = () => $$('.pdots i', s).forEach((d, k) => d.classList.toggle('on', k < code.length));
    $$('.pin button', s).forEach(b => press(b, () => { const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (k !== '') code += k; dts();
      if (code.length === 4) setTimeout(() => { if (first == null) { first = code; code = ''; dts(); sub.textContent = 'Enter it again to confirm.'; } else if (first === code) { S.pin = code; save(); next(); } else { HW.buzz([60, 40, 60]); $('.pdots', s).animate([{ transform: 'translateX(-12px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], 300); first = null; code = ''; dts(); sub.textContent = 'They didn’t match. Try again.'; } }, 150); }));
    $('[data-no]', s).onclick = () => { S.pin = ''; save(); next(); }; }
  function finish(s) { s.style.justifyContent = 'center'; s.innerHTML = `<div style="flex:1"></div><div class="done-check">${svg('check')}</div><h1>Welcome, ${esc(S.user || 'friend')}.</h1><p class="sub">QOS is ready.${S.net ? ' Internet services are on.' : ' Internet services are off. Turn them on any time in Settings.'}</p><div style="flex:1"></div><div class="foot"><button class="btn pri blk" data-go>Start using QOS</button></div>`;
    HW.chime(); $('[data-go]', s).onclick = () => { S.setup = true; S.setup7 = true; save(); spring({ from: 1, to: 0, response: .4, onUpdate: q => { el.style.opacity = q; el.style.transform = `scale(${1.04 - .04 * q})`; }, onDone: () => { el.remove(); done(); } }); }; }
  show(0); }); }

// ---------- settings (rebuilt) ----------
const fmtDate = t => t ? new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';
settingsHome = function (ctx) { return { title: 'Settings', render(b, v) {
  const tog = (k, on) => `<button class="toggle ${on ? 'on' : ''}" data-tog="${k}" aria-pressed="${on}" aria-label="${k}"></button>`, chev = svg('chev', 'class="chev"'), av = Store.get('avatar', '');
  const draw = () => { const used = Store.bytes();
    b.innerHTML = `<button class="group row tap" data-go="me" style="margin-bottom:6px;width:calc(100% - 32px);min-height:76px"><span class="avatar" style="width:58px;height:58px;margin:0">${av ? `<img src="${av}" alt="">` : svg('person')}</span><span class="tx"><b style="font-size:20px">${esc([S.user, S.last].filter(Boolean).join(' ') || 'Your name')}</b><small>Profile, birthday, photo</small></span>${chev}</button>
      <div class="lab">Internet</div><div class="group"><button class="row" data-go="privacy"><span class="ic xs" style="background:linear-gradient(160deg,#34d399,#0ea5e9)">${svg('wifi')}</span><span class="tx"><b>Privacy &amp; Internet</b><small>${S.net ? 'Internet services on' : 'Off · QOS is offline'}</small></span>${chev}</button><button class="row" data-go="yt"><span class="ic xs" style="background:linear-gradient(160deg,#ff4d4d,#c41212)">${svg('yt')}</span><span class="tx"><b>YouTube API key</b><small>${S.ytKey ? 'Added' : 'Optional'}</small></span>${chev}</button><button class="row" data-go="test"><span class="ic xs" style="background:linear-gradient(160deg,#a3a3a3,#525252)">${svg('refresh')}</span><span class="tx"><b>Test connection</b></span>${chev}</button></div>
      <div class="lab">Display</div><div class="group"><div style="padding:12px"><div class="seg" style="margin:0">${[['auto', 'Auto'], ['paper', 'Light'], ['night', 'Dark'], ['bit', 'Classic']].map(([k, n]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="row"><span class="tx"><b>Accent</b></span><span class="end">${['#0a84ff', '#ff5b1f', '#30d158', '#bf5af2', '#ff375f', '#64d2ff'].map(c => `<button data-acc="${c}" aria-label="Colour" style="width:26px;height:26px;border-radius:50%;background:${c};box-shadow:${S.accent === c ? '0 0 0 2px var(--surface),0 0 0 4px ' + c : 'none'}"></button>`).join('')}</span></div>
        <div class="row" style="overflow-x:auto"><span class="tx" style="flex:none"><b>Wallpaper</b></span><span class="end" style="gap:6px">${WALLS.map((w, i) => `<button data-wall="${i}" aria-label="Wallpaper ${i + 1}" style="flex:none;width:26px;height:44px;border-radius:7px;background:${w};box-shadow:${S.wall === i ? '0 0 0 2px var(--accent)' : 'inset 0 0 0 1px var(--line)'}"></button>`).join('')}</span></div>
        <div class="row"><span class="tx"><b>Text size</b><small class="num" data-zv>${Math.round(S.zoom * 100)}%</small></span><input type="range" min="0.85" max="1.3" step="0.05" value="${S.zoom}" data-z style="width:46%;accent-color:var(--accent)"></div>
        <div class="row"><span class="tx"><b>Reduce motion</b><small>Fades instead of springs</small></span>${tog('reduce', S.reduce)}</div></div>
      <div class="lab">Sound, touch &amp; alerts</div><div class="group"><div class="row"><span class="tx"><b>Sounds</b></span>${tog('sound', S.sound)}</div><div class="row"><span class="tx"><b>Vibration</b></span>${tog('haptics', S.haptics)}</div><div class="row"><span class="tx"><b>Notifications</b></span>${tog('notif', S.notif)}</div></div>
      <div class="lab">General</div><div class="group"><button class="row" data-go="region"><span class="tx"><b>Region</b><small>${esc(S.country)} · ${S.celsius ? '°C' : '°F'} · ${S.clock24 ? '24-hour' : '12-hour'}</small></span>${chev}</button><button class="row" data-go="loc"><span class="tx"><b>Location</b><small>${esc(LOC.get().name)}</small></span>${chev}</button><button class="row" data-go="pin"><span class="tx"><b>Passcode</b><small>${S.pin ? 'On' : 'Off'}</small></span>${chev}</button><button class="row" data-go="lock"><span class="tx"><b>Lock now</b></span></button></div>
      ${NAT ? `<div class="lab">This phone</div><div class="group">${[['home', 'Make QOS your home screen'], ['wifi', 'Wi-Fi'], ['bluetooth', 'Bluetooth'], ['display', 'Display'], ['all', 'All phone settings']].map(([k, n]) => `<button class="row" data-nat="${k}"><span class="tx"><b>${n}</b></span>${chev}</button>`).join('')}</div>` : `<div class="lab">Install</div><div class="group"><button class="row" data-go="install"><span class="tx"><b>Add QOS to your home screen</b><small>Full screen, own icon, works offline</small></span>${chev}</button></div>`}
      <div class="lab">Storage</div><div class="group"><div class="row"><span class="tx"><b>Used on this device</b></span><span class="end num">${(used / 1024).toFixed(0)} KB</span></div><button class="row" data-go="clearcache"><span class="tx"><b>Clear web data</b><small>Search history, feed, cache</small></span></button><button class="row" data-go="reset"><span class="tx"><b style="color:var(--bad)">Erase QOS</b><small>Delete everything and set up again</small></span></button></div>
      <div class="lab">About</div><div class="group"><div class="row"><span class="tx"><b>QOS ${QOS_V}</b><small>© 2026 Zaid. All rights reserved.</small></span></div><button class="row" data-go="terms"><span class="tx"><b>Terms &amp; Conditions</b><small>Agreed ${fmtDate(S.termsAt)}</small></span>${chev}</button><button class="row" data-go="credits"><span class="tx"><b>Wallpaper photos</b><small>Wikimedia Commons</small></span>${chev}</button></div><div style="height:30px"></div>`;
    $$('[data-tog]', b).forEach(t => t.onclick = () => { S[t.dataset.tog] = !S[t.dataset.tog]; save(); HW.tap(); if (t.dataset.tog === 'notif' && S.notif && window.Notification && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); draw(); });
    $$('[data-theme]', b).forEach(t => t.onclick = () => { S.theme = t.dataset.theme; save(); applyTheme(); buildHome(); draw(); });
    $$('[data-acc]', b).forEach(t => t.onclick = () => { S.accent = t.dataset.acc; save(); applyTheme(); draw(); });
    $$('[data-wall]', b).forEach(t => t.onclick = () => { S.wall = +t.dataset.wall; save(); applyWall(); draw(); });
    $('[data-z]', b).oninput = e => { S.zoom = +e.target.value; $('[data-zv]', b).textContent = Math.round(S.zoom * 100) + '%'; applyZoom(); save(); };
    $$('[data-nat]', b).forEach(t => t.onclick = () => NAT.settings(t.dataset.nat));
    $$('[data-go]', b).forEach(t => t.onclick = async () => { const g = t.dataset.go; HW.tap();
      if (g === 'me') ctx.push(profileView()); if (g === 'privacy') ctx.push(privacyView(ctx)); if (g === 'terms') ctx.push(termsView()); if (g === 'region') ctx.push(regionView()); if (g === 'test') ctx.push(testView()); if (g === 'credits') alertBox('Wallpaper photos', WP_CREDITS.join(' · ') + '. From Wikimedia Commons, cropped. CC BY / CC BY-SA licences.');
      if (g === 'loc') { const r = await sheet('Location', [{ t: 'Use my exact location', icon: 'pin' }, ...PLACES.map(c => c[0])]); if (r === 0) { const l = await LOC.here(); toast(l.name === 'My location' ? 'Location found' : 'Location isn’t available here'); } else if (r > 0) { const c = PLACES[r - 1]; Store.set('loc', { name: c[0], lat: c[1], lon: c[2] }); } Store.del('wxw'); draw(); buildHome(); }
      if (g === 'pin') { if (S.pin) { if (await ask('Turn off passcode?', '', { ok: 'Turn off' })) { S.pin = ''; save(); draw(); } } else { const p = await dialog('New passcode', '4 digits', { input: '', ok: 'Next', cancel: 'Cancel', placeholder: '••••' }); if (p && /^\d{4}$/.test(p)) { const p2 = await dialog('Type it again', '', { input: '', ok: 'Save', cancel: 'Cancel' }); if (p2 === p) { S.pin = p; save(); toast('Passcode on'); draw(); } else toast('Didn’t match'); } else if (p) toast('Use exactly 4 digits'); } }
      if (g === 'lock') lockScreen();
      if (g === 'yt') { const k = await dialog('YouTube API key', 'Optional. Free from Google Cloud Console → YouTube Data API v3 → Credentials. Leave empty to remove.', { input: S.ytKey, ok: 'Save', cancel: 'Cancel', placeholder: 'AIza…' }); if (k != null) { S.ytKey = k.trim(); save(); NET.mem.clear(); draw(); } }
      if (g === 'install') { if (window.installEvt) installEvt.prompt(); else alertBox('Add to home screen', /iPhone|iPad/.test(navigator.userAgent) ? 'In Safari: Share → Add to Home Screen.' : 'In Chrome: ⋮ menu → Install app.'); }
      if (g === 'clearcache') { ['shist', 'whist', 'daily', 'wcache'].forEach(k => Store.del(k)); NET.mem.clear(); toast('Cleared'); draw(); }
      if (g === 'reset') { if (await ask('Erase QOS?', 'Everything on this device will be deleted: profile, notes, contacts, settings, scores. QOS will set up again.', { ok: 'Erase', danger: true })) { try { Object.keys(localStorage).filter(k => k.startsWith('qos6.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); } } }); };
  draw(); v.onShow = draw; } }; };
function profileView() { return { title: 'Profile', render(b, v) { const draw = () => { const av = Store.get('avatar', '');
  b.innerHTML = `<button class="avatar" data-pic style="width:110px;height:110px">${av ? `<img src="${av}" alt="">` : svg('person')}<small>${av ? 'Edit' : 'Add photo'}</small></button><input type="file" accept="image/*" hidden><div style="padding:8px 16px 0"><div class="fgroup"><label><span>First name</span><input data-f maxlength="24" value="${esc(S.user)}"></label><label><span>Last name</span><input data-l maxlength="24" value="${esc(S.last)}"></label><label><span>Birthday</span><input data-b type="date" value="${esc(S.birthday)}"></label></div></div>${av ? '<div style="padding:12px 16px"><button class="btn blk" data-rm>Remove photo</button></div>' : ''}<div class="note">Saved only on this device.</div>`;
  const sv = () => { S.user = $('[data-f]', b).value.trim(); S.last = $('[data-l]', b).value.trim(); S.birthday = $('[data-b]', b).value; save(); }; $$('input:not([type=file])', b).forEach(i => i.onchange = sv);
  const fi = $('input[type=file]', b); $('[data-pic]', b).onclick = () => fi.click(); fi.onchange = () => { const f = fi.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), z = 180, m = Math.min(img.width, img.height); c.width = c.height = z; c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, z, z); Store.set('avatar', c.toDataURL('image/jpeg', .82)); draw(); }; img.src = URL.createObjectURL(f); };
  const rm = $('[data-rm]', b); if (rm) rm.onclick = () => { Store.del('avatar'); draw(); }; }; draw(); v.onLeave = () => { const t = b.querySelector('[data-f]'); if (t) { S.user = t.value.trim(); save(); } }; } }; }
function privacyView(ctx) { return { title: 'Privacy & Internet', render(b, v) { const draw = () => {
  b.innerHTML = `<div class="group"><div class="row"><span class="tx"><b>Internet services</b><small>${S.net ? 'On since ' + fmtDate(S.netAt) : 'Off · QOS doesn’t go online'}</small></span><button class="toggle ${S.net ? 'on' : ''}" data-net aria-label="Internet services"></button></div></div><div class="lab">When on, these services are used</div>${svcList()}
    <div class="lab">Your data</div><div class="group"><div class="row"><span class="tx"><b>Stored on this device</b><small>Profile, notes, contacts, photos, history</small></span><span class="end num">${(Store.bytes() / 1024).toFixed(0)} KB</span></div><button class="row" data-clr><span class="tx"><b>Clear search &amp; browsing history</b></span></button><button class="row" data-terms><span class="tx"><b>Terms &amp; Conditions</b><small>Version ${esc(S.terms || TERMS_V)} · agreed ${fmtDate(S.termsAt)}</small></span>${svg('chev', 'class="chev"')}</button></div><div class="note">QOS has no servers and no account. Nothing is sent to Zaid.</div>`;
  $('[data-net]', b).onclick = async () => { if (S.net) { if (await ask('Turn off internet services?', 'Browser, YouTube, News, Weather and other online apps will stop working until you turn them back on.', { ok: 'Turn off', danger: true })) { S.net = false; S.netAt = 0; save(); NET.mem.clear(); drawSB(); draw(); } } else if (await askNet()) draw(); };
  $('[data-clr]', b).onclick = () => { ['shist', 'whist'].forEach(k => Store.del(k)); toast('History cleared'); }; $('[data-terms]', b).onclick = () => ctx.push(termsView()); }; draw(); v.onShow = draw; } }; }
function termsView() { return { title: 'Terms', render(b) { b.innerHTML = `<div class="terms" style="margin:0 16px;flex:none">${TERMS}</div><div class="note">Agreed on ${fmtDate(S.termsAt)} · Version ${esc(S.terms || TERMS_V)}</div>`; } }; }
function regionView() { return { title: 'Region', render(b) { b.innerHTML = `<div style="padding:0 16px"><div class="fgroup"><label><span>Country</span><select data-c>${COUNTRIES.map(c => `<option ${c === S.country ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label><span>Temperature</span><select data-u><option value="c" ${S.celsius ? 'selected' : ''}>Celsius</option><option value="f" ${!S.celsius ? 'selected' : ''}>Fahrenheit</option></select></label><label><span>Time</span><select data-t><option value="12" ${!S.clock24 ? 'selected' : ''}>12-hour</option><option value="24" ${S.clock24 ? 'selected' : ''}>24-hour</option></select></label></div></div>`;
  b.onchange = () => { S.country = $('[data-c]', b).value; S.celsius = $('[data-u]', b).value === 'c'; S.clock24 = $('[data-t]', b).value === '24'; save(); drawSB(); buildHome(); }; } }; }

// ---------- zoom, theme, boot ----------
function applyZoom() { document.documentElement.style.setProperty('--zoom', S.zoom || 1); }
const _applyTheme = applyTheme; applyTheme = function () { _applyTheme(); document.documentElement.classList.toggle('reduce', !!S.reduce); const m = $('meta[name=theme-color]'); if (m) m.content = document.documentElement.dataset.theme === 'night' ? '#000000' : '#f2f2f7'; };
const _buildHome = buildHome; buildHome = function () { _buildHome(); const hm = $('#home'); if (!hm) return; hm.style.background = WALLS[S.wall]; if (hm.classList.contains('edit')) editHome(); };
async function boot7() { osEl = $('#os'); applyZoom(); applyTheme(); drawSB(); bindSB(); island();
  const b = $('#boot'); await sleep(S.setup7 ? 350 : 700); b.style.opacity = 0; setTimeout(() => b.remove(), 400);
  buildHome(); if (!S.setup7) await setup7(); else lockScreen();
  const q = new URLSearchParams(location.search).get('app'); if (q && APPS[q]) { const l = $('#os > .lock'); if (l) l.remove(); launch(q); }
  window.dispatchEvent(new Event('qos-ready')); }
