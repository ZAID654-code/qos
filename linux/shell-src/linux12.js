// ================= QOS Linux 1.2: speed, real app catalogue, new Store, Software Update =================
// Everything here only runs inside linuxMode(), so the iPhone/web/Android builds are unaffected.
const L12 = { apps: [], upd: null, cats: ['Office', 'Internet', 'Media', 'Graphics', 'Development', 'Games', 'Tools', 'Windows apps'] };
const L12_META = { Office: ['note', '#ff9f0a', 'office'], Internet: ['globe', '#0a84ff', 'browser'], Media: ['play', '#ff375f', 'video'], Graphics: ['brush', '#bf5af2', 'photo'],
  Development: ['term', '#30d158', 'code'], Games: ['game', '#ffcc00', 'game'], Tools: ['gear', '#8e8e93', 'utility'], 'Windows apps': ['app_windows', '#0a64d6', 'wine'] };
const L12_QGROUP = { Internet: 'Internet', Media: 'Media', Games: 'Games', Tools: 'Tools', Faith: 'Tools' };
// desktop ids already covered by a QOS app (Browser = Chromium, VSCodium, Terminal)
const L12_SKIP = new Set(['chromium', 'codium', 'lxterminal', 'qos', 'qos-shell']);
const L12_HOME = ['libreoffice-writer', 'libreoffice-calc', 'libreoffice-impress', 'gimp', 'vlc', 'firefox-esr', 'thunderbird', 'mousepad'];
const L12_FEAT = [['libreoffice-writer', 'Write documents, open Word files'], ['gimp', 'Edit photos like a pro'], ['vlc', 'Plays every video and music file'], ['codium', 'Code in any language'], ['firefox-esr', 'A second browser, by Mozilla']];
const l12id = d => 'lx_' + d.replace(/[^\w.-]/g, '_');
const l12app = d => APPS[d === 'codium' ? 'vscodium' : l12id(d)];

function l12register(list) {
  L12.apps = (Array.isArray(list) ? list : []).filter(a => a && a.id && !L12_SKIP.has(a.id));
  L12.apps.forEach(a => { const id = l12id(a.id), m = L12_META[a.category] || L12_META.Tools, gk = 'lxi_' + id;
    if (a.icon) G[gk] = `<image href="${esc(a.icon)}" x="2" y="2" width="20" height="20" preserveAspectRatio="xMidYMid meet"/>`;
    else G[gk] = `<text x="12" y="16.3" text-anchor="middle" font-size="11" font-weight="700" font-family="Inter,system-ui,sans-serif" fill="#fff" stroke="none">${esc((a.name || '?').trim().slice(0, 2))}</text>`;
    const was = APPS[id]; const nm = String(a.name || a.id).replace(/^LibreOffice (?=\w)/, '').replace(/ media player$/i, '').replace(/ \(.*\)$/, '').replace(/^SimpleScreenRecorder$/, 'Screen Recorder'); const def = { id, name: nm, icon: gk, color: a.icon ? ['#fbfbfd', '#e4e4ea'] : [m[1], m[1]], group: L12_QGROUP[a.category] || 'Tools', cat12: a.category, lx: a.id, lxreal: !!a.icon, desc: a.comment || a.category + ' app', flat: !!a.flatpak };
    if (was) Object.assign(was, def); else app(def); });
}
function l12catOf(id) { const a = APPS[id]; if (!a) return 'Tools'; if (a.cat12) return a.cat12; if (id === 'vscodium' || id === 'terminal') return 'Development'; if (id === 'web' || id === 'flathub') return 'Internet';
  if (id === 'windows') return 'Windows apps'; if (id === 'files' || id === 'lxapps' || id === 'store' || id === 'installqos') return 'Tools'; return a.group === 'Faith' ? 'Tools' : (L12_QGROUP[a.group] || 'Tools'); }
const l12tile = id => `<button class="ai" data-app="${id}">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`;
const l12open = (desk, name) => { HW.tap(); return qd('/launch', { app: 'desktop', id: desk }).then(r => toast(r.ok ? 'Opening ' + (name || '') + '…' : r.error)).catch(() => toast('QOS daemon isn’t responding')); };

// ---------- App Library grouped by category ----------
function l12library(ctx) { return { title: 'App Library', render(b, v) {
  b.innerHTML = `${field('Search every app')}<div class="l12lib"></div><div style="padding:0 16px 30px"><button class="btn blk" data-store>${svg('bag')} Get more apps</button></div>`;
  const draw = () => { const q = ($('.sbar input', b) || { value: '' }).value.toLowerCase().trim();
    const ids = ORDER.filter(id => APPS[id] && !APPS[id].hidden && (APPS[id].lx ? true : installed(id)) && (APPS[id].name + ' ' + (APPS[id].desc || '')).toLowerCase().includes(q));
    const by = {}; ids.forEach(id => (by[l12catOf(id)] = by[l12catOf(id)] || []).push(id));
    const html = L12.cats.filter(c => by[c]).map(c => `<section class="l12sec"><div class="lab">${esc(c)} <small>${by[c].length}</small></div><div class="lgrid page">${by[c].sort((x, y) => APPS[x].name.localeCompare(APPS[y].name)).map(l12tile).join('')}</div></section>`).join('');
    $('.l12lib', b).innerHTML = html || empty('search', 'Nothing here', 'Try another name, or get it from the Store.');
    $$('.l12lib [data-app]', b).forEach(x => press(x, () => launch(x.dataset.app, null, $('.ic', x)), () => iconMenu(x.dataset.app))); };
  bindField(b, { onInput: draw }); $('[data-store]', b).onclick = () => launch('store'); draw(); v.onShow = draw; } }; }

// ---------- Software Update ----------
async function l12check(force) { if (L12.upd && !force && Date.now() - L12.upd.at < 6e5) return L12.upd;
  const r = await qd('/updates/check', null, { ms: 120000 }).catch(() => null); if (r && r.ok !== false) L12.upd = { debian: r.debian | 0, flatpak: r.flatpak | 0, at: Date.now() }; return L12.upd; }
function updatesView(ctx, embedded) { const V = { title: 'Software Update', render(b, v) { let poll = 0;
  const box = embedded ? b : (b.innerHTML = '<div class="l12upd"></div>', $('.l12upd', b));
  const paint = (st) => { const u = L12.upd, run = st && (st.state === 'running' || st.state === 'queued'), n = u ? u.debian + u.flatpak : null;
    box.innerHTML = `<div class="l12uhero">${svg('refresh', 'style="width:34px;height:34px"')}<b>${run ? 'Updating QOS…' : n == null ? 'Checking for updates…' : n ? n + ' update' + (n > 1 ? 's' : '') + ' available' : 'QOS is up to date'}</b>
      <small>${run ? 'You can keep working. Don’t turn off the computer.' : u ? `System packages: ${u.debian} · Store apps: ${u.flatpak}` : 'Looking at Debian and Flathub…'}</small>
      ${run ? `<div class="l12bar"><i style="width:${st.pct | 0}%"></i></div><small class="num">${st.pct | 0}%</small>` : ''}</div>
      <div class="group">${run ? `<div class="row"><span class="tx"><small class="l12log">${esc((st.log_tail || '').split('\n').pop() || 'Starting…')}</small></span></div>`
        : `<button class="row tap" data-all ${n ? '' : 'disabled'}><span class="tx"><b>Update all</b><small>Downloads and installs everything, keeps your files and settings</small></span>${n ? `<span class="l12badge">${n}</span>` : ''}</button>
        <button class="row tap" data-chk><span class="tx"><b>Check again</b><small>${u ? 'Last checked ' + new Date(u.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}</small></span>${svg('refresh', 'class="chev"')}</button>`}</div>
      <div class="note">Updates come from Debian’s security servers and Flathub. Big updates can take 10+ minutes on a slow connection.</div>`;
    const all = $('[data-all]', box), chk = $('[data-chk]', box);
    if (all) all.onclick = async () => { HW.tap(); const r = await qd('/updates/run', null, { ms: 20000 }).catch(() => ({ ok: false, error: 'No response' })); if (!r.ok) return toast(r.error || 'Couldn’t start'); watch(); };
    if (chk) chk.onclick = () => { HW.tap(); L12.upd = null; paint(); l12check(true).then(() => paint()); }; };
  const watch = async () => { clearTimeout(poll); if (!box.isConnected && !embedded) return; const st = await qd('/updates/status').catch(() => null);
    if (st && (st.state === 'running' || st.state === 'queued')) { paint(st); poll = setTimeout(watch, 1500); return; }
    if (st && st.state === 'done' && L12.updRunning) { notify({ app: 'settings', title: 'QOS is up to date', body: 'All updates installed.' }); }
    if (st && st.state === 'error' && L12.updRunning) toast('Update stopped: ' + ((st.log_tail || '').split('\n').pop() || 'error').slice(0, 90));
    L12.updRunning = false; if (st && (st.state === 'done' || st.state === 'error')) { L12.upd = null; await l12check(true); } else await l12check(); paint(); };
  paint(); qd('/updates/status').then(st => { if (st && (st.state === 'running' || st.state === 'queued')) { L12.updRunning = true; watch(); } else l12check().then(() => paint()); }).catch(() => l12check().then(() => paint()));
  v.onLeave = () => clearTimeout(poll); } };
  // "Update all" must flag the run so we can notify at the end
  const _r = V.render; V.render = (b, v) => { _r(b, v); b.addEventListener('click', e => { if (e.target.closest('[data-all]')) L12.updRunning = true; }, true); };
  return V; }

// ---------- Store: Discover · Categories · Installed · Updates ----------
function l12store(ctx, start) { return { title: 'Store', render(b, v) { let tab = start || 'disc', cat = null, tm;
  b.innerHTML = `<div class="l12tabs seg">${[['disc', 'Discover'], ['cats', 'Categories'], ['inst', 'Installed'], ['upd', 'Updates']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${field('Search apps and Flathub')}<div class="l12box" style="padding-bottom:30px"></div>`;
  const box = $('.l12box', b);
  const lxRow = a => { const A = l12app(a.id) || {}; return `<div class="row ind" data-lxid="${esc(a.id)}">${A.id ? iconHTML(A.id, 'sm') : ''}<span class="tx"><b>${esc(a.name)}</b><small>${esc(a.desc || a.comment || '')}</small></span><span style="display:flex;gap:6px;align-items:center"><small class="l12tag">Installed</small><button class="btn sm" data-lxopen="${esc(a.id)}" style="min-width:64px">Open</button></span></div>`; };
  const feat = () => L12_FEAT.map(([d, why]) => { const A = l12app(d); return A ? { id: d, name: A.name, desc: why } : null; }).filter(Boolean);
  const heroes = () => feat().map(a => { const A = l12app(a.id); return `<button class="l12card" data-lxopen="${esc(a.id)}"><span class="l12ci">${iconHTML(A.id)}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small><span class="btn sm">Open</span></button>`; }).join('');
  const fhSearch = (q, target, label) => { target.innerHTML = '<div class="group"><div class="row"><span class="spin"></span><span class="tx"><small>Searching Flathub…</small></span></div></div>';
    qd('/flatpak/search', { q }, { ms: 45000 }).catch(() => ({ ok: false, error: 'No response' })).then(r => { if (!target.isConnected) return;
      target.innerHTML = Array.isArray(r) ? (r.length ? `<div class="lab">${esc(label || 'From Flathub')}</div><div class="group">${r.slice(0, 24).map(x => fhRow([x.id, x.name, x.summary])).join('')}</div>` : `<div class="group"><div class="row"><span class="tx"><small>Nothing on Flathub for “${esc(q)}”</small></span></div></div>`) : `<div class="group"><div class="row"><span class="tx"><small>${esc(r.error || 'Flathub search failed. Check the internet connection.')}</small></span></div></div>`; fhPaint(b); }); };
  const draw = () => { const q = ($('.sbar input', b) || { value: '' }).value.trim(), ql = q.toLowerCase(); clearTimeout(tm);
    if (q) { const loc = L12.apps.filter(a => (a.name + ' ' + a.comment + ' ' + a.category).toLowerCase().includes(ql));
      const qos = ORDER.filter(id => APPS[id] && !APPS[id].hidden && !APPS[id].lx && (APPS[id].name + ' ' + APPS[id].desc).toLowerCase().includes(ql)).slice(0, 8);
      box.innerHTML = `${loc.length ? `<div class="lab">On this computer</div><div class="group">${loc.map(lxRow).join('')}</div>` : ''}${qos.length ? `<div class="lab">QOS apps</div><div class="group">${qos.map(id => `<div class="row ind tap" data-qdet="${id}">${iconHTML(id, 'sm')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${esc(APPS[id].desc)}</small></span>${getBtn(id)}</div>`).join('')}</div>` : ''}<div class="l12fh"></div>`;
      tm = setTimeout(() => fhSearch(q, $('.l12fh', box)), 400); return; }
    if (tab === 'disc') { box.innerHTML = `<div class="lab">Ready on this computer</div><div class="l12cards">${heroes()}</div>
        <div class="lab">Flathub picks</div><div class="group">${FH_FEATURED.map(fhRow).join('')}</div>
        <div class="group" style="margin-top:14px"><button class="row tap" data-qos>${iconHTML('store', 'sm')}<span class="tx"><b>QOS mini apps & games</b><small>YouTube, News, Weather, Chess, Sudoku and more</small></span>${svg('chev', 'class="chev"')}</button>
        <button class="row tap" data-win>${iconHTML('windows', 'sm')}<span class="tx"><b>Windows apps (.exe)</b><small>Run Windows programs with Wine</small></span>${svg('chev', 'class="chev"')}</button></div>`; fhPaint(b); return; }
    if (tab === 'cats') { if (!cat) { box.innerHTML = `<div class="l12cats">${L12.cats.map(c => { const m = L12_META[c], n = L12.apps.filter(a => a.category === c).length; return `<button class="l12cat" data-cat="${esc(c)}" style="--c:${m[1]}"><span>${svg(m[0])}</span><b>${esc(c)}</b><small>${n ? n + ' installed' : 'Browse'}</small></button>`; }).join('')}</div>`; return; }
      const loc = L12.apps.filter(a => a.category === cat); box.innerHTML = `<button class="l12back tap" data-cback>${svg('back')} All categories</button><h2 class="l12h">${esc(cat)}</h2>
        ${cat === 'Windows apps' ? `<div class="group"><button class="row tap" data-win>${iconHTML('windows', 'sm')}<span class="tx"><b>How to run a Windows program</b><small>Download the .exe in Browser, then open it from Files</small></span>${svg('chev', 'class="chev"')}</button></div>` : ''}
        ${loc.length ? `<div class="lab">Installed</div><div class="group">${loc.map(lxRow).join('')}</div>` : ''}<div class="l12fh"></div>`;
      if (cat !== 'Windows apps') fhSearch(L12_META[cat][2], $('.l12fh', box), 'More from Flathub'); return; }
    if (tab === 'inst') { box.innerHTML = `<div class="lab">Store apps (Flathub)</div><div class="group l12fl"><div class="row"><span class="spin"></span></div></div><div class="lab">Came with QOS</div><div class="group">${L12.apps.filter(a => !a.flatpak).map(lxRow).join('') || '<div class="row"><span class="tx"><small>None</small></span></div>'}</div><div class="note">Apps that came with QOS are part of the system and update with Software Update.</div>`;
      fhRefresh().then(() => { const el = $('.l12fl', box); if (!el) return; const ids = [...FH.installed]; el.innerHTML = ids.length ? ids.map(id => { const loc = L12.apps.find(a => a.id === id); return fhRow([id, loc ? loc.name : id.split('.').pop(), loc ? loc.comment : id]); }).join('') : '<div class="row"><span class="tx"><small>Nothing from Flathub yet. Find apps in Discover.</small></span></div>'; fhPaint(b); }); return; }
    if (tab === 'upd') { const V = updatesView(ctx, true); box.innerHTML = '<div></div>'; V.render(box.firstChild, v); } };
  b.addEventListener('click', e => { const t = e.target;
    const tb = t.closest('[data-t]'); if (tb && b.contains(tb) && tb.closest('.l12tabs')) { tab = tb.dataset.t; cat = null; $$('.l12tabs [data-t]', b).forEach(y => y.classList.toggle('on', y === tb)); const inp = $('.sbar input', b); if (inp && inp.value) { inp.value = ''; } draw(); return; }
    const c = t.closest('[data-cat]'); if (c) { HW.tap(); cat = c.dataset.cat; draw(); b.scrollTop = 0; return; }
    if (t.closest('[data-cback]')) { cat = null; draw(); return; }
    const lo = t.closest('[data-lxopen]'); if (lo) { const d = lo.dataset.lxopen, A = l12app(d); return l12open(d, A ? A.name : ''); }
    if (t.closest('[data-qos]')) return ctx.push(storeHome0(ctx)); if (t.closest('[data-win]')) return ctx.push(windowsView(ctx));
    const qd0 = t.closest('[data-qdet]'); if (qd0) return ctx.push(storeDetail(ctx, qd0.dataset.qdet));
    const g = t.closest('[data-fget]'), o = t.closest('[data-fopen]'), rm = t.closest('[data-frm]'); const rowEl = t.closest('[data-fid]'); const name = rowEl ? $('b', rowEl).textContent : '';
    if (g) { HW.tap(); fhJob(g.dataset.fget, 'install', b, name); }
    if (o) l12open(o.dataset.fopen, name);
    if (rm) ask('Remove ' + name + '?', 'It will be deleted from this computer.', { ok: 'Remove', danger: true }).then(y => y && fhJob(rm.dataset.frm, 'remove', b, name)); });
  bindField(b, { onInput: draw }); fhRefresh().then(() => fhPaint(b)); draw(); v.onShow = () => { if (tab !== 'upd') draw(); }; } }; }
let storeHome0 = null;

// ---------- speed ----------
function l12speed() {
  // idle: no status-bar / island repaint while another program has focus; catch up on return
  let dirty = false; const _dsb = drawSB; drawSB = function () { if (document.hidden || !document.hasFocus()) { dirty = true; return; } dirty = false; _dsb(); };
  const _isl = island; island = function () { if (document.hidden || !document.hasFocus()) return; _isl(); };
  const back = () => { if (dirty) drawSB(); }; addEventListener('focus', back); document.addEventListener('visibilitychange', back);
  document.documentElement.classList.toggle('l12bg', !document.hasFocus()); addEventListener('blur', () => document.documentElement.classList.add('l12bg')); addEventListener('focus', () => document.documentElement.classList.remove('l12bg'));
  // will-change only while the finger is down
  const osE = $('#os'); if (osE) { osE.addEventListener('pointerdown', () => document.documentElement.classList.add('l12drag'), true); const up = () => setTimeout(() => document.documentElement.classList.remove('l12drag'), 400); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); }
}

{ const _lm12 = linuxMode; linuxMode = function (p) { _lm12(p);
  document.documentElement.classList.add('l12');
  l12speed();
  // lite: re-check on every boot (virtual machine or no 3D acceleration = lite), unless the user chose themselves
  qd('/hw').then(hw => { if (!hw) return; L12.hw = hw; if (!S.liteUser && hw.lite_recommended && !S.lite) { S.lite = true; save(); applyLite(); } }).catch(() => {});
  { const _sh = settingsHome; settingsHome = function (ctx) { const v = _sh(ctx), r = v.render; v.render = (b, vv) => { r(b, vv);
      b.addEventListener('click', e => { if (e.target.closest('[data-lite]')) { S.liteUser = true; save(); } }, true);
      if ($('[data-swupd]', b)) return; const n = L12.upd ? L12.upd.debian + L12.upd.flatpak : 0;
      const card = h(`<div class="group" style="margin:4px 16px 10px"><button class="row tap" data-swupd data-s="software update upgrade system packages">${iconHTML('settings', 'sm')}<span class="tx"><b>Software Update</b><small>Keep QOS, its apps and security fixes current</small></span>${n ? `<span class="l12badge">${n}</span>` : ''}${svg('chev', 'class="chev"')}</button></div>`);
      const first = b.firstElementChild; b.insertBefore(card, first ? first.nextSibling : null); $('[data-swupd]', card).onclick = () => ctx.push(updatesView(ctx)); }; return v; }; }
  // catalogue of real programs: from cache now, fresh from the daemon in a moment
  try { const c = JSON.parse(localStorage.getItem('qos.l12apps') || 'null'); if (c) l12register(c); } catch (e) {}
  const afterApps = () => {
    if (!S.l12home && L12.apps.length) { S.l12home = true; const ids = L12_HOME.map(l12app).filter(Boolean).map(A => A.id); ids.forEach(id => { if (!S.installed.includes(id)) S.installed.push(id); }); S.order = ids.concat((Array.isArray(S.order) ? S.order : []).filter(x => !ids.includes(x))); }
    if (!S.dock12) { const w = l12app('libreoffice-writer'); if (w) { S.dock12 = true; S.dock = ['files', 'web', 'vscodium', w.id, 'store'].filter(id => APPS[id]); } }
    save(); if ($('#home')) buildHome(); };
  afterApps();
  qd('/apps', null, { ms: 15000 }).then(r => { if (!Array.isArray(r)) return; try { localStorage.setItem('qos.l12apps', JSON.stringify(r)); } catch (e) {} l12register(r); afterApps(); }).catch(() => {});
  APPS.library.open = ctx => ctx.push(l12library(ctx));
  storeHome0 = storeHome; storeHome = (ctx) => l12store(ctx);
  APPS.store.reopen = (ctx, arg) => { if (arg && arg.app) ctx.push(storeDetail(ctx, arg.app)); if (arg && arg.tab) ctx.push(l12store(ctx, arg.tab)); };
  APPS.store.desc = 'Get apps: preinstalled, Flathub and QOS';
  // quiet update check a minute after boot; shows a badge + one notification
  setTimeout(() => l12check().then(u => { if (u && u.debian + u.flatpak > 0 && !S.l12updNote) { S.l12updNote = Date.now(); save(); notify({ app: 'settings', title: (u.debian + u.flatpak) + ' updates available', body: 'Settings → Software Update' }); setTimeout(() => { S.l12updNote = 0; save(); }, 864e5); } }).catch(() => {}), 60000);
}; }
