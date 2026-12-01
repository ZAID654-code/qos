// QOS · YouTube Shorts · © 2026 Zaid
// Vertical, full-screen Shorts feed. Source: YouTube's own results pages (shortsLockupViewModel / reelItemRenderer),
// fetched natively in the Android app and through the page reader on the web. Plays in YouTube's own player.
const SHORTS = (() => {
  const TOPICS = ['#shorts', 'الأردن #shorts', 'football #shorts', 'funny #shorts', 'tech #shorts', 'amman #shorts', 'cats #shorts', 'food #shorts', 'science #shorts', 'travel #shorts', 'gaming #shorts', 'music #shorts'];
  let qi = 0, busy = null; const list = [], seen = new Set();
  const data = html => { let i = html.indexOf('ytInitialData'); if (i < 0) throw new Error('no data'); let p = html.indexOf('=', i) + 1; while (html[p] === ' ') p++;
    if (html[p] === "'" || html[p] === '"') { const q = html[p]; let j = p + 1; for (; j < html.length; j++) { if (html[j] === '\\') { j++; continue; } if (html[j] === q) break; } html = YT.unq(html.slice(p + 1, j)); i = 0; }
    i = html.indexOf('{', i); let depth = 0, j = i, inStr = false, e = false;
    for (; j < html.length; j++) { const c = html[j]; if (inStr) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') inStr = false; continue; } if (c === '"') inStr = true; else if (c === '{') depth++; else if (c === '}') { if (--depth === 0) break; } }
    return JSON.parse(html.slice(i, j + 1)); };
  const txt = x => x ? (typeof x === 'string' ? x : x.content || x.simpleText || (x.runs || []).map(r => r.text).join('')) : '';
  const findId = o => { let id = ''; const w = x => { if (id || !x || typeof x !== 'object') return; if (x.reelWatchEndpoint && x.reelWatchEndpoint.videoId) { id = x.reelWatchEndpoint.videoId; return; } for (const k in x) if (typeof x[k] === 'object') w(x[k]); }; w(o); return id; };
  const secs = d => { const p = String(d || '').split(':').map(Number); return p.some(isNaN) || !d ? 1e9 : p.reduce((a, b) => a * 60 + b, 0); };
  function pick(html) { const out = []; const add = s => { if (s.id && /^[\w-]{11}$/.test(s.id) && !seen.has(s.id)) { seen.add(s.id); out.push(s); } };
    const walk = o => { if (!o || typeof o !== 'object') return;
      if (o.shortsLockupViewModel) { const vm = o.shortsLockupViewModel, acc = vm.accessibilityText || '', m = acc.match(/^(.*), ([^,]*views?), (.*?), ([^,]*?) - play Short$/i), om = vm.overlayMetadata || {};
        add({ id: findId(vm) || (vm.entityId || '').replace(/^shorts-shelf-item-/, ''), t: txt(om.primaryText) || (m ? m[1] : acc.replace(/ - play Short$/i, '')), views: txt(om.secondaryText) || (m ? m[2] : ''), ch: m ? m[3] : '', at: m ? m[4] : '' }); return; }
      if (o.reelItemRenderer) { const r = o.reelItemRenderer; add({ id: r.videoId, t: txt(r.headline), views: txt(r.viewCountText), ch: '', at: '' }); return; }
      if (o.videoRenderer && secs(txt(o.videoRenderer.lengthText)) <= 60) { add(Object.assign(YT.fromRenderer(o.videoRenderer), { hq: 1 })); return; }
      for (const k in o) if (typeof o[k] === 'object') walk(o[k]); };
    walk(data(html)); return out; }
  async function fromPage(q) { const html = await NET.page('https://www.youtube.com/results?search_query=' + encodeURIComponent(q) + '&sp=EgIYAQ%253D%253D&hl=en', { ttl: 900000, cut: ['ytInitialData', '<\/script>'], ms: 15000 }); const r = pick(html); if (!r.length) throw new Error('no shorts'); return r; }
  async function fromSearch(q) { const l = await YT.search(q.replace('#shorts', 'shorts')); const r = l.filter(v => secs(v.dur) <= 60 && !seen.has(v.id)).map(v => Object.assign({}, v, { hq: 1 })); r.forEach(v => seen.add(v.id)); if (!r.length) throw new Error('no shorts'); return r; }
  function more() { if (busy) return busy; busy = (async () => { let got = [], err;
    for (let tries = 0; tries < 3 && !got.length; tries++) { const q = TOPICS[qi++ % TOPICS.length]; try { got = await NET.any([fromPage(q), sleep(2500).then(() => fromSearch(q))]); } catch (e) { err = e; } }
    if (!got.length && !list.length) throw err || new Error('no shorts'); got.sort(() => Math.random() - .5); list.push(...got); return got; })().finally(() => { busy = null; }); return busy; }
  return { list, more, pick, seen, add(s) { if (!seen.has(s.id)) { seen.add(s.id); list.unshift(s); } else { const i = list.findIndex(x => x.id === s.id); if (i > 0) list.unshift(...list.splice(i, 1)); } } };
})();

(() => { const st = document.createElement('style'); st.id = 'shorts-css'; st.textContent = `
.shortsv .vh{display:none!important}.shortsv .vb{background:#000!important}
.sfeed{position:absolute;inset:0;z-index:5;background:#000;overflow-y:scroll;overflow-x:hidden;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.sfeed::-webkit-scrollbar{display:none}
.sitem{position:relative;height:100%;width:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;background:#000}
.sitem .sth{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.9)}
.sitem .sframe{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:0;pointer-events:none;background:transparent;opacity:0;transition:opacity .3s}.sitem[data-ok] .sframe{opacity:1}
.sitem .stap{position:absolute;inset:0;z-index:2}
.sitem .sgrad{position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(transparent,rgba(0,0,0,.72));z-index:2;pointer-events:none}
.sitem .smeta{position:absolute;left:16px;right:84px;bottom:calc(46px + env(safe-area-inset-bottom));z-index:3;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5);pointer-events:none}
.sitem .smeta b{display:block;font-size:16px;font-weight:650;line-height:1.3;max-height:4em;overflow:hidden}
.sitem .smeta small{display:block;font-size:13.5px;opacity:.88;margin-top:4px}
.sitem .sch{display:flex;align-items:center;gap:8px;font-weight:650;font-size:14.5px;margin-bottom:8px}
.sitem .sch i{width:30px;height:30px;border-radius:50%;background:linear-gradient(160deg,#ff4d4d,#c41212);display:grid;place-items:center;font-style:normal;font-size:13px}
.sacts{position:absolute;right:10px;bottom:calc(52px + env(safe-area-inset-bottom));z-index:4;display:flex;flex-direction:column;gap:16px;align-items:center}
.sacts button{display:flex;flex-direction:column;align-items:center;gap:4px;color:#fff;font-size:11.5px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,.5)}
.sacts .lg-btn{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);box-shadow:inset 0 1px 1px rgba(255,255,255,.45),inset 0 -1px 1px rgba(0,0,0,.15),0 6px 18px rgba(0,0,0,.25);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.sacts button:active .lg-btn{transform:scale(.9)}.sacts svg{width:24px;height:24px}
.sacts .on .lg-btn{background:rgba(255,59,48,.85)}
.stop{position:absolute;top:calc(env(safe-area-inset-top) + 50px);left:12px;right:12px;z-index:8;display:flex;align-items:center;gap:10px;pointer-events:none}
.stop>*{pointer-events:auto}.stop .lg-btn{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:inset 0 1px 1px rgba(255,255,255,.45),0 4px 14px rgba(0,0,0,.25)}
.stop .lg-btn svg{width:22px;height:22px}.stop b{color:#fff;font-size:19px;font-weight:700;text-shadow:0 1px 3px rgba(0,0,0,.5);flex:1}
.sicon{position:absolute;left:50%;top:50%;z-index:3;width:76px;height:76px;margin:-38px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.35);color:#fff;opacity:0;transition:opacity .25s;pointer-events:none}
.sicon.show{opacity:1}.sicon svg{width:36px;height:36px}
.sload{height:100%;scroll-snap-align:start;display:grid;place-items:center;color:#fff}
.sshelf{display:flex;gap:10px;overflow-x:auto;padding:4px 16px 14px;scrollbar-width:none}.sshelf::-webkit-scrollbar{display:none}
.sshelf button{flex:none;width:128px;aspect-ratio:9/16;border-radius:16px;overflow:hidden;position:relative;background:#111;color:#fff;text-align:left}
.sshelf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sshelf span{position:absolute;left:8px;right:8px;bottom:8px;font-size:12.5px;font-weight:650;line-height:1.25;text-shadow:0 1px 3px rgba(0,0,0,.7);max-height:3.75em;overflow:hidden}
.sshelf button:after{content:"";position:absolute;inset:50% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.6))}.sshelf span{z-index:1}
#os:has(.win:not(.hide) .view.shortsv:last-child) #sb{color:#fff}
`; document.head.append(st); })();
G.app_shorts = '<rect x="-3" y="-3" width="30" height="30" rx="7" fill="url(#shg)" stroke="none"/><defs><linearGradient id="shg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset="1" stop-color="#d0021b"/></linearGradient></defs><rect x="6.5" y="3" width="11" height="18" rx="3.2" fill="#fff" stroke="none" transform="rotate(-12 12 12)"/><path d="M10.4 9.2v5.6l4.6-2.8z" fill="#e0101e" stroke="none"/>';
const SH = { muted: true };
const shThumb = id => { const s = SHORTS.list.find(x => x.id === id); return s && s.hq ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : `https://i.ytimg.com/vi/${id}/oar2.jpg`; };
const shFallback = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
function shortsView(ctx, startId, startInfo) { return { title: 'Shorts', large: false, render(b, v) {
  const view = b.closest('.view'); view.classList.add('shortsv');
  const top = h(`<div class="stop"><button class="lg-btn" data-sback aria-label="Back">${svg('back')}</button><b>Shorts</b><button class="lg-btn" data-ssearch aria-label="Search">${svg('search')}</button></div>`);
  const feed = h('<div class="sfeed" role="feed" aria-label="Shorts"></div>'); view.append(feed, top);
  if (startId) SHORTS.add(Object.assign({ id: startId, t: '', ch: '' }, startInfo || {}));
  let cur = -1, playing = true, alive = true, iconT = 0;
  const liked = id => YTLIB.get('liked').some(x => x.id === id), later = id => YTLIB.get('later').some(x => x.id === id);
  const item = (s, i) => `<section class="sitem" data-i="${i}" data-id="${esc(s.id)}"><img class="sth" src="${shThumb(s.id)}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}" onerror="this.onerror=null;this.src='${shFallback(s.id)}'"><div class="stap"></div><div class="sgrad"></div><div class="sicon"></div>
    <div class="smeta">${s.ch ? `<div class="sch"><i>${esc(s.ch[0].toUpperCase())}</i><span>${esc(s.ch)}</span></div>` : ''}<b dir="auto">${esc(s.t || '')}</b><small>${esc([s.views, s.at].filter(Boolean).join(' · '))}</small></div>
    <div class="sacts"><button data-like class="${liked(s.id) ? 'on' : ''}"><span class="lg-btn">${svg('heart')}</span><span>Like</span></button><button data-later><span class="lg-btn">${svg(later(s.id) ? 'check' : 'plus')}</span><span>Save</span></button><button data-share><span class="lg-btn">${svg('share')}</span><span>Share</span></button><button data-mute><span class="lg-btn">${svg(SH.muted ? 'x' : 'vol')}</span><span>${SH.muted ? 'Sound off' : 'Sound'}</span></button></div></section>`;
  let shown = 0; const paint = () => { const add = SHORTS.list.slice(shown).map((s, k) => item(s, shown + k)).join(''); shown = SHORTS.list.length; const ld = $('.sload', feed); if (ld) ld.remove(); feed.insertAdjacentHTML('beforeend', add + '<div class="sload"><span class="spin"></span></div>'); $$('.sitem:not([data-ob])', feed).forEach(x => { x.dataset.ob = 1; io.observe(x); }); };
  const cmd = (fn, args = []) => { const f = $('.sitem[data-i="' + cur + '"] iframe', feed); if (f) try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args }), '*'); } catch (e) {} };
  const size = f => { const W = feed.clientWidth, H = feed.clientHeight, w = Math.max(W, H * 9 / 16), hh = Math.max(H, W * 16 / 9); f.style.width = w + 'px'; f.style.height = hh + 'px'; };
  const activate = i => { if (i === cur || !alive) return; const old = $('.sitem[data-i="' + cur + '"]', feed); if (old) { const f = $('iframe', old); if (f) { f.src = 'about:blank'; f.remove(); } $('.sth', old).style.opacity = 1; delete old.dataset.ok; }
    cur = i; playing = true; const it = $('.sitem[data-i="' + i + '"]', feed); if (!it) return; const s = SHORTS.list[i]; YTLIB.add('hist', { id: s.id, t: s.t, ch: s.ch });
    const f = h(`<iframe class="sframe" title="Short" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${esc(s.id)}?autoplay=1&playsinline=1&loop=1&playlist=${esc(s.id)}&controls=0&modestbranding=1&rel=0&iv_load_policy=3&fs=0&disablekb=1&mute=${SH.muted ? 1 : 0}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}"></iframe>`);
    size(f); it.insertBefore(f, $('.stap', it)); f.onload = () => { let n = 0; const iv = setInterval(() => { if (++n > 30 || !f.isConnected || it.dataset.ok) return clearInterval(iv); try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: i, channel: 'widget' }), '*'); } catch (e) {} }, 300); };
    const nx = SHORTS.list[i + 1]; if (nx) { const im = new Image(); im.src = shThumb(nx.id); }
    if (i >= SHORTS.list.length - 3) SHORTS.more().then(() => alive && paint()).catch(() => { const ld = $('.sload', feed); if (ld) ld.innerHTML = '<small style="opacity:.7">No more Shorts right now</small>'; }); };
  const onMsg = e => { if (!/youtube/.test(e.origin)) return; let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (er) { return; } if (!d) return;
    const it = $('.sitem[data-i="' + cur + '"]', feed), f = it && $('iframe', it); if (!f || e.source !== f.contentWindow) return;
    const st = d.info && d.info.playerState; if (st === 1 || (d.info && d.info.currentTime > 0)) { it.dataset.ok = 1; $('.sth', it).style.opacity = 0; }
    if (d.event === 'onError' || (d.info && d.info.videoData && d.info.videoData.errorCode)) { f.remove(); $('.sth', it).style.opacity = 1; if (!$('.serr', it)) it.insertAdjacentHTML('beforeend', '<div class="serr" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;background:rgba(0,0,0,.55);color:#fff;padding:10px 16px;border-radius:18px;font-weight:600;font-size:14px;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)">This Short can’t play here. Skipping…</div>'); const me = cur; setTimeout(() => { if (alive && cur === me) { const nx = $('.sitem[data-i="' + (me + 1) + '"]', feed); if (nx) feed.scrollTo({ top: nx.offsetTop, behavior: REDUCE() ? 'auto' : 'smooth' }); } }, 1400); } };
  addEventListener('message', onMsg);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) activate(+e.target.dataset.i); }), { root: feed, threshold: [.6] });
  const flash = name => { const it = $('.sitem[data-i="' + cur + '"] .sicon', feed); if (!it) return; it.innerHTML = svg(name); it.classList.add('show'); clearTimeout(iconT); iconT = setTimeout(() => it.classList.remove('show'), 600); };
  feed.addEventListener('click', e => { const it = e.target.closest('.sitem'); if (!it) return; const s = SHORTS.list[+it.dataset.i], bt = e.target.closest('button'); HW.tap();
    if (!bt) { if (+it.dataset.i !== cur) return; playing = !playing; cmd(playing ? 'playVideo' : 'pauseVideo'); flash(playing ? 'play' : 'pause'); return; }
    if (bt.hasAttribute('data-like')) { if (liked(s.id)) YTLIB.del('liked', s.id); else YTLIB.add('liked', { id: s.id, t: s.t, ch: s.ch }); bt.classList.toggle('on', liked(s.id)); if (liked(s.id)) flash('heart'); }
    if (bt.hasAttribute('data-later')) { if (later(s.id)) YTLIB.del('later', s.id); else YTLIB.add('later', { id: s.id, t: s.t, ch: s.ch }); $('.lg-btn', bt).innerHTML = svg(later(s.id) ? 'check' : 'plus'); toast(later(s.id) ? 'Saved to Watch later' : 'Removed'); }
    if (bt.hasAttribute('data-share')) shareLink('https://youtube.com/shorts/' + s.id);
    if (bt.hasAttribute('data-mute')) { SH.muted = !SH.muted; cmd(SH.muted ? 'mute' : 'unMute'); if (!SH.muted) cmd('playVideo'); $$('[data-mute]', feed).forEach(m => m.innerHTML = `<span class="lg-btn">${svg(SH.muted ? 'x' : 'vol')}</span><span>${SH.muted ? 'Sound off' : 'Sound'}</span>`); } });
  $('[data-sback]', top).onclick = () => { HW.tap(); goBack(); };
  $('[data-ssearch]', top).onclick = async () => { const q = await dialog('Search Shorts', '', { input: '', ok: 'Search', cancel: 'Cancel', placeholder: 'football, cats, Amman…' }); if (!q) return; feed.innerHTML = '<div class="sload"><span class="spin"></span></div>';
    try { const html = await NET.page('https://www.youtube.com/results?search_query=' + encodeURIComponent(q + ' #shorts') + '&sp=EgIYAQ%253D%253D&hl=en', { cut: ['ytInitialData', '<\/script>'], ms: 15000 }); SHORTS.seen.clear(); const r = SHORTS.pick(html); if (!r.length) throw new Error('none'); SHORTS.list.length = 0; SHORTS.list.push(...r); shown = 0; cur = -1; feed.innerHTML = ''; paint(); feed.scrollTop = 0; }
    catch (e) { feed.innerHTML = ''; const d = h(`<div style="height:100%;display:grid;place-items:center;color:#fff">${empty('yt', 'No Shorts found', NET.why(e))}</div>`); feed.append(d); } };
  const stop = () => { const it = $('.sitem[data-i="' + cur + '"]', feed); if (it) { const f = $('iframe', it); if (f) { f.src = 'about:blank'; f.remove(); } $('.sth', it).style.opacity = 1; } cur = -1; };
  v.onLeave = () => { alive = false; io.disconnect(); removeEventListener('message', onMsg); stop(); feed.remove(); top.remove(); view.classList.remove('shortsv'); };
  v.pauseShorts = () => { stop(); }; v.resumeShorts = () => { const it = [...$$('.sitem', feed)].find(x => { const r = x.getBoundingClientRect(), fr = feed.getBoundingClientRect(); return Math.abs(r.top - fr.top) < fr.height / 2; }); if (it) activate(+it.dataset.i); };
  addEventListener('resize', () => $$('.sframe', feed).forEach(size));
  if (SHORTS.list.length) paint(); else feed.innerHTML = '<div class="sload"><span class="spin"></span></div>';
  if (SHORTS.list.length < 6) SHORTS.more().then(() => { if (!alive) return; if (!shown) feed.innerHTML = ''; paint(); }).catch(e => { if (!alive || shown) return; feed.innerHTML = ''; const d = h(`<div style="height:100%;display:grid;place-items:center">${empty('yt', 'Shorts couldn’t load', NET.why(e), 'Try again')}</div>`); feed.append(d); $('[data-empty]', d).onclick = () => { ctx.replace(shortsView(ctx, startId, startInfo)); }; });
} }; }
// pause when the app goes to the background, resume when it comes back
const shTop = w => { const t = w && w.stack[w.stack.length - 1]; return t && t.pauseShorts ? t : null; };
// home-screen app
app({ id: 'shorts', name: 'Shorts', icon: 'app_shorts', color: ['#ff4d4d', '#d0021b'], group: 'Media', net: true, desc: 'Short vertical videos from YouTube', more: 'Swipe up for the next Short. Videos play in YouTube’s own player.',
  open(ctx, arg) { ctx.push(shortsView(ctx, arg && arg.short, arg && arg.info)); }, reopen(ctx, arg) { if (arg && arg.short) ctx.push(shortsView(ctx, arg.short, arg.info)); },
  hide(ctx) { const t = shTop(ctx.win); if (t) t.pauseShorts(); }, show(ctx) { const t = shTop(ctx.win); if (t) setTimeout(() => t.resumeShorts(), 350); } });
if (!S.shorts10) { S.shorts10 = true; if (!S.installed.includes('shorts')) S.installed.push('shorts'); save(); }
// YouTube app: Shorts entry points
(() => { const Y = APPS.youtube, ro = Y.reopen;
  Y.reopen = function (ctx, arg) { if (arg && (arg.shorts || arg.short)) return ctx.push(shortsView(ctx, arg.short, arg.info)); return ro.call(this, ctx, arg); };
  const hd = Y.hide, sw = Y.show; Y.hide = function (ctx) { const t = shTop(ctx.win); if (t) t.pauseShorts(); return hd && hd.call(this, ctx); }; Y.show = function (ctx, arg) { const t = shTop(ctx.win); if (t && !(arg && (arg.short || arg.shorts))) setTimeout(() => t.resumeShorts(), 350); return sw && sw.call(this, ctx, arg); }; })();
const _ytHome10 = ytHome;
ytHome = function (ctx) { const v = _ytHome10(ctx), r = v.render; v.render = function (b, vv) { r.call(this, b, vv);
  const chips = $('.chips', b); if (chips) { const c = h(`<button class="chip" data-shorts style="background:linear-gradient(160deg,#ff4d4d,#d0021b);color:#fff">${svg('play', 'style="width:14px;height:14px"')} Shorts</button>`); chips.prepend(c); c.onclick = e => { e.stopPropagation(); HW.tap(); ctx.push(shortsView(ctx)); }; }
  const shelf = h(`<div class="shs"><div class="sh"><b>Shorts</b><button data-all style="color:var(--accent);font-weight:600">See all</button></div><div class="sshelf">${'<button disabled><span class="skel" style="position:absolute;inset:0;border-radius:16px"></span></button>'.repeat(4)}</div></div>`);
  const box = $('.ybox', b); if (box) box.before(shelf); else b.append(shelf);
  $('[data-all]', shelf).onclick = () => { HW.tap(); ctx.push(shortsView(ctx)); };
  const fill = () => { const l = SHORTS.list.slice(0, 12); $('.sshelf', shelf).innerHTML = l.map(s => `<button data-sid="${esc(s.id)}"><img src="${shThumb(s.id)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${shFallback(s.id)}'"><span dir="auto">${esc(s.t || '')}</span></button>`).join('');
    $$('[data-sid]', shelf).forEach(x => x.onclick = () => { HW.tap(); const s = SHORTS.list.find(y => y.id === x.dataset.sid); ctx.push(shortsView(ctx, s.id, s)); }); };
  if (SHORTS.list.length) fill(); else SHORTS.more().then(() => shelf.isConnected && fill()).catch(() => shelf.remove()); }; return v; };
// youtube.com/shorts/… links open in the Shorts feed
const _openLink10 = openLink; openLink = function (ctx, u) { const m = String(u).match(/youtube\.com\/shorts\/([\w-]{11})/); if (m) return launch('shorts', { short: m[1] }); return _openLink10(ctx, u); };
