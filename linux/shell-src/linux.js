// QOS Linux edition · the QOS shell driving a real Linux system through qos-daemon (127.0.0.1:7777) · © 2026 Zaid
// Everything here is gated on QOS_LINUX: the web, iPhone and Android builds are untouched.
window.QOS_LINUX = null;
const QD = 'http://127.0.0.1:7777';
const QTOK = (() => { try { const m = location.hash.match(/qtoken=([\w-]+)/); if (m) { localStorage.setItem('qos.qtoken', m[1]); history.replaceState(null, '', location.pathname + location.search); return m[1]; } return localStorage.getItem('qos.qtoken') || ''; } catch (e) { return ''; } })();
async function qd(path, params, opts = {}) { const u = new URL(QD + path); if (params) for (const [k, v] of Object.entries(params)) if (v != null) u.searchParams.set(k, v);
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), opts.ms || 15000);
  try { const r = await fetch(u, { method: opts.method || 'GET', body: opts.body, signal: ctl.signal, headers: path === '/ping' ? {} : { 'X-QOS-Token': QTOK } }); const ct = r.headers.get('content-type') || ''; return ct.includes('json') ? r.json() : r.text(); } finally { clearTimeout(tm); } }
const fmtB = n => n == null ? '—' : n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(1) + ' GB';
const isWin = n => /\.(exe|msi|bat|cmd)$/i.test(n);
const isText = n => /\.(txt|md|json|js|py|c|h|cpp|java|html|css|sh|conf|ini|log|csv|xml|yml|yaml)$/i.test(n) || !/\.[a-z0-9]{1,5}$/i.test(n);
let SYS = {};

async function linuxProbe() { if (location.protocol !== 'file:') return null; const tries = QTOK ? 20 : 2; for (let i = 0; i < tries; i++) { try { const r = await Promise.race([qd('/ping', null, { ms: 1500 }), sleep(1500).then(() => null)]); if (r && r.ok && r.host === 'qos-linux') return r; } catch (e) {} await sleep(500); } return null; }
const _boot7L = boot7;
boot7 = async function () { const p = await linuxProbe(); if (p) linuxMode(p); return _boot7L(); };

G.bolt = G.bolt || '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'; G.power = G.power || '<path d="M12 3v9"/><path d="M6.3 7.4a8 8 0 1 0 11.4 0"/>';
function linuxMode(p) { window.QOS_LINUX = p; const d = document.documentElement; d.classList.add('qoslinux'); d.classList.remove('realphone');
  S.net = true; if (!S.netAt) S.netAt = Date.now(); save();
  const pollSys = async () => { try { SYS = await qd('/sys', null, { ms: 6000 }); drawSB(); } catch (e) {} };
  pollSys(); setInterval(pollSys, 10000);

  // consent: the real OS network; agreeing in setup just records it
  askNet = () => Promise.resolve(true); grantNet = async () => { S.net = true; S.netAt = Date.now(); save(); };

  // ---------- real browser ----------
  const openWeb = (url, app) => qd('/launch', { app: 'browser', url, mode: app ? 'app' : null }).then(r => { if (!r.ok) toast(r.error || 'Couldn’t open the browser'); else toast(app ? 'Opening…' : 'Opening in Browser…'); }).catch(() => toast('QOS daemon isn’t responding'));
  openOutside = function (u) { u = String(u || ''); if (/^https?:/i.test(u)) return openWeb(u); if (/^(mailto|tel):/i.test(u)) return openWeb(u); toast('Can’t open that link'); };
  const _openLink = openLink; openLink = function (ctx, u) { const yt = (u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1]; if (yt) return _openLink(ctx, u); openWeb(u); };
  resultsView = (ctx, q) => { openWeb('https://www.google.com/search?q=' + encodeURIComponent(q)); return { title: q, large: false, render(b, v) { b.innerHTML = `<div class="netoff">${svg('globe', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Opened in Browser</b><p>Google results for “${esc(q)}” are in the Browser window.</p><button class="btn pri" data-again>Open again</button></div>`; $('[data-again]', b).onclick = () => openWeb('https://www.google.com/search?q=' + encodeURIComponent(q)); } }; };
  liveView = (u, ctx) => { openWeb(u); return { title: host(u), large: false, render(b) { b.innerHTML = `<div class="netoff"><b>Opened in Browser</b><p>${esc(u)}</p></div>`; } }; };
  const _launchL = launch;
  launch = function (id, arg, fromEl) { const a = APPS[id];
    if (id === 'web') { const u = arg && (arg.live || (typeof arg === 'string' && arg)); HW.tap(); return openWeb(u ? (isURL(u) ? toURL(u) : 'https://www.google.com/search?q=' + encodeURIComponent(u)) : 'https://www.google.com'); }
    if (/^w_/.test(id) && a && a.web) { HW.tap(); return openWeb(a.web, true); }
    if (id === 'terminal') { HW.tap(); return qd('/launch', { app: 'terminal' }).then(r => r.ok || toast(r.error)); }
    if (a && a.lx) { HW.tap(); return qd('/launch', { app: 'desktop', id: a.lx }).then(r => r.ok || toast(r.error)); }
    return _launchL(id, arg, fromEl); };
  APPS.web.desc = 'Chromium: every website, real tabs and logins'; APPS.terminal.desc = 'Real Linux terminal';

  // ---------- Files: the real file system ----------
  APPS.files.open = function (ctx, arg) { ctx.push(fsView(ctx, (arg && arg.path) || p.home || '~', arg && arg.filter)); };
  APPS.files.reopen = function (ctx, arg) { if (arg && arg.path) ctx.push(fsView(ctx, arg.path, arg.filter)); };

  // ---------- new apps ----------
  G.app_windows = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#0a64d6" stroke="none"/><rect x="5.5" y="6.5" width="13" height="11" rx="1.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M5.5 9.5h13" stroke="#fff" stroke-width="1.6"/><text x="12" y="15.6" text-anchor="middle" font-size="4.6" font-weight="700" fill="#fff" stroke="none" font-family="sans-serif">EXE</text>';
  G.app_lxapps = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#2b2b30" stroke="none"/><rect x="5.5" y="5.5" width="5" height="5" rx="1.4" fill="#ffd23f" stroke="none"/><rect x="13.5" y="5.5" width="5" height="5" rx="1.4" fill="#34c759" stroke="none"/><rect x="5.5" y="13.5" width="5" height="5" rx="1.4" fill="#0a84ff" stroke="none"/><rect x="13.5" y="13.5" width="5" height="5" rx="1.4" fill="#ff453a" stroke="none"/>';
  app({ id: 'windows', name: 'EXE Apps', icon: 'app_windows', color: ['#1e88ff', '#0a64d6'], core: true, group: 'Tools', desc: 'Run Windows programs (.exe) with Wine', open(ctx) { ctx.push(windowsView(ctx)); } });
  app({ id: 'lxapps', name: 'Linux Apps', icon: 'app_lxapps', color: ['#3a3a40', '#1c1c1e'], core: true, group: 'Tools', desc: 'Every program installed on this computer', open(ctx) { ctx.push(lxAppsView(ctx)); } });
  ['windows', 'lxapps'].forEach(id => { if (!S.installed.includes(id)) S.installed.push(id); });
  if (!S.lxHome) { S.lxHome = true; S.dock = ['web', 'files', 'windows', 'store'].filter(id => APPS[id]); save(); }

  // ---------- Store: Linux and Windows apps ----------
  const _storeHomeL = storeHome;
  storeHome = function (ctx) { const v = _storeHomeL(ctx), r = v.render; v.render = (b, vv) => { r(b, vv); const card = h(`<div class="group" style="margin:4px 16px 10px"><button class="row tap" data-lx>${iconHTML('lxapps', 'sm')}<span class="tx"><b>Linux apps</b><small>Programs installed on this computer</small></span>${svg('chev', 'class="chev"')}</button><button class="row tap" data-win>${iconHTML('windows', 'sm')}<span class="tx"><b>Windows apps (.exe)</b><small>Download an .exe in Browser, then open it from Files</small></span>${svg('chev', 'class="chev"')}</button></div>`);
    const first = b.firstElementChild; b.insertBefore(card, first ? first.nextSibling : null);
    $('[data-lx]', card).onclick = () => ctx.push(lxAppsView(ctx)); $('[data-win]', card).onclick = () => ctx.push(windowsView(ctx)); }; return v; };

  // ---------- Settings: the real computer ----------
  const _settingsL = settingsHome;
  settingsHome = function (ctx) { const v = _settingsL(ctx), r = v.render; v.render = (b, vv) => { r(b, vv);
    const inject = () => { if ($('.lxgrp', b)) return; const g = h(`<div class="lxgrp"><div class="lab">This computer</div><div class="group">
      <button class="row tap" data-lxg="wifi"><span class="ic xs" style="background:linear-gradient(160deg,#38bdf8,#0a64d6)">${svg('wifi')}</span><span class="tx"><b>Wi-Fi</b><small>${esc(SYS.wifi_ssid || 'Not connected')}</small></span>${svg('chev', 'class="chev"')}</button>
      <button class="row tap" data-lxg="battery"><span class="ic xs" style="background:linear-gradient(160deg,#4ade80,#16a34a)">${svg('bolt')}</span><span class="tx"><b>Battery</b><small>${SYS.battery == null ? 'No battery (desktop)' : SYS.battery + '%' + (SYS.charging ? ' · charging' : '')}</small></span>${svg('chev', 'class="chev"')}</button>
      <button class="row tap" data-lxg="storage"><span class="ic xs" style="background:linear-gradient(160deg,#a3a3a3,#525252)">${svg('folder')}</span><span class="tx"><b>Storage</b><small>${fmtB(SYS.disk_used)} of ${fmtB(SYS.disk_total)} used</small></span>${svg('chev', 'class="chev"')}</button>
      <button class="row tap" data-lxg="about"><span class="ic xs" style="background:linear-gradient(160deg,#94a3b8,#334155)">${svg('info')}</span><span class="tx"><b>About this computer</b><small>${esc(SYS.cpu || '')}</small></span>${svg('chev', 'class="chev"')}</button>
      <button class="row tap" data-lxg="power"><span class="ic xs" style="background:linear-gradient(160deg,#f87171,#dc2626)">${svg('power')}</span><span class="tx"><b>Power</b><small>Shut down, restart, sleep</small></span>${svg('chev', 'class="chev"')}</button></div></div>`);
      const anchor = $('.sbar', b) || b.firstElementChild; b.insertBefore(g, anchor ? anchor.nextSibling : b.firstChild);
      g.onclick = e => { const t = e.target.closest('[data-lxg]'); if (!t) return; HW.tap(); const k = t.dataset.lxg;
        if (k === 'wifi') wifiSheet(); if (k === 'power') powerSheet(); if (k === 'about' || k === 'battery' || k === 'storage') ctx.push(aboutPC()); }; };
    inject(); new MutationObserver(inject).observe(b, { childList: true }); }; return v; };

  // ---------- Control centre: real Wi-Fi, volume, brightness, power ----------
  const _openCCL = openCC;
  openCC = function () { _openCCL(); const cc = $('#cc'); if (!cc || cc.classList.contains('out') || $('.lxcc', cc)) return;
    const m = h(`<div class="ccw lxcc"><div style="display:flex;gap:10px;margin-bottom:12px"><button class="btn" data-lw style="flex:1;justify-content:flex-start;gap:8px">${svg('wifi')}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(SYS.wifi_ssid || 'Wi-Fi')}</span></button><button class="btn" data-lp aria-label="Power">${svg('power')}</button></div>
      <label style="display:flex;align-items:center;gap:10px;margin:6px 0">${svg('vol', 'style="width:20px;height:20px"')}<input type="range" min="0" max="100" value="${SYS.volume ?? 50}" data-vol style="flex:1"></label>
      <label style="display:flex;align-items:center;gap:10px;margin:6px 0">${svg('sun', 'style="width:20px;height:20px"')}<input type="range" min="5" max="100" value="${SYS.brightness ?? 80}" data-bri style="flex:1"></label></div>`);
    const g = $('.ccg', cc); g.after(m); m.onclick = e => e.stopPropagation();
    $('[data-lw]', m).onclick = () => { closeCC(); wifiSheet(); }; $('[data-lp]', m).onclick = () => { closeCC(); powerSheet(); };
    let tv, tb; $('[data-vol]', m).oninput = e => { clearTimeout(tv); tv = setTimeout(() => qd('/set', { volume: e.target.value }), 120); };
    $('[data-bri]', m).oninput = e => { clearTimeout(tb); tb = setTimeout(() => qd('/set', { brightness: e.target.value }), 120); }; };

  // ---------- status bar with real values ----------
  const _drawSBL = drawSB;
  drawSB = function () { _drawSBL(); const sb = $('#sb'); if (!sb || !SYS) return; const r = $('.r', sb); if (!r) return;
    const wifi = SYS.wifi_ssid ? `<span title="${esc(SYS.wifi_ssid)}" style="display:inline-flex">${svg('wifi')}</span>` : SYS.ip ? '<small>LAN</small>' : '<small>Offline</small>';
    const bat = SYS.battery == null ? '' : `<span class="batt num" aria-label="Battery ${SYS.battery}%"><small style="margin-right:4px">${SYS.battery}%</small>${SYS.charging ? '⚡' : ''}<i><b style="width:${SYS.battery}%;${SYS.battery < 20 && !SYS.charging ? 'background:#ff3b30' : ''}"></b></i></span>`;
    r.innerHTML = wifi + bat; };

  // ---------- Focus Lock: nothing to escape ----------
  if (APPS.kiosk) APPS.kiosk.open = ctx => ctx.push({ title: 'Focus Lock', render(b) { b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>QOS is the operating system</b><p>On this computer QOS is the whole system: there’s no other desktop to escape to. Use Lock now in Settings to lock the screen.</p><button class="btn pri" data-l>Lock now</button></div>`; $('[data-l]', b).onclick = () => lockScreen(); } });
}

// ---------- views ----------
function fsView(ctx, path, filter) { return { title: path.split('/').filter(Boolean).pop() || 'Computer', large: false,
  actions: [{ icon: 'out', label: 'Open in file manager', fn: () => qd('/launch', { app: 'files', path }) }, { icon: 'plus', label: 'New file', fn: async () => { const n = await dialog('New text file', '', { input: 'Untitled.txt', ok: 'Create', cancel: 'Cancel' }); if (n) { await qd('/write', { path: path.replace(/\/$/, '') + '/' + n }, { method: 'POST', body: '' }); ctx.top().onShow && ctx.top().onShow(); } } }],
  render(b, v) { const draw = async () => { b.innerHTML = `<div class="src" style="padding:0 18px 8px;color:var(--ink2);font-size:13px;word-break:break-all">${esc(path)}</div><div class="group fsl"><div class="row"><span class="spin"></span></div></div>`;
    let list; try { list = await qd('/ls', { path }); } catch (e) { list = { ok: false, error: 'QOS daemon isn’t responding' }; }
    const g = $('.fsl', b); if (!Array.isArray(list)) { g.outerHTML = empty('folder', 'Can’t open this folder', list.error); return; }
    let items = list.sort((a, c) => (c.dir - a.dir) || a.name.localeCompare(c.name)); if (filter === 'win') items = items.filter(x => x.dir || isWin(x.name));
    if (!items.length) { g.outerHTML = empty('folder', filter === 'win' ? 'No Windows programs here' : 'Empty folder', filter === 'win' ? 'Download an .exe or .msi in Browser and it will appear here.' : ''); return; }
    g.innerHTML = items.map(x => `<button class="row tap" data-n="${esc(x.name)}" data-d="${x.dir ? 1 : 0}"><span class="ic xs" style="background:${x.dir ? 'linear-gradient(160deg,#60a5fa,#1d4ed8)' : isWin(x.name) ? 'linear-gradient(160deg,#1e88ff,#0a64d6)' : 'linear-gradient(160deg,#cbd5e1,#64748b)'}">${svg(x.dir ? 'folder' : isWin(x.name) ? 'app_windows' : 'note')}</span><span class="tx"><b>${esc(x.name)}</b><small>${x.dir ? 'Folder' : fmtB(x.size)}${x.mtime ? ' · ' + new Date(x.mtime * 1000).toLocaleDateString() : ''}</small></span>${x.dir ? svg('chev', 'class="chev"') : ''}</button>`).join('');
    g.onclick = async e => { const t = e.target.closest('[data-n]'); if (!t) return; HW.tap(); const full = path.replace(/\/$/, '') + '/' + t.dataset.n;
      if (t.dataset.d === '1') return ctx.push(fsView(ctx, full, filter));
      const n = t.dataset.n, opts = [];
      if (isWin(n)) opts.push({ t: 'Run with Windows (Wine)', icon: 'play' }); opts.push({ t: 'Open', icon: 'out' }); if (isText(n)) opts.push({ t: 'Edit', icon: 'note' });
      const r = await sheet(n, opts); const pick = r == null ? null : opts[r].t;
      if (pick && pick.startsWith('Run')) { const x = await qd('/run', { path: full }); toast(x.ok ? 'Starting ' + n + '… (first run sets up Windows, give it a minute)' : x.error); }
      if (pick === 'Open') { const x = await qd('/open', { path: full }); if (!x.ok) toast(x.error); }
      if (pick === 'Edit') ctx.push(editView(full)); }; };
  draw(); v.onShow = draw; } }; }
function editView(full) { return { title: full.split('/').pop(), large: false, actions: [{ icon: 'check', label: 'Save', fn: async () => { const t = $('#lxed'); const r = await qd('/write', { path: full }, { method: 'POST', body: t.value }); toast(r.ok ? 'Saved' : r.error); } }],
  render(b, v) { v.vb.style.paddingBottom = '0'; b.innerHTML = `<textarea id="lxed" spellcheck="false" style="width:calc(100% - 32px);margin:0 16px;height:calc(100% - 20px);min-height:300px;font:14px/1.5 var(--mono);border:0;border-radius:var(--r-md);padding:12px;background:var(--surface);color:var(--ink)"></textarea>`;
    qd('/read', { path: full }).then(t => { $('#lxed', b).value = typeof t === 'string' ? t : (t.error || ''); }); } }; }
function windowsView(ctx) { return { title: 'EXE Apps', render(b, v) { const home = (QOS_LINUX && QOS_LINUX.home) || '~';
  b.innerHTML = `<div class="netoff">${svg('app_windows', 'style="width:40px;height:40px"')}<b>Run Windows programs</b><p>QOS runs .exe and .msi files with Wine, the free Windows layer used by Steam Deck. Most apps and many games work; anti-cheat games and some big apps don’t.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-dl>Download programs</button><button class="btn" data-files>Open Downloads</button></div></div>
    <div class="lab">Windows programs in Downloads</div><div class="wl"></div>`;
  $('[data-dl]', b).onclick = () => qd('/launch', { app: 'browser', url: 'https://www.google.com/search?q=download+windows+exe' });
  $('[data-files]', b).onclick = () => ctx.push(fsView(ctx, home + '/Downloads'));
  const list = fsView(ctx, home + '/Downloads', 'win'); const holder = $('.wl', b); list.render(holder, { onShow: null });
  v.onShow = () => list.render(holder, {}); } }; }
function lxAppsView(ctx) { return { title: 'Linux Apps', render(b) { b.innerHTML = `${field('Search programs')}<div class="lxg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:18px 8px;padding:8px 14px 30px"><span class="spin"></span></div>`;
  let all = []; const draw = q => { const g = $('.lxg', b); const list = all.filter(a => !q || a.name.toLowerCase().includes(q)); g.innerHTML = list.length ? list.map(a => `<button class="ai" data-id="${esc(a.id)}" style="width:auto">${a.icon ? `<span class="ic" style="background:#fff"><img src="${a.icon}" alt="" style="width:78%;height:78%;margin:11%;object-fit:contain;position:relative;z-index:1"></span>` : `<span class="ic" style="background:linear-gradient(160deg,#64748b,#334155);color:#fff;display:grid;place-items:center;font-weight:700;font-size:22px">${esc(a.name[0] || '?')}</span>`}<span>${esc(a.name)}</span></button>`).join('') : empty('search', 'No programs', ''); };
  qd('/apps').then(r => { all = Array.isArray(r) ? r : []; draw(''); }).catch(() => { $('.lxg', b).innerHTML = empty('grid', 'QOS daemon isn’t responding', ''); });
  bindField(b, { onInput: t => draw(t.toLowerCase().trim()) });
  b.addEventListener('click', e => { const t = e.target.closest('[data-id]'); if (!t) return; HW.tap(); qd('/launch', { app: 'desktop', id: t.dataset.id }).then(r => toast(r.ok ? 'Opening…' : r.error)); }); } }; }
function aboutPC() { return { title: 'This computer', render(b, v) { const draw = () => { const s = SYS;
  b.innerHTML = `<div class="group">${[['Name', s.hostname], ['System', (s.os || 'Linux') + ' · QOS Linux edition'], ['Kernel', s.kernel], ['Processor', (s.cpu || '') + (s.cores ? ' · ' + s.cores + ' cores' : '')], ['Memory', fmtB(s.mem_used) + ' of ' + fmtB(s.mem_total) + ' used'], ['Storage', fmtB(s.disk_used) + ' of ' + fmtB(s.disk_total) + ' used'], ['Battery', s.battery == null ? 'No battery' : s.battery + '%' + (s.charging ? ' · charging' : '')], ['Wi-Fi', s.wifi_ssid ? s.wifi_ssid + (s.wifi_signal ? ' · ' + s.wifi_signal + '%' : '') : 'Not connected'], ['IP address', s.ip], ['Up for', s.uptime ? Math.floor(s.uptime / 3600) + ' h ' + Math.floor(s.uptime % 3600 / 60) + ' min' : '—']].map(([k, val]) => `<div class="row"><span class="tx"><b>${k}</b></span><span class="end" style="max-width:62%;text-align:right;color:var(--ink2)">${esc(val == null ? '—' : String(val))}</span></div>`).join('')}</div>
    <div class="group" style="margin-top:14px">${s.disk_total ? `<div style="padding:14px 16px"><div style="height:10px;border-radius:5px;background:var(--sunk);overflow:hidden"><div style="height:100%;width:${Math.round(100 * s.disk_used / s.disk_total)}%;background:var(--accent)"></div></div><small style="color:var(--ink2)">${fmtB(s.disk_total - s.disk_used)} free</small></div>` : ''}</div>`; };
  draw(); qd('/sys').then(x => { SYS = x; draw(); }).catch(() => {}); v.onShow = draw; } }; }
async function wifiSheet() { const n = h(`<div class="sheet" role="dialog" aria-label="Wi-Fi"><div class="grab"></div><div class="st">Wi-Fi</div><div class="sm">${SYS.wifi_ssid ? 'Connected to ' + esc(SYS.wifi_ssid) : 'Not connected'}</div><div class="opts wfl" style="max-height:52vh;overflow:auto"><div class="row"><span class="spin"></span><span class="tx"><small>Looking for networks…</small></span></div></div></div>`);
  const close = overlay(n, {}); const done = () => { OVL.pop(); close(); };
  let list; try { list = await qd('/wifi/scan', null, { ms: 20000 }); } catch (e) { list = { error: 'QOS daemon isn’t responding' }; }
  const box = $('.wfl', n); if (!Array.isArray(list)) { box.innerHTML = `<div class="row"><span class="tx"><small>${esc(list.error || 'No Wi-Fi')}</small></span></div>`; return; }
  box.innerHTML = list.length ? list.map(w => `<button class="row" data-s="${esc(w.ssid)}" data-sec="${w.secure ? 1 : 0}"><span style="display:inline-flex;opacity:${.35 + w.signal / 160}">${svg('wifi')}</span><span class="tx"><b>${esc(w.ssid)}</b><small>${w.ssid === SYS.wifi_ssid ? 'Connected' : w.secure ? 'Secured' : 'Open'}</small></span>${w.secure ? svg('lock', 'style="width:16px;height:16px;opacity:.6"') : ''}</button>`).join('') : '<div class="row"><span class="tx"><small>No networks found</small></span></div>';
  box.onclick = async e => { const t = e.target.closest('[data-s]'); if (!t) return; const ssid = t.dataset.s; let pass = null;
    if (t.dataset.sec === '1' && ssid !== SYS.wifi_ssid) { done(); pass = await dialog(ssid, 'Wi-Fi password', { input: '', ok: 'Join', cancel: 'Cancel', placeholder: 'Password' }); if (pass == null) return; } else done();
    toast('Joining ' + ssid + '…'); const r = await qd('/wifi/connect', { ssid, pass }, { ms: 45000 }).catch(() => ({ ok: false, error: 'No response' })); toast(r.ok ? 'Connected to ' + ssid : 'Couldn’t join: ' + (r.error || '')); }; }
async function powerSheet() { const r = await sheet('Power', [{ t: 'Sleep', icon: 'moon' }, { t: 'Restart', icon: 'refresh' }, { t: 'Shut Down', icon: 'power', danger: true }]); if (r == null) return;
  const a = ['suspend', 'reboot', 'shutdown'][r]; if (r > 0 && !(await ask(r === 1 ? 'Restart now?' : 'Shut down now?', 'Unsaved work in open programs may be lost.', { ok: r === 1 ? 'Restart' : 'Shut Down', danger: true }))) return;
  const x = await qd('/power', { action: a }).catch(() => ({ ok: false, error: 'No response' })); if (!x.ok) toast(x.error); }

// ================= QOS 1.1: Lite mode (any device) =================
S.lite = !!S.lite;
function applyLite() { document.documentElement.classList.toggle('lite', !!S.lite); }
applyLite();
{ const _at = applyTheme; applyTheme = function () { _at(); applyLite(); }; }
{ const _sp = spring; spring = function (o) { return _sp(S.lite ? Object.assign({}, o, { response: Math.min(o.response || .4, .26), damping: Math.max(o.damping == null ? 1 : o.damping, .96) }) : o); }; }
{ const _ph = paintHome; paintHome = function (p) { _ph(p); if (S.lite) { const hm = $('#home'); if (hm) hm.style.filter = ''; } }; }
{ const _sh = settingsHome; settingsHome = function (ctx) { const v = _sh(ctx), r = v.render; v.render = (b, vv) => { r(b, vv);
    const inject = () => { if ($('[data-lite]', b)) return; const red = $('[data-tog="reduce"]', b); const row = red && red.closest('.row'); if (!row) return;
      const n = h(`<div class="row" data-s="lite mode performance fast speed battery blur"><span class="ic xs" style="background:linear-gradient(160deg,#34d399,#059669)">${svg('bolt')}</span><span class="tx"><b>Lite mode</b><small>Faster on older computers and phones: no blur, shorter animations</small></span><button class="toggle ${S.lite ? 'on' : ''}" data-lite aria-pressed="${S.lite}" aria-label="Lite mode"></button></div>`);
      row.after(n); $('[data-lite]', n).onclick = e => { S.lite = !S.lite; save(); applyLite(); HW.tap(); e.currentTarget.classList.toggle('on', S.lite); e.currentTarget.setAttribute('aria-pressed', S.lite); toast(S.lite ? 'Lite mode on' : 'Lite mode off'); }; };
    inject(); new MutationObserver(inject).observe(b, { childList: true, subtree: true }); }; return v; }; }
G.bolt = G.bolt || '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>';

// ================= QOS Linux 1.1: Flathub, developer tools, installer =================
const FH_FEATURED = [['org.libreoffice.LibreOffice', 'LibreOffice', 'Documents, spreadsheets, slides'], ['org.gimp.GIMP', 'GIMP', 'Photo editing'], ['com.obsproject.Studio', 'OBS Studio', 'Record and stream your screen'],
  ['com.discordapp.Discord', 'Discord', 'Voice, video and chat'], ['com.spotify.Client', 'Spotify', 'Music streaming'], ['org.telegram.desktop', 'Telegram', 'Messaging'], ['com.valvesoftware.Steam', 'Steam', 'PC games'],
  ['org.blender.Blender', 'Blender', '3D modelling and animation'], ['org.inkscape.Inkscape', 'Inkscape', 'Vector drawing'], ['org.kde.krita', 'Krita', 'Digital painting']];
const fhIcon = id => `https://dl.flathub.org/repo/appstream/x86_64/icons/128x128/${id}.png`;
const FH = { installed: new Set(), jobs: {} };
async function fhRefresh() { try { const l = await qd('/flatpak/list', null, { ms: 20000 }); if (Array.isArray(l)) FH.installed = new Set(l.map(x => x.id)); } catch (e) {} }
function fhBtn(id) { const j = FH.jobs[id];
  if (j && (j.state === 'queued' || j.state === 'running')) return `<button class="btn sm ing getb" disabled style="min-width:84px;--p:${j.pct || 0}%">${j.action === 'remove' ? 'Removing' : (j.pct ? j.pct + '%' : 'Starting')}</button>`;
  if (FH.installed.has(id)) return `<span style="display:flex;gap:6px"><button class="btn sm" data-fopen="${esc(id)}" style="min-width:64px">Open</button><button class="btn sm" data-frm="${esc(id)}" aria-label="Remove">${svg('trash')}</button></span>`;
  return `<button class="btn sm pri" data-fget="${esc(id)}" style="min-width:64px">Get</button>`; }
const fhRow = ([id, n, d]) => `<div class="row ind" data-fid="${esc(id)}"><span class="ic sm" style="background:#fff"><img src="${fhIcon(id)}" alt="" style="width:100%;height:100%;border-radius:inherit;position:relative;z-index:1;object-fit:contain" onerror="this.replaceWith(document.createTextNode('${esc((n || '?')[0])}'))"></span><span class="tx"><b>${esc(n)}</b><small>${esc(d || id)}</small></span><span data-fbtn="${esc(id)}">${fhBtn(id)}</span></div>`;
function fhPaint(root) { $$('[data-fbtn]', root).forEach(s => s.innerHTML = fhBtn(s.dataset.fbtn)); }
async function fhJob(id, action, root, name) { const r = await qd(action === 'remove' ? '/flatpak/remove' : '/flatpak/install', { id }, { ms: 20000 }).catch(() => ({ ok: false, error: 'No response' }));
  if (!r.ok) return toast(r.error || 'Couldn’t start'); FH.jobs[id] = { state: 'queued', pct: 0, action }; fhPaint(root);
  const poll = async () => { const s = await qd('/flatpak/status', { id }).catch(() => null); if (s) { FH.jobs[id] = { state: s.state, pct: s.pct, action }; }
    fhPaint(root); if (s && (s.state === 'done' || s.state === 'error')) { delete FH.jobs[id]; await fhRefresh(); fhPaint(root);
      if (s.state === 'done') notify({ app: 'store', title: action === 'remove' ? name + ' removed' : name + ' installed', body: action === 'remove' ? '' : 'Open it from the Store or Linux Apps.' }); else toast('Didn’t work: ' + (s.log_tail || 'error').split('\n').pop().slice(0, 90)); return; }
    setTimeout(poll, 1000); }; poll(); }
function flathubView(ctx) { return { title: 'Flathub', render(b, v) {
  b.innerHTML = `${field('Search 3,000+ Linux apps')}<div class="fhres"></div><div class="lab">Popular</div><div class="group fhfeat">${FH_FEATURED.map(fhRow).join('')}</div>
    <div class="note">Apps download from Flathub, the free Linux app store, and stay sandboxed. Big ones take a while: LibreOffice and Steam are a few hundred MB.</div>`;
  const onClick = e => { const g = e.target.closest('[data-fget]'), o = e.target.closest('[data-fopen]'), rm = e.target.closest('[data-frm]'); const rowEl = e.target.closest('[data-fid]'); const name = rowEl ? $('b', rowEl).textContent : '';
    if (g) { HW.tap(); fhJob(g.dataset.fget, 'install', b, name); }
    if (o) { HW.tap(); qd('/launch', { app: 'desktop', id: o.dataset.fopen }).then(r => toast(r.ok ? 'Opening ' + name + '…' : r.error)); }
    if (rm) ask('Remove ' + name + '?', 'It will be deleted from this computer.', { ok: 'Remove', danger: true }).then(y => y && fhJob(rm.dataset.frm, 'remove', b, name)); };
  b.addEventListener('click', onClick);
  let tm; bindField(b, { onInput: t => { clearTimeout(tm); const q = t.trim(); const box = $('.fhres', b); if (!q) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="group"><div class="row"><span class="spin"></span><span class="tx"><small>Searching Flathub…</small></span></div></div>';
    tm = setTimeout(async () => { const r = await qd('/flatpak/search', { q }, { ms: 45000 }).catch(() => ({ ok: false, error: 'No response' })); if (($('.sbar input', b) || {}).value.trim() !== q) return;
      box.innerHTML = Array.isArray(r) ? (r.length ? `<div class="lab">Results</div><div class="group">${r.map(x => fhRow([x.id, x.name, x.summary])).join('')}</div>` : `<div class="group"><div class="row"><span class="tx"><small>No apps found for “${esc(q)}”</small></span></div></div>`) : `<div class="group"><div class="row"><span class="tx"><small>${esc(r.error || 'Search failed')}</small></span></div></div>`; }, 450); } });
  fhRefresh().then(() => fhPaint(b)); v.onShow = () => fhRefresh().then(() => fhPaint(b)); } }; }

G.app_codium = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1f2a44" stroke="none"/><path d="M16.8 4.5 9.5 11 6.6 8.8 5 9.7v4.6l1.6.9 2.9-2.2 7.3 6.5 2.7-1.3V5.8z" fill="#2f9bf0" stroke="none"/><path d="M16.8 8.4v7.2L12.4 12z" fill="#1f2a44" stroke="none"/>';
G.app_install = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#0a84ff" stroke="none"/><rect x="5.5" y="13.5" width="13" height="5" rx="1.5" fill="#fff" stroke="none"/><path d="M12 5v7m-3-3 3 3 3-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
G.app_flathub = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#4a90d9" stroke="none"/><path d="M12 5.5 18 9v6l-6 3.5L6 15V9z" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M12 12v6.5M12 12l6-3M12 12 6 9" stroke="#fff" stroke-width="1.5"/>';
function installQosView(ctx) { return { title: 'Install QOS', render(b) {
  b.innerHTML = `<div class="netoff">${svg('app_install', 'style="width:44px;height:44px"')}<b>Install QOS on this computer</b><p>Right now QOS runs from the USB stick, so nothing you do is kept after a restart. Installing puts QOS on the laptop’s own drive: faster, and your files and apps stay.</p></div>
    <div class="group"><div class="row"><span class="tx"><b>⚠️ This can erase the drive</b><small>If you choose “Erase disk”, Windows and every file on the drive are deleted. The installer asks before it changes anything, and you can also install next to Windows.</small></span></div>
    <label class="row" style="cursor:pointer"><span class="tx"><b>I have backed up my files</b><small>Photos, documents, anything you want to keep</small></span><input type="checkbox" data-ok style="width:22px;height:22px;accent-color:var(--accent)"></label></div>
    <div style="padding:16px"><button class="btn pri blk" data-go disabled>Open the installer</button></div><div class="note">Keep the laptop plugged in. Installing takes about 10–20 minutes.</div>`;
  const ok = $('[data-ok]', b), go = $('[data-go]', b); ok.onchange = () => go.disabled = !ok.checked;
  go.onclick = async () => { const r = await qd('/install/start').catch(() => ({ ok: false, error: 'No response' })); toast(r.ok ? 'Opening the installer…' : r.error); }; } }; }

{ const _lm = linuxMode; linuxMode = function (p) { _lm(p);
  // developer tools on the home screen
  app({ id: 'vscodium', name: 'VSCodium', icon: 'app_codium', color: ['#24344f', '#1f2a44'], core: true, group: 'Tools', lx: 'codium', desc: 'VS Code without Microsoft tracking: code in any language' });
  app({ id: 'flathub', name: 'Flathub', icon: 'app_flathub', color: ['#5aa0e6', '#3b7fc4'], core: true, group: 'Tools', desc: 'Install Linux apps: LibreOffice, GIMP, Discord, Spotify, Steam…', open(ctx) { ctx.push(flathubView(ctx)); } });
  if (!S.dev11) { S.dev11 = true; ['vscodium', 'terminal', 'flathub'].forEach(id => { if (APPS[id] && !S.installed.includes(id)) S.installed.push(id); }); if (!S.dock.includes('vscodium')) S.dock.splice(2, 0, 'vscodium'); S.dock = S.dock.slice(0, 5); if (Array.isArray(S.order)) S.order = ['vscodium', 'terminal', 'flathub'].concat(S.order.filter(x => !['vscodium', 'terminal', 'flathub'].includes(x))); save(); }
  if (APPS.terminal) APPS.terminal.core = true;
  // lite mode on weaker computers (first boot only; the user can turn it off)
  if (!S.liteAsked) qd('/hw').then(hw => { S.liteAsked = true; if (hw && hw.lite_recommended && !S.lite) { S.lite = true; applyLite(); setTimeout(() => toast('Lite mode is on to keep this computer fast (Settings → Display)'), 2500); } save(); }).catch(() => {});
  // installer
  qd('/install/available').then(r => { if (r && r.ok) { app({ id: 'installqos', name: 'Install QOS', icon: 'app_install', color: ['#2b95ff', '#0a84ff'], core: true, group: 'Tools', desc: 'Put QOS on this computer’s drive', open(ctx) { ctx.push(installQosView(ctx)); } }); if (!S.installed.includes('installqos')) { S.installed.push('installqos'); save(); } if ($('#home')) buildHome(); } }).catch(() => {});
  // Store: Flathub row next to Linux / Windows apps
  const _sh2 = storeHome; storeHome = function (ctx) { const v = _sh2(ctx), r = v.render; v.render = (b, vv) => { r(b, vv); const lx = $('[data-lx]', b); if (!lx || $('[data-fh]', b)) return;
    const row = h(`<button class="row tap" data-fh>${iconHTML('flathub', 'sm')}<span class="tx"><b>Flathub apps</b><small>LibreOffice, GIMP, Discord, Spotify, Steam and 3,000+ more</small></span>${svg('chev', 'class="chev"')}</button>`);
    lx.after(row); row.onclick = () => ctx.push(flathubView(ctx)); }; return v; };
}; }
