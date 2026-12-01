// QOS 7.1 · real apps, in-OS web, photo wallpapers · © 2026 Zaid
// Nothing leaves QOS: links open in QOS's own browser, web apps run in QOS windows,
// Android apps (in the QOS Android app) download from F-Droid and install through Android's own installer.

// ---------- photo wallpapers (Jordan, Wikimedia Commons) ----------
WALLS.length = 0; WP_CREDITS.forEach((_, i) => WALLS.push(`var(--wp${i}) center/cover`));
WALLS.push('radial-gradient(100% 60% at 30% 0%,#2b2b31 0,transparent 60%),radial-gradient(100% 80% at 100% 100%,#1b2233 0,transparent 60%),#050506', 'linear-gradient(180deg,#e9e6e1,#cfcac2)');
if (!S.look8) { S.look8 = true; S.wall = 1; if (S.accent === '#ff5b1f') S.accent = '#0a84ff'; save(); }
if (S.wall >= WALLS.length) S.wall = 0;

// ---------- everything opens inside QOS ----------
openOutside = function (u) { u = String(u || '');
  if (/^(tel|sms|smsto|mailto|geo|intent|market):/i.test(u)) { if (NAT && NAT.openExternal) return NAT.openExternal(u); if (/^tel:/i.test(u)) return toast('Calls need QOS on a phone (the Android app)'); if (/^mailto:/i.test(u)) { copy(u.slice(7).split('?')[0]); return toast('Email address copied'); } return toast('That needs the Android app'); }
  if (/^https?:/i.test(u)) return launch('web', { live: u }); };
const _webReopen = APPS.web.reopen; APPS.web.reopen = function (ctx, arg) { if (arg && arg.live) return openLink(ctx, arg.live); if (typeof arg === 'string' && isURL(arg)) return openLink(ctx, toURL(arg)); return _webReopen.call(this, ctx, arg); };
APPS.web.open = function (ctx, arg) { ctx.push(browserHome(ctx)); this.reopen(ctx, arg); };
openLink = function (ctx, u) { const yt = (u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1]; if (yt) return launch('youtube', { play: yt });
  u = u.replace(/^https?:\/\/([a-z-]+)\.wikipedia\.org\//, 'https://$1.m.wikipedia.org/'); ctx.push(liveView(u, ctx)); };
MARKS.splice(0, MARKS.length, ['Wikipedia', 'https://en.m.wikipedia.org'], ['BBC', 'https://www.bbc.com/news'], ['Al Jazeera', 'https://www.aljazeera.net'], ['Roya', 'https://royanews.tv'], ['Hala Akhbar', 'https://www.hala.jo'], ['GitHub', 'https://github.com'], ['Reddit', 'https://old.reddit.com'], ['Hacker News', 'https://news.ycombinator.com']);

// ---------- real browser view ----------
const EMBED = /(^|\.)(excalidraw\.com|photopea\.com|tldraw\.com|squoosh\.app|geogebra\.org|desmos\.com|wikipedia\.org|slither\.io|fast\.com|jspaint\.app|98\.js\.org|tetris\.com|coolmathgames\.com|diep\.io|skribbl\.io|wordleunlimited\.org|p5js\.org|onlinegdb\.com|ventusky\.com|lofi\.cafe|onemotion\.com|calculator\.net|archive\.org|youtube-nocookie\.com|mathsisfun\.com)$/;
const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads';
function proxyDoc(html, u, bare) { const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,base,meta[http-equiv],link[rel=preload][as=script],link[rel=modulepreload],link[rel=manifest]').forEach(e => e.remove());
  d.querySelectorAll('noscript').forEach(n => n.replaceWith(...n.childNodes));
  d.querySelectorAll('link[rel=preload][as=style]').forEach(l => l.setAttribute('rel', 'stylesheet')); d.querySelectorAll('link[integrity],link[crossorigin],img[crossorigin]').forEach(l => { l.removeAttribute('integrity'); l.removeAttribute('crossorigin'); });
  d.querySelectorAll('link[media=print][rel=stylesheet]').forEach(l => l.setAttribute('media', 'all'));
  d.querySelectorAll('*').forEach(e => { for (const at of [...e.attributes]) if (/^on/i.test(at.name)) e.removeAttribute(at.name); });
  d.querySelectorAll('img').forEach(i => { const s = i.getAttribute('data-src') || i.getAttribute('data-lazy-src') || i.getAttribute('data-original') || i.getAttribute('data-srcset'); if (s && (!i.getAttribute('src') || /^data:/.test(i.getAttribute('src')))) i.setAttribute('src', s.split(/\s+/)[0]); const ss = i.getAttribute('data-srcset'); if (ss) i.setAttribute('srcset', ss); i.removeAttribute('loading'); });
  d.querySelectorAll('[style*="opacity:0"],[style*="opacity: 0"]').forEach(e => e.style.opacity = 1);
  const head = d.head || d.documentElement.insertBefore(d.createElement('head'), d.body); const b = d.createElement('base'); b.href = u; head.prepend(b);
  const m = d.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width,initial-scale=1'; if (!d.querySelector('meta[name=viewport]')) head.append(m);
  const st = d.createElement('style'); st.textContent = '#onetrust-consent-sdk,.fc-consent-root,#CybotCookiebotDialog,.qc-cmp2-container,#didomi-host,[id^=sp_message_container],#usercentrics-root,.cc-window,#cookie-law-info-bar{display:none!important}' + (bare ? 'body{font:16px/1.5 -apple-system,system-ui,sans-serif;margin:0;padding:14px;color:#111;background:#fff}img,video,svg{max-width:100%;height:auto}svg{max-height:40px}ul,ol{list-style:none;padding:0;margin:0}li{margin:0}a{color:#0a64d6;text-decoration:none}nav ul,header ul{display:flex;flex-wrap:wrap;gap:6px 14px}h1,h2,h3{line-height:1.2;margin:.8em 0 .3em}button,input{font:inherit}[aria-hidden=true],.visually-hidden,.sr-only{display:none}' : ''); head.append(st);
  const sc = d.createElement('script'); sc.textContent = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var r=a.getAttribute('href')||'';if(r.charAt(0)==='#'||/^javascript:/i.test(r))return;e.preventDefault();parent.postMessage({qosnav:a.href},'*')},true);document.addEventListener('submit',function(e){var f=e.target;e.preventDefault();var u=new URL(f.getAttribute('action')||document.baseURI,document.baseURI);if((f.method||'get').toLowerCase()==='get'){new FormData(f).forEach(function(v,k){u.searchParams.set(k,v)});parent.postMessage({qosnav:u.href},'*')}else parent.postMessage({qosnav:u.href},'*')},true);`;
  (d.body || d.documentElement).append(sc); return '<!DOCTYPE html>' + d.documentElement.outerHTML; }
async function proxyFetch(u, engine = 'direct') { const r = await NET.f('https://r.jina.ai/' + u, { ms: engine === 'direct' ? 15000 : 25000, headers: { 'X-Return-Format': 'html', 'X-Engine': engine } }); return r.text(); }
const _liveView = liveView;
liveView = function (u, ctx) { if (NAT && NAT.webOpen) return _liveView(u);
  const hist = [u]; let idx = 0;
  const v = { title: host(u), large: false, actions: [{ icon: 'book', label: 'Reader', fn: () => (ctx || makeCtx(v.win)).push(readerView(ctx || makeCtx(v.win), hist[idx])) }, { icon: 'more', fn: async () => { const cur = hist[idx]; const r = await sheet(host(cur), [{ t: 'Reload', icon: 'refresh' }, { t: 'Go to address…', icon: 'globe' }, { t: 'Copy link', icon: 'link' }, { t: 'Share', icon: 'share' }, { t: 'Save to Notes', icon: 'note' }]);
      if (r === 0) load(cur, true); if (r === 1) { const a = await dialog('Go to', '', { input: cur, ok: 'Go', cancel: 'Cancel' }); if (a) go(isURL(a) ? toURL(a) : 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(a)); } if (r === 2) copy(cur); if (r === 3) shareLink(cur); if (r === 4) { const n = Store.get('notes', []); n.unshift({ id: Date.now(), t: 'Link: ' + host(cur), b: cur, at: Date.now() }); Store.set('notes', n); toast('Saved to Notes'); } } }],
    render(b, vv) { vv.vb.style.overflow = 'hidden'; vv.vb.style.paddingBottom = '0'; b.style.height = '100%'; b.style.position = 'relative'; v.b = b;
      const onMsg = e => { const f = $('iframe', b); if (f && e.source === f.contentWindow && e.data && e.data.qosnav) { HW.tap(); const n = e.data.qosnav; const yt = (n.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1]; if (yt) return launch('youtube', { play: yt }); go(n); } };
      addEventListener('message', onMsg); vv.onLeave = () => removeEventListener('message', onMsg); load(u); },
    onBack() { if (idx > 0) { idx--; load(hist[idx]); return true; } } };
  const go = n => { hist.splice(idx + 1); hist.push(n); idx = hist.length - 1; load(n); histAdd(n); };
  const load = async (x, fresh) => { const b = v.b; if (!b) return; v.setTitle && v.setTitle(host(x)); let ok = true;
    if (EMBED.test(host(x))) { b.innerHTML = `<iframe src="${esc(x)}" sandbox="${SANDBOX}" allow="fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; accelerometer" style="width:100%;height:100%;border:0;background:#fff"></iframe>`; return; }
    b.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:var(--bg)"><span class="spin"></span></div>`; v.progress && v.progress(30);
    try { if (fresh) NET.mem.clear(); let html = await proxyFetch(x); let txt = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (txt.length < 400) { v.progress && v.progress(60); try { html = await proxyFetch(x, 'browser'); } catch (e) {} }
      if (!v.b || hist[idx] !== x) return;
      if (!/<link[^>]+stylesheet/i.test(html) && !/<style[^>]*>[^<]{15000,}/i.test(html)) { try { const a = READ.readable(html, x); b.innerHTML = `<div style="height:100%;overflow:auto"><article class="art" dir="${a.dir || 'auto'}"><p class="src">${esc(a.site)}</p><h1>${esc(a.title)}</h1>${a.html}</article></div>`; $$('.art img', b).forEach(im => im.onerror = () => im.remove()); b.onclick = e => { const l = e.target.closest('[data-u]'); if (l) { e.preventDefault(); HW.tap(); go(l.dataset.u); } }; v.progress && v.progress(null); return; } catch (e) {} }
      const f = h(`<iframe sandbox="allow-scripts allow-popups" style="width:100%;height:100%;border:0;background:#fff"></iframe>`); f.srcdoc = proxyDoc(html, x, !/<link[^>]+stylesheet/i.test(html)); b.innerHTML = ''; b.append(f); }
    catch (e) { ok = false; b.innerHTML = ''; const d = h(`<div style="padding-top:30px">${empty('globe', 'Couldn’t load ' + host(x), NET.why(e), 'Try reader view')}</div>`); b.append(d); $('[data-empty]', d).onclick = () => (ctx || makeCtx(v.win)).push(readerView(ctx || makeCtx(v.win), x)); }
    v.progress && v.progress(null); };
  return v; };

// ---------- Wikipedia: official parse API (clean, no clutter) ----------
READ.wiki = async function (u) { const m = u.match(/^https?:\/\/([a-z-]+)(?:\.m)?\.wikipedia\.org\/wiki\/([^#?]+)/); if (!m) throw new Error('not wiki');
  const j = await NET.json(`https://${m[1]}.wikipedia.org/w/api.php?action=parse&page=${m[2]}&prop=text|displaytitle&format=json&formatversion=2&origin=*&redirects=1&disableeditsection=1&disabletoc=1&useskin=minerva`, { ttl: 900000, native: false });
  if (!j.parse) throw new Error('missing'); const doc = new DOMParser().parseFromString(j.parse.text, 'text/html');
  doc.querySelectorAll('style,link,sup.reference,.mw-ref,.navbox,.reflist,.mw-references-wrap,.hatnote,.metadata,.ambox,.mw-editsection,.noprint,.sistersitebox,.shortdescription,table.sidebar,.mw-empty-elt,.infobox,.thumbcaption .magnify').forEach(e => e.remove());
  const abs = x => /^\/wiki\//.test(x) ? `https://${m[1]}.m.wikipedia.org` + x : /^\/\//.test(x) ? 'https:' + x : /^\//.test(x) ? `https://${m[1]}.wikipedia.org` + x : x; let stop = false, imgs = 0; const out = [];
  doc.body.querySelectorAll('h2,h3,p,li,figure img,.thumb img').forEach(el => { if (stop) return; const t = el.nodeName;
    if (t === 'IMG') { if (imgs < 10 && +(el.getAttribute('width') || 0) > 100) { imgs++; const cap = (el.closest('figure') || {}).querySelector ? (el.closest('figure').querySelector('figcaption') || {}).textContent : ''; out.push(`<figure style="margin:14px 0"><img loading="lazy" src="${esc(abs(el.getAttribute('src')))}" alt="">${cap ? `<figcaption style="font-size:13px;color:var(--ink2);margin-top:4px">${esc(cap.trim().slice(0, 160))}</figcaption>` : ''}</figure>`); } return; }
    if (t === 'LI' && (el.closest('.reflist,ol.references,.navbox,.gallery,table') || el.querySelector('ul,ol'))) return; if (t === 'P' && el.closest('table,figure')) return; const txt = el.textContent.trim(); if (!txt) return;
    if (/H2|H3/.test(t) && /^(References|See also|Notes|External links|Further reading|Bibliography|Citations|Sources|Footnotes|المراجع|وصلات خارجية|انظر أيضًا|مراجع|هوامش)$/.test(txt)) { stop = true; return; }
    out.push(`<${t === 'LI' ? 'p' : t.toLowerCase()}>${t === 'LI' ? '• ' : ''}${READ.inline(el, abs)}</${t === 'LI' ? 'p' : t.toLowerCase()}>`); });
  return { title: j.parse.displaytitle ? new DOMParser().parseFromString(j.parse.displaytitle, 'text/html').body.textContent : decodeURIComponent(m[2]).replace(/_/g, ' '), site: m[1] + '.wikipedia.org', html: out.join(''), dir: /^(ar|fa|he|ur)$/.test(m[1]) ? 'rtl' : 'auto' }; };
READ.open = function (u) { return NET.cached('r' + u, 900000, async () => {
  if (/wikipedia\.org\/wiki\//.test(u)) { try { return await READ.wiki(u); } catch (e) { await sleep(1200); return READ.wiki(u); } }
  const good = a => { if (!a || !a.html || a.html.replace(/<[^>]+>/g, '').length < 200) throw new Error('unreadable'); return a; };
  const tries = [];
  if (NET.canNative()) tries.push(NET.page(u, { ms: 12000 }).then(x => good(READ.readable(x, u))));
  else tries.push(proxyFetch(u).then(x => good(READ.readable(x, u))));
  tries.push(sleep(NET.canNative() ? 2500 : 1200).then(() => NET.md(u, { headers: { 'X-Remove-Selector': 'nav, footer, aside, header, [role=navigation], [role=banner], #siteNotice, .cookie-banner, .mw-jump-link, #p-lang' } })).then(md => { const title = (md.match(/^Title:\s*(.*)$/m) || [])[1] || host(u), body = md.split('Markdown Content:')[1] || md;
    if (/^(just a moment|attention required|access denied|please wait|verifying|403|404)/i.test(title.trim())) throw new Error('blocked'); return good({ title, site: host(u), html: READ.mdToHTML(body.replace(/^\s*\[(Jump to content|Skip to [^\]]*)\]\([^)]*\)\s*$/gim, '')) }); }));
  return NET.any(tries); }); };

// ---------- web apps: real apps from the web, running in QOS windows ----------
const WEBAPPS = [
  ['photopea', 'Photopea', 'https://www.photopea.com', 'Photoshop-style photo editor', 'Create'],
  ['excalidraw', 'Excalidraw', 'https://excalidraw.com', 'Whiteboard and sketching', 'Create'],
  ['tldraw', 'tldraw', 'https://www.tldraw.com', 'Infinite canvas for drawing', 'Create'],
  ['jspaint', 'JS Paint', 'https://jspaint.app', 'Classic Paint, in your pocket', 'Create'],
  ['squoosh', 'Squoosh', 'https://squoosh.app', 'Shrink and convert images', 'Tools'],
  ['p5', 'p5.js Editor', 'https://editor.p5js.org', 'Code art and animations', 'Create'],
  ['gdb', 'OnlineGDB', 'https://www.onlinegdb.com', 'Write and run C, C++, Python, Java', 'Tools'],
  ['geogebra', 'GeoGebra', 'https://www.geogebra.org/calculator', 'Graphing calculator for school', 'Learn'],
  ['desmos', 'Desmos', 'https://www.desmos.com/calculator', 'Graph any equation', 'Learn'],
  ['calcnet', 'Calculator.net', 'https://www.calculator.net', 'Scientific, finance and health calculators', 'Tools'],
  ['wikipedia', 'Wikipedia', 'https://en.m.wikipedia.org', 'The free encyclopedia', 'Learn'],
  ['archive', 'Internet Archive', 'https://archive.org', 'Books, films, music and the Wayback Machine', 'Learn'],
  ['fast', 'Speed Test', 'https://fast.com', 'How fast is your internet?', 'Tools'],
  ['ventusky', 'Ventusky', 'https://www.ventusky.com', 'Live weather map of the world', 'Tools'],
  ['lofi', 'lofi.cafe', 'https://lofi.cafe', 'Lofi music to study to', 'Music'],
  ['drums', 'Drum Machine', 'https://www.onemotion.com/drum-machine', 'Make beats', 'Music'],
  ['win98', 'Windows 98', 'https://98.js.org', 'A whole retro desktop, in a window', 'Games'],
  ['tetris', 'Tetris', 'https://www.tetris.com/play-tetris', 'The official Tetris', 'Games'],
  ['slither', 'slither.io', 'https://slither.io', 'Grow the longest snake online', 'Games'],
  ['diep', 'diep.io', 'https://diep.io', 'Tank battles online', 'Games'],
  ['skribbl', 'skribbl.io', 'https://skribbl.io', 'Draw and guess with friends', 'Games'],
  ['wordle', 'Wordle Unlimited', 'https://wordleunlimited.org', 'Guess the word, again and again', 'Games'],
  ['coolmath', 'Coolmath Games', 'https://www.coolmathgames.com', 'Hundreds of puzzle and logic games', 'Games'],
  ['m2048', '2048 Classic', 'https://www.mathsisfun.com/games/2048.html', 'Slide and merge tiles', 'Games']];
const logo = u => `https://www.google.com/s2/favicons?domain=${host(u)}&sz=128`;
WEBAPPS.forEach(([id, name, url, desc, cat]) => { const aid = 'w_' + id; G['wa_' + id] = `<image href="${logo(url)}" x="-1" y="-1" width="26" height="26"/>`;
  app({ id: aid, name, icon: 'wa_' + id, color: ['#ffffff', '#f2f2f4'], group: cat === 'Games' ? 'Games' : 'Apps', net: true, web: url, desc, size: 'Web app', more: `Runs ${host(url)} inside QOS. Its own terms and privacy policy apply.`,
    open(ctx) { ctx.push({ title: name, large: false, actions: [{ icon: 'refresh', fn: () => { const f = $('iframe', ctx.top().body); if (f) f.src = f.src; } }], render(b, v) { v.vb.style.overflow = 'hidden'; v.vb.style.paddingBottom = '0'; b.style.height = '100%';
      b.innerHTML = `<iframe data-wa src="${esc(url)}" sandbox="${SANDBOX}" allow="fullscreen; autoplay; clipboard-read; clipboard-write; encrypted-media; gamepad; accelerometer; microphone; camera" style="width:100%;height:100%;border:0;background:#fff"></iframe>`; } }); } }); });

// ---------- Android apps (QOS Android app): F-Droid + Android's own installer ----------
const DROID = [
  ['com.aurora.store', 'Aurora Store', 'Every Google Play app, without a Google account'],
  ['org.schabi.newpipe', 'NewPipe', 'YouTube without ads, with downloads and background play'],
  ['org.telegram.messenger', 'Telegram FOSS', 'Telegram messenger'],
  ['org.mozilla.fennec_fdroid', 'Fennec', 'Firefox web browser'],
  ['org.videolan.vlc', 'VLC', 'Plays every video and music file'],
  ['app.organicmaps', 'Organic Maps', 'Offline maps and navigation'],
  ['org.wikipedia', 'Wikipedia', 'Official Wikipedia app'],
  ['im.vector.app', 'Element', 'Secure chat on Matrix'],
  ['de.danoeh.antennapod', 'AntennaPod', 'Podcasts'],
  ['com.github.libretube', 'LibreTube', 'Another YouTube app, light and fast'],
  ['org.fossify.gallery', 'Fossify Gallery', 'Photos and videos'],
  ['org.fossify.calendar', 'Fossify Calendar', 'Simple calendar'],
  ['org.breezyweather', 'Breezy Weather', 'Beautiful weather forecasts'],
  ['com.kunzisoft.keepass.libre', 'KeePassDX', 'Password manager'],
  ['com.termux', 'Termux', 'Linux terminal on your phone'],
  ['com.shatteredpixel.shatteredpixeldungeon', 'Shattered Pixel Dungeon', 'Award-winning dungeon game'],
  ['io.anuke.mindustry', 'Mindustry', 'Factory and tower defense game'],
  ['com.uberspot.a2048', '2048', 'The puzzle game']];
const DICON = {}; const droidIcon = p => DICON[p] || `https://f-droid.org/repo/${p}/en-US/icon.png`;
const DL = {}; window.QOS_dl = (id, pct, st, msg) => { DL[id] = { pct, st, msg }; if (st === 'fail') toast(msg ? 'Install failed: ' + msg.slice(0, 80) : 'Install failed'); if (st === 'done') { notify({ app: 'store', title: 'App installed', body: 'Open it from the Store or your Phone apps.' }); } document.dispatchEvent(new CustomEvent('qos-dl', { detail: id })); };
window.QOS_appsChanged = () => document.dispatchEvent(new CustomEvent('qos-dl', { detail: '*' }));
async function droidInstall(pkg) { if (!NAT || !NAT.installApk) return alertBox('Android apps', 'Installing Android apps works in the QOS Android app.');
  if (!netOK() && !(await askNet())) return; DL[pkg] = { pct: 0, st: 'down' }; document.dispatchEvent(new CustomEvent('qos-dl', { detail: pkg }));
  try { const info = await NET.json('https://f-droid.org/api/v1/packages/' + pkg, { ttl: 600000 }); const vc = info.suggestedVersionCode || (info.packages[0] || {}).versionCode; if (!vc) throw new Error('No version');
    NAT.installApk(pkg, `https://f-droid.org/repo/${pkg}_${vc}.apk`); } catch (e) { QOS_dl(pkg, 0, 'fail', NET.why(e)); } }
const droidHas = p => !!(NAT && NAT.has && NAT.has(p));
function droidBtn(p) { const d = DL[p]; if (droidHas(p) && !(d && /down|install|confirm/.test(d.st))) return `<button class="btn sm" data-dopen="${p}" style="min-width:74px">Open</button>`;
  if (d && d.st === 'down') return `<button class="btn sm ing getb" disabled style="min-width:74px;--p:${Math.max(0, d.pct)}%">${d.pct >= 0 ? d.pct + '%' : '…'}</button>`;
  if (d && (d.st === 'install' || d.st === 'confirm')) return `<button class="btn sm" disabled style="min-width:74px">Installing</button>`;
  return `<button class="btn sm pri" data-dget="${p}" style="min-width:74px">Get</button>`; }
const droidRow = ([p, n, d]) => `<div class="row ind tap" data-ddet="${p}"><span class="ic sm" style="background:#fff"><img src="${droidIcon(p)}" alt="" style="width:100%;height:100%;border-radius:inherit;position:relative;z-index:1" onerror="this.replaceWith(document.createTextNode('${esc(n[0])}'))"></span><span class="tx"><b>${esc(n)}</b><small>${esc(d)}</small></span><span data-dbtn="${p}">${droidBtn(p)}</span></div>`;
function phoneApps() { try { return NAT && NAT.apps ? JSON.parse(NAT.apps()) : []; } catch (e) { return []; } }
const PICON = {}; const picon = p => PICON[p] || (PICON[p] = (NAT && NAT.icon && NAT.icon(p)) || '');
function droidDetail(ctx, pkg, name, desc) { return { title: name, large: false, render(b, v) { const draw = async () => {
  b.innerHTML = `<div style="display:flex;gap:16px;padding:6px 18px 16px;align-items:center"><span class="ic lg" style="background:#fff"><img src="${droidIcon(pkg)}" alt="" style="width:100%;height:100%;border-radius:inherit;position:relative;z-index:1"></span><span style="display:flex;flex-direction:column;gap:4px;flex:1"><b style="font-size:24px;line-height:1.1">${esc(name)}</b><small style="color:var(--ink2)">Android app · F-Droid</small><span style="display:flex;gap:8px;margin-top:6px" data-dbtn="${pkg}">${droidBtn(pkg)}</span></span></div>
    <div class="kv"><div><small>PRICE</small><b>Free</b></div><div><small>VERSION</small><b data-ver>…</b></div><div><small>SOURCE</small><b>F-Droid</b></div></div><p style="padding:16px 20px 0;margin:0;font-size:16px;line-height:1.5">${esc(desc || '')}</p>
    ${droidHas(pkg) ? `<div style="padding:16px"><div class="group"><button class="row" data-dinfo><span class="tx"><b>App info</b></span></button><button class="row" data-drm><span class="tx"><b style="color:var(--bad)">Uninstall</b></span></button></div></div>` : ''}
    <div class="note">Free and open-source, from F-Droid. Android asks you to confirm the install.</div>`;
  const ri = $('[data-dinfo]', b); if (ri) ri.onclick = () => NAT.info(pkg); const rm = $('[data-drm]', b); if (rm) rm.onclick = () => NAT.uninstall(pkg);
  NET.json('https://f-droid.org/api/v1/packages/' + pkg, { ttl: 600000 }).then(i => { const x = (i.packages || []).find(p => p.versionCode === i.suggestedVersionCode) || i.packages[0]; const e = $('[data-ver]', b); if (e && x) e.textContent = x.versionName; }).catch(() => { const e = $('[data-ver]', b); if (e) e.textContent = '—'; }); };
  draw(); const on = e => { if (e.detail === pkg || e.detail === '*') { const s = $(`[data-dbtn="${pkg}"]`, b); if (s) s.innerHTML = droidBtn(pkg); if (e.detail === '*') draw(); } }; document.addEventListener('qos-dl', on); v.onLeave = () => document.removeEventListener('qos-dl', on); v.onShow = draw; } }; }

// ---------- Store (rebuilt): QOS apps, web apps, Android apps ----------
const _storeDetail = storeDetail;
storeHome = function (ctx) { return { title: 'Store', render(b, v) { let tab = 'today';
  const optional = () => ORDER.filter(id => !APPS[id].hidden && !APPS[id].core);
  const row = id => `<div class="row ind tap" data-det="${id}">${iconHTML(id, 'sm')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${esc(APPS[id].desc)}</small></span>${getBtn(id)}</div>`;
  const strip = (t, ids, sub) => `<div class="sh"><b>${t}</b>${sub ? `<small style="color:var(--ink2)">${sub}</small>` : ''}</div><div class="hscroll">${ids.filter(id => APPS[id]).map(id => `<button class="ai" data-det="${id}" style="width:76px;flex:none">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('')}</div>`;
  const draw = async () => { const q = $('.sbar input', b).value.toLowerCase().trim(); const box = $('.sbx', b);
    if (q) { const hits = optional().filter(id => (APPS[id].name + ' ' + APPS[id].desc + ' ' + APPS[id].group).toLowerCase().includes(q));
      box.innerHTML = `${hits.length ? `<div class="lab">Apps</div><div class="group">${hits.map(row).join('')}</div>` : ''}${NAT && NAT.installApk ? '<div class="lab">Android apps</div><div class="group fd"><div class="row"><span class="spin"></span><span class="tx"><small>Searching F-Droid…</small></span></div></div>' : ''}${!hits.length && !(NAT && NAT.installApk) ? empty('search', 'No apps found', '') : ''}`;
      if (NAT && NAT.installApk) { const my = q; try { const r = await NET.json('https://search.f-droid.org/api/search_apps?q=' + encodeURIComponent(q), { ttl: 300000 }); if (my !== $('.sbar input', b).value.toLowerCase().trim()) return;
        const list = (r.apps || []).slice(0, 15).map(a => { const p = (a.url.match(/packages\/([^/?#]+)/) || [])[1]; if (p && a.icon) DICON[p] = a.icon; return [p, a.name, a.summary]; }).filter(x => x[0]); const g = $('.fd', box); if (g) g.innerHTML = list.length ? list.map(droidRow).join('') : '<div class="row"><span class="tx"><small>Nothing on F-Droid</small></span></div>'; } catch (e) { const g = $('.fd', box); if (g) g.innerHTML = `<div class="row"><span class="tx"><small>${esc(NET.why(e))}</small></span></div>`; } }
      return; }
    if (tab === 'today') { const day = Math.floor(Date.now() / 864e5), f = ['w_photopea', 'youtube', 'w_excalidraw', 'blocks', 'w_tetris', 'today', 'w_geogebra', 'sudoku'], hero = f[day % f.length], a = APPS[hero];
      box.innerHTML = `<div class="hero-card" role="button" tabindex="0" data-det="${hero}" style="display:block;cursor:pointer"><div style="height:170px;background:${a.web ? '#fff' : `linear-gradient(135deg,${a.color[0]},${a.color[1]})`};display:grid;place-items:center;color:#fff">${a.web ? `<img src="${logo(a.web)}" alt="" style="width:96px;height:96px;border-radius:22px">` : svg(a.icon, 'style="width:84px;height:84px;opacity:.95"')}</div><div style="padding:14px 16px;display:flex;align-items:center;gap:12px"><span class="tx" style="flex:1"><small style="color:var(--ink2);font-weight:700;font-size:12px">APP OF THE DAY</small><b style="display:block;font-size:22px">${esc(a.name)}</b><small style="color:var(--ink2)">${esc(a.desc)}</small></span>${getBtn(hero)}</div></div>
        ${NAT && NAT.installApk ? `<div class="sh"><b>Android apps</b><button data-t2="android" style="color:var(--accent);font-weight:600">See all</button></div><div class="group">${DROID.slice(0, 4).map(droidRow).join('')}</div>` : ''}
        ${strip('Create', ['w_photopea', 'w_excalidraw', 'w_tldraw', 'w_jspaint', 'w_p5', 'paint'])}${strip('Play online', ['w_slither', 'w_diep', 'w_skribbl', 'w_tetris', 'w_wordle', 'w_coolmath', 'w_win98'])}${strip('QOS games', ['blocks', 'word', 'sudoku', 'flappy', 'invaders', 'runner', 'chess'])}${strip('Study', ['w_geogebra', 'w_desmos', 'w_wikipedia', 'w_archive', 'dict', 'translate'])}${strip('Live every day', ['today', 'youtube', 'news', 'sports', 'radio', 'markets', 'weather'])}${strip('Tools', ['w_squoosh', 'w_gdb', 'w_fast', 'w_ventusky', 'w_calcnet', 'convert'])}${strip('Faith', ['prayer', 'quran'])}`; }
    else if (tab === 'android') { if (!(NAT && NAT.installApk)) { box.innerHTML = `<div class="netoff">${svg('phone', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Android apps install on phones</b><p>On a phone with the QOS Android app, this tab installs real Android apps: Aurora Store (every Google Play app), NewPipe, Telegram, VLC, Firefox and thousands more from F-Droid. Browsers can’t install Android apps, so here you get the web apps instead.</p></div><div class="group" style="opacity:.6;pointer-events:none">${DROID.slice(0, 6).map(droidRow).join('')}</div>`; return; }
      const mine = phoneApps(); box.innerHTML = `<div class="lab">Top free apps</div><div class="group">${DROID.map(droidRow).join('')}</div><div class="note">Search above to find any of 5,000+ F-Droid apps. For Google Play apps, get Aurora Store.</div>
        <div class="lab">On this phone · ${mine.length}</div><div class="group phl">${mine.map(x => `<div class="row tap" data-plaunch="${esc(x.p)}"><span class="ic sm" style="background:none;box-shadow:none"><img data-pic="${esc(x.p)}" alt="" style="width:100%;height:100%"></span><span class="tx"><b>${esc(x.n)}</b><small>${esc(x.p)}</small></span><button class="btn sm" data-pmore="${esc(x.p)}" aria-label="More">${svg('more')}</button></div>`).join('')}</div>`;
      const imgs = $$('[data-pic]', box); let k = 0; const step = () => { for (let n = 0; n < 8 && k < imgs.length; n++, k++) { const im = imgs[k]; if (im.isConnected) im.src = picon(im.dataset.pic); } if (k < imgs.length && box.isConnected) setTimeout(step, 30); }; step(); }
    else { const list = optional().filter(id => tab === 'games' ? APPS[id].group === 'Games' : tab === 'apps' ? APPS[id].group !== 'Games' : installed(id)); box.innerHTML = list.length ? `<div class="group">${list.map(row).join('')}</div>` : empty('bag', 'Nothing installed yet', ''); if (tab === 'mine') box.insertAdjacentHTML('beforeend', `<div class="note">Built-in apps can’t be removed. Everything else can.</div>`); } };
  b.innerHTML = `${field('Search apps and games')}<div class="seg">${[['today', 'Today'], ['games', 'Games'], ['apps', 'Apps'], ['android', 'Android'], ['mine', 'Mine']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="sbx"></div>`;
  let tm; bindField(b, { onInput: () => { clearTimeout(tm); tm = setTimeout(draw, 250); } }); const setTab = t => { tab = t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y.dataset.t === t)); draw(); }; $$('[data-t]', b).forEach(x => x.onclick = () => setTab(x.dataset.t));
  b.addEventListener('click', e => { const g = e.target.closest('[data-get]'), d = e.target.closest('[data-det]'), dg = e.target.closest('[data-dget]'), dop = e.target.closest('[data-dopen]'), dd = e.target.closest('[data-ddet]'), pl = e.target.closest('[data-plaunch]'), pm = e.target.closest('[data-pmore]'), t2 = e.target.closest('[data-t2]');
    if (t2) return setTab(t2.dataset.t2);
    if (g) { e.stopPropagation(); HW.tap(); install(g.dataset.get, g); return; } if (dg) { e.stopPropagation(); HW.tap(); droidInstall(dg.dataset.dget); return; } if (dop) { e.stopPropagation(); NAT.launch(dop.dataset.dopen); return; }
    if (pm) { e.stopPropagation(); const p = pm.dataset.pmore, x = phoneApps().find(a => a.p === p) || { n: p }; sheet(x.n, [{ t: 'Open', icon: 'chev' }, { t: 'Add to QOS home screen', icon: 'plus' }, { t: 'App info', icon: 'info' }, { t: 'Uninstall', icon: 'trash', danger: true }]).then(r => { if (r === 0) NAT.launch(p); if (r === 1) addPhoneApp(p, x.n); if (r === 2) NAT.info(p); if (r === 3) NAT.uninstall(p); }); return; }
    if (pl) { HW.tap(); NAT.launch(pl.dataset.plaunch); return; }
    if (dd) { HW.tap(); const p = dd.dataset.ddet, x = DROID.find(y => y[0] === p), n = x ? x[1] : $('b', dd).textContent, ds = x ? x[2] : ($('small', dd) || {}).textContent; ctx.push(droidDetail(ctx, p, n, ds)); return; }
    if (d) { HW.tap(); ctx.push(storeDetail(ctx, d.dataset.det)); } });
  const on = e => { $$(`[data-dbtn]`, b).forEach(s => { if (e.detail === '*' || s.dataset.dbtn === e.detail) s.innerHTML = droidBtn(s.dataset.dbtn); }); if (e.detail === '*' && tab === 'android') draw(); };
  document.addEventListener('qos-dl', on); draw(); v.onShow = draw; } }; };

// phone apps on the QOS home screen
S.phoneApps = S.phoneApps || [];
function regPhone(p, n) { const id = 'p_' + p.replace(/\W/g, '_'); if (APPS[id]) return id; G['pa_' + id] = `<image href="${picon(p)}" x="-6" y="-6" width="36" height="36"/>`;
  app({ id, name: n, icon: 'pa_' + id, color: ['#ffffff00', '#ffffff00'], group: 'Apps', desc: 'Android app on this phone', pkg: p, open(ctx) { NAT.launch(p); setTimeout(() => closeApp(id), 50); } }); return id; }
function addPhoneApp(p, n) { if (!S.phoneApps.find(x => x[0] === p)) S.phoneApps.push([p, n]); const id = regPhone(p, n); if (!S.installed.includes(id)) S.installed.push(id); save(); buildHome(); toast(n + ' added to home screen'); }
if (NAT && NAT.apps) S.phoneApps.forEach(([p, n]) => { if (droidHas(p)) regPhone(p, n); });
const _launch8 = launch; launch = function (id, arg, fromEl) { const a = APPS[id]; if (a && a.pkg) { HW.tap(); NAT.launch(a.pkg); return; } return _launch8(id, arg, fromEl); };
// keep memory sane: at most 3 web apps stay loaded in the background
const _launch9 = launch; launch = function (id, arg, fromEl) { if (/^w_/.test(id) || id === 'web') { const bg = RECENT.filter(x => (/^w_/.test(x) || x === 'web') && x !== id && WM.wins[x]); bg.slice(2).forEach(x => closeApp(x)); } return _launch9(id, arg, fromEl); };
// web search never comes back empty: if the search engine is busy, fall back to Wikipedia's own search
const _sweb = SEARCH.web; SEARCH.web = async function (q) { try { return await _sweb(q); } catch (e) { const lang = isAR(q) ? 'ar' : 'en';
  const d = await NET.json(`https://${lang}.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=12`, { ms: 8000, ttl: 600000, native: false });
  const out = (d.pages || []).map(p => ({ t: p.title + ' – Wikipedia', u: `https://${lang}.m.wikipedia.org/wiki/${encodeURIComponent(p.key)}`, s: (p.excerpt || p.description || '').replace(/<[^>]+>/g, ''), h: lang + '.wikipedia.org' }));
  if (!out.length) throw e; return out; } };
