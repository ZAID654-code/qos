// QOS 7 · network · © 2026 Zaid
// One layer for everything online. Android app: native HTTP (no browser limits).
// Web: direct for open APIs, r.jina.ai for pages that browsers can't read directly. Sources race; the first good answer wins.
const NET = (() => {
  const mem = new Map(); let seq = 0; const pend = {};
  window.QOS_http = (id, status, text) => { const p = pend[id]; if (!p) return; delete pend[id]; status >= 200 && status < 400 ? p.res({ status, text }) : p.rej(Object.assign(new Error('HTTP ' + status), { status })); };
  const native = (url, { method = 'GET', headers = {}, body = '', cut = null, ms = 15000 } = {}) => new Promise((res, rej) => { const id = 'h' + (++seq); pend[id] = { res, rej }; setTimeout(() => { if (pend[id]) { delete pend[id]; rej(new Error('SLOW')); } }, ms);
    NAT.http(id, url, method, JSON.stringify(headers), body || '', cut ? cut[0] : '', cut ? cut[1] : ''); });
  const canNative = () => !!(NAT && NAT.http);
  async function f(url, { ms = 10000, headers = {}, method = 'GET', body } = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(url, { signal: c.signal, headers, method, body }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return r; }
    catch (e) { if (e.status) throw e; throw new Error(c.signal.aborted ? 'SLOW' : navigator.onLine ? 'BLOCKED' : 'OFFLINE'); } finally { clearTimeout(t); } }
  const cached = (k, ttl, fn) => { const c = mem.get(k); if (c && Date.now() - c.t < ttl) return c.p; const p = fn(); mem.set(k, { t: Date.now(), p }); p.catch(() => mem.delete(k)); if (mem.size > 120) mem.delete(mem.keys().next().value); return p; };
  // open APIs (CORS allowed)
  const json = (url, o = {}) => cached('j' + url, o.ttl ?? 60000, async () => canNative() && o.native !== false ? JSON.parse((await native(url, o)).text) : (await f(url, o)).json());
  // any web page as HTML
  const page = (url, o = {}) => cached('p' + url + (o.cut || ''), o.ttl ?? 300000, async () => {
    if (canNative()) return (await native(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36', 'Accept-Language': 'en,ar;q=0.8' }, cut: o.cut, ms: o.ms || 15000 })).text;
    return (await f('https://r.jina.ai/' + url, { ms: o.ms || 15000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } })).text(); });
  // readable article as markdown (web) — the Android app reads pages natively first
  const md = (url, o = {}) => cached('m' + url, 600000, async () => (await f('https://r.jina.ai/' + url, { ms: o.ms || 20000, headers: Object.assign({ 'X-Return-Format': 'markdown' }, o.headers || {}) })).text());
  const why = e => { const m = (e && e.message) || ''; return m === 'OFFLINE' ? 'You’re offline.' : m === 'SLOW' ? 'That took too long.' : /429/.test(m) ? 'Too many requests right now. Try again in a minute.' : m === 'BLOCKED' ? (IN_CLAUDE ? 'The Claude preview can’t reach the internet. Use the QOS website or the Android app.' : 'Couldn’t reach the server.') : 'Something went wrong (' + m + ').'; };
  const any = ps => new Promise((res, rej) => { let n = ps.length, errs = []; if (!n) rej(new Error('none')); ps.forEach(p => p.then(res, e => { errs.push(e); if (--n === 0) rej(errs[0]); })); });
  return { native, canNative, f, json, page, md, why, any, cached, mem };
})();
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const fav = u => `https://icons.duckduckgo.com/ip3/${host(u)}.ico`;
const isURL = v => !/\s/.test(v) && /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/i.test(v);
const toURL = v => /^https?:\/\//i.test(v) ? v : 'https://' + v;

// ---------- web search (DuckDuckGo results page) ----------
const SEARCH = {
  async web(q) { return NET.cached('w' + q, 600000, async () => {
      const su = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q) + (isAR(q) ? '&kl=xa-ar' : '');
      let html = ''; try { html = await NET.page(su, { ttl: 600000 }); } catch (e) {}
      if (!/result__a/.test(html) && NET.canNative()) { try { html = await (await NET.f('https://r.jina.ai/' + su, { ms: 15000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } })).text(); } catch (e) {} }
      const doc = new DOMParser().parseFromString(html, 'text/html'), out = [];
      doc.querySelectorAll('.result').forEach(r => { if (r.classList.contains('result--ad')) return; const a = r.querySelector('a.result__a'); if (!a) return; let u = a.getAttribute('href') || '';
        try { const x = new URL(u, 'https://duckduckgo.com'); u = x.searchParams.get('uddg') || x.href; } catch (e) {} if (/duckduckgo\.com\/y\.js/.test(u)) return;
        out.push({ t: a.textContent.trim(), u, s: (r.querySelector('.result__snippet') || {}).textContent || '', h: host(u) }); });
      if (!out.length) { // markdown fallback (web only)
        const m = await NET.md('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q));
        (m.split('Markdown Content:')[1] || m).split(/\n## \[/).slice(1).forEach(b => { const x = b.match(/^([^\]]+)\]\(([^)\s]+)/); if (!x) return; let u = x[2]; try { u = new URL(u, 'https://duckduckgo.com').searchParams.get('uddg') || u; } catch (e) {} const ps = b.split(/\n\s*\n/).map(s => s.trim()).filter(s => s && !s.startsWith('[!')); out.push({ t: x[1].replace(/\*\*/g, ''), u, s: ps.length > 1 ? ps[ps.length - 1].replace(/\*\*|\[([^\]]*)\]\([^)]*\)/g, '$1') : '', h: host(u) }); }); }
      if (!out.length) throw new Error('none'); return out; }); },
  async answer(q) { const lang = isAR(q) ? 'ar' : 'en';
    const wiki = (async () => { const s = await NET.json(`https://${lang}.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=1`, { ms: 5000, ttl: 864e5 }); const p = s.pages && s.pages[0]; if (!p) throw 0;
      const d = await NET.json(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(p.key)}`, { ms: 5000, ttl: 864e5 }); if (d.type === 'disambiguation') throw 0;
      return { t: d.title, s: d.extract, u: d.content_urls.mobile.page, img: d.thumbnail && d.thumbnail.source, d: d.description, src: 'Wikipedia' }; })();
    const ddg = (async () => { const d = await NET.json(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`, { ms: 5000, ttl: 864e5, native: false }); if (d.Answer) return { t: q, s: String(d.Answer), src: 'Instant answer' };
      if (d.AbstractText) return { t: d.Heading, s: d.AbstractText, u: d.AbstractURL, img: d.Image ? 'https://duckduckgo.com' + d.Image : null, src: d.AbstractSource }; throw 0; })();
    return NET.any([wiki, ddg]); },
  async images(q) { const ov = NET.json(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&mature=false`, { ms: 9000, ttl: 864e5, native: false }).then(d => { const r = (d.results || []).map(r => ({ thumb: r.thumbnail || r.url, url: r.url, t: r.title, src: r.foreign_landing_url, w: r.width, h: r.height, by: r.creator })); if (!r.length) throw 0; return r; });
    const wc = sleep(1200).then(() => NET.json(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url|size&iiurlwidth=400&format=json&origin=*`, { ms: 9000, ttl: 864e5, native: false })).then(d => { const r = Object.values((d.query || {}).pages || {}).map(p => p.imageinfo && p.imageinfo[0]).filter(i => i && /\.(jpe?g|png|webp)$/i.test(i.url)).map(i => ({ thumb: i.thumburl, url: i.thumburl, t: '', src: i.descriptionurl, w: i.thumbwidth, h: i.thumbheight })); if (!r.length) throw 0; return r; });
    return NET.any([ov, wc]); },
  async news(q) { if (NET.canNative()) { const xml = await NET.page('https://news.google.com/rss/search?q=' + encodeURIComponent(q) + (isAR(q) ? '&hl=ar&gl=JO&ceid=JO:ar' : '&hl=en-US&gl=US&ceid=US:en'));
      const doc = new DOMParser().parseFromString(xml, 'text/xml'); return [...doc.querySelectorAll('item')].slice(0, 25).map(i => { const t = i.querySelector('title').textContent, m = t.match(/^(.*) - ([^-]+)$/); return { t: m ? m[1] : t, src: m ? m[2] : (i.querySelector('source') || {}).textContent, u: i.querySelector('link').textContent, at: i.querySelector('pubDate') && i.querySelector('pubDate').textContent }; }); }
    const r = await SEARCH.web(q + ' news ' + new Date().getFullYear()); return r.map(x => ({ t: x.t, src: x.h, u: x.u, s: x.s })); },
  suggest(q) { return new Promise(res => { const id = 'sg' + Math.random().toString(36).slice(2), s = document.createElement('script'); let done = false; const fin = v => { if (done) return; done = true; res(v); delete window[id]; s.remove(); };
    window[id] = d => { try { fin((d[1] || []).map(x => Array.isArray(x) ? x[0] : x).slice(0, 7)); } catch (e) { fin([]); } }; s.onerror = () => fin([]); setTimeout(() => fin([]), 2500);
    s.src = `https://suggestqueries.google.com/complete/search?client=youtube&hl=${isAR(q) ? 'ar' : 'en'}&q=${encodeURIComponent(q)}&callback=${id}`; document.head.append(s); }); },
};

// ---------- YouTube ----------
const YT = {
  thumb: id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  fromRenderer(v) { const t = x => x ? (x.simpleText || (x.runs || []).map(r => r.text).join('')) : '';
    return { id: v.videoId, t: t(v.title || v.headline), ch: t(v.ownerText || v.longBylineText || v.shortBylineText), dur: t(v.lengthText), views: t(v.shortViewCountText || v.viewCountText), at: t(v.publishedTimeText), live: !!(v.badges || []).find(b => /LIVE/.test(JSON.stringify(b))) }; },
  unq(s) { return s.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|.)/g, (m, c) => c[0] === 'x' || c[0] === 'u' ? String.fromCharCode(parseInt(c.slice(1), 16)) : c === 'n' ? '\n' : c === 't' ? '\t' : c === 'r' ? '\r' : c); },
  parse(html) { let i = html.indexOf('ytInitialData'); if (i < 0) throw new Error('no data'); let p = html.indexOf('=', i) + 1; while (html[p] === ' ') p++;
    if (html[p] === "'" || html[p] === '"') { const q = html[p]; let j = p + 1; for (; j < html.length; j++) { if (html[j] === '\\') { j++; continue; } if (html[j] === q) break; } html = YT.unq(html.slice(p + 1, j)); i = 0; }
    i = html.indexOf('{', i); let depth = 0, j = i, inStr = false, escp = false;
    for (; j < html.length; j++) { const c = html[j]; if (inStr) { if (escp) escp = false; else if (c === '\\') escp = true; else if (c === '"') inStr = false; continue; } if (c === '"') inStr = true; else if (c === '{') depth++; else if (c === '}') { if (--depth === 0) break; } }
    const data = JSON.parse(html.slice(i, j + 1)), out = [], seen = new Set();
    const walk = o => { if (!o || typeof o !== 'object') return; if (o.videoRenderer && o.videoRenderer.videoId && !seen.has(o.videoRenderer.videoId)) { seen.add(o.videoRenderer.videoId); out.push(YT.fromRenderer(o.videoRenderer)); }
      if (o.videoWithContextRenderer && o.videoWithContextRenderer.videoId && !seen.has(o.videoWithContextRenderer.videoId)) { seen.add(o.videoWithContextRenderer.videoId); out.push(YT.fromRenderer(o.videoWithContextRenderer)); }
      if (o.compactVideoRenderer && o.compactVideoRenderer.videoId && !seen.has(o.compactVideoRenderer.videoId)) { seen.add(o.compactVideoRenderer.videoId); out.push(YT.fromRenderer(o.compactVideoRenderer)); }
      for (const k in o) if (typeof o[k] === 'object') walk(o[k]); };
    walk(data); return out; },
  async official(q) { const k = S.ytKey; const s = await NET.json(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=25&q=${encodeURIComponent(q)}&key=${k}`, { native: false, ttl: 600000 });
    const ids = s.items.map(i => i.id.videoId).join(','); let det = {}; try { const d = await NET.json(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics&id=${ids}&key=${k}`, { native: false, ttl: 600000 }); d.items.forEach(v => det[v.id] = v); } catch (e) {}
    const iso = p => { const m = (p || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); if (!m) return ''; const [hh, mm, ss] = [m[1] || 0, m[2] || 0, m[3] || 0].map(Number); return (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0'); };
    const vw = n => n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M views' : n >= 1e3 ? Math.round(n / 1e3) + 'K views' : n + ' views';
    return s.items.map(i => { const d = det[i.id.videoId] || {}; return { id: i.id.videoId, t: decodeHTML(i.snippet.title), ch: i.snippet.channelTitle, at: ago(i.snippet.publishedAt), dur: iso(d.contentDetails && d.contentDetails.duration), views: vw(d.statistics && +d.statistics.viewCount) }; }); },
  async piped(q) { for (const b of ['https://api.piped.private.coffee', 'https://pipedapi.kavin.rocks']) { try { const r = await NET.json(`${b}/search?q=${encodeURIComponent(q)}&filter=videos`, { ms: 6000, native: false, ttl: 600000 });
      const v = (r.items || []).filter(i => i.type === 'stream').map(i => ({ id: i.url.split('v=')[1], t: i.title, ch: i.uploaderName, dur: i.duration > 0 ? `${Math.floor(i.duration / 60)}:${String(i.duration % 60).padStart(2, '0')}` : '', views: i.views > 0 ? (i.views >= 1e6 ? (i.views / 1e6).toFixed(1) + 'M views' : Math.round(i.views / 1e3) + 'K views') : '', at: i.uploadedDate || '' })); if (v.length) return v; } catch (e) {} } throw new Error('piped'); },
  async page(q) { const html = await NET.page('https://www.youtube.com/results?search_query=' + encodeURIComponent(q) + '&sp=EgIQAQ%253D%253D&hl=en', { ttl: 600000, cut: ['ytInitialData', '<\/script>'], ms: 15000 }); const v = YT.parse(html); if (v.length < 2) throw new Error('few'); return v; },
  search(q) { return NET.cached('yt' + q, 600000, () => { const racers = []; if (S.ytKey) racers.push(YT.official(q)); racers.push(YT.page(q)); if (!NET.canNative()) racers.push(sleep(400).then(() => YT.piped(q))); return NET.any(racers); }); },
};
const decodeHTML = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };

// ---------- articles: reader view ----------
const READ = {
  async wiki(u) { const m = u.match(/^https?:\/\/([a-z-]+)(?:\.m)?\.wikipedia\.org\/wiki\/([^#?]+)/); if (!m) throw new Error('not wiki');
    const raw = NET.canNative() ? await NET.page(`https://${m[1]}.wikipedia.org/api/rest_v1/page/html/${m[2]}`) : await (await NET.f(`https://${m[1]}.wikipedia.org/api/rest_v1/page/html/${m[2]}`, { ms: 8000 })).text();
    const doc = new DOMParser().parseFromString(raw, 'text/html'); doc.querySelectorAll('style,script,link,meta,sup.reference,.mw-ref,.navbox,.reflist,.mw-references-wrap,.hatnote,.metadata,.ambox,table.infobox,table.sidebar,.mw-editsection,.noprint').forEach(e => e.remove());
    const abs = x => /^\.\//.test(x) ? `https://${m[1]}.m.wikipedia.org/wiki/` + x.slice(2) : /^\/\//.test(x) ? 'https:' + x : x; let stop = false, imgs = 0; const out = [];
    doc.body.querySelectorAll('h2,h3,p,li,figure img,span[typeof="mw:File"] img').forEach(el => { if (stop) return; const t = el.nodeName;
      if (t === 'IMG') { if (imgs < 8 && +(el.getAttribute('width') || 0) > 120) { imgs++; out.push(`<img loading="lazy" src="${esc(abs(el.getAttribute('src')))}" alt="">`); } return; }
      if (t === 'LI' && el.closest('.reflist,ol.references,.navbox')) return; const txt = el.textContent.trim(); if (!txt) return;
      if (/H2|H3/.test(t) && /^(References|See also|Notes|External links|Further reading|Bibliography|Citations|Sources|المراجع|وصلات خارجية|انظر أيضًا|مراجع)$/.test(txt)) { stop = true; return; }
      out.push(`<${t === 'LI' ? 'p' : t.toLowerCase()}>${t === 'LI' ? '• ' : ''}${READ.inline(el, abs)}</${t === 'LI' ? 'p' : t.toLowerCase()}>`); });
    return { title: decodeURIComponent(m[2]).replace(/_/g, ' '), site: m[1] + '.wikipedia.org', html: out.join(''), dir: m[1] === 'ar' ? 'rtl' : 'auto' }; },
  inline(el, abs = x => x) { return [...el.childNodes].map(n => n.nodeType === 3 ? esc(n.textContent) : n.nodeName === 'A' && n.getAttribute('href') && !/^#/.test(n.getAttribute('href')) ? `<a href="#" data-u="${esc(abs(new URL(n.getAttribute('href'), 'https://x.invalid/').href.startsWith('https://x.invalid') ? n.getAttribute('href') : n.getAttribute('href')))}">${esc(n.textContent)}</a>` : /^(B|STRONG)$/.test(n.nodeName) ? `<b>${esc(n.textContent)}</b>` : /^(I|EM)$/.test(n.nodeName) ? `<i>${esc(n.textContent)}</i>` : esc(n.textContent)).join(''); },
  readable(html, url) { const doc = new DOMParser().parseFromString(html, 'text/html'); doc.querySelectorAll('script,style,noscript,nav,footer,header,aside,form,iframe,svg,[role=navigation],[role=banner],[aria-hidden=true],.ad,.ads,.advert,.share,.social,.comments,.related,.newsletter,.cookie').forEach(e => e.remove());
    const base = url; const abs = x => { try { return new URL(x, base).href; } catch (e) { return x; } };
    let best = null, score = 0; doc.querySelectorAll('article,main,section,div').forEach(el => { const ps = el.querySelectorAll(':scope > p, :scope > div > p'); let s = 0; ps.forEach(p => s += Math.min(p.textContent.length, 600)); if (el.nodeName === 'ARTICLE') s *= 1.3; if (s > score) { score = s; best = el; } });
    if (!best || score < 300) throw new Error('unreadable'); const out = [];
    best.querySelectorAll('h1,h2,h3,p,li,blockquote,img,pre').forEach(el => { const t = el.nodeName; if (t === 'IMG') { const src = el.getAttribute('src') || el.getAttribute('data-src'); if (src && !/^data:|\.svg/.test(src) && out.length < 400) out.push(`<img loading="lazy" src="${esc(abs(src))}" alt="">`); return; }
      const txt = el.textContent.trim(); if (txt.length < 2 || (t === 'LI' && txt.length < 20)) return; const tag = t === 'LI' ? 'p' : t === 'H1' ? 'h2' : t.toLowerCase(); out.push(`<${tag}>${t === 'LI' ? '• ' : ''}${READ.inline(el, abs)}</${tag}>`); });
    const title = (doc.querySelector('meta[property="og:title"]') || {}).content || (doc.querySelector('title') || {}).textContent || host(url);
    return { title: title.trim(), site: host(url), html: out.join(''), img: (doc.querySelector('meta[property="og:image"]') || {}).content }; },
  mdToHTML(src) { const lines = src.replace(/\r/g, '').split('\n'), out = []; let buf = [], code = false;
    const inline = s => esc(s).replace(/!\[([^\]]*)\]\((https?:[^)\s]+)[^)]*\)/g, (m, al, u) => /\.svg($|\?)/.test(u) ? '' : `<img loading="lazy" src="${u}" alt="">`).replace(/\[([^\]]+)\]\((https?:[^)\s]+)[^)]*\)/g, (m, t, u) => `<a href="#" data-u="${u}">${t}</a>`).replace(/\[\]\([^)]*\)/g, '').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const flush = () => { if (buf.length) out.push('<p>' + inline(buf.join(' ')) + '</p>'); buf = []; };
    for (const ln of lines) { if (/^```/.test(ln)) { flush(); out.push(code ? '</pre>' : '<pre>'); code = !code; continue; } if (code) { out.push(esc(ln)); continue; } const t = ln.trim(); let m;
      if (!t) { flush(); continue; } if ((m = t.match(/^(#{1,6})\s+(.*)/))) { flush(); const n = Math.min(4, m[1].length + 1); out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; } if (/^(-{3,}|\*{3,}|={3,})$/.test(t)) { flush(); continue; }
      if ((m = t.match(/^(?:[-*+]|\d+[.)])\s+(.*)/))) { flush(); out.push(`<p>• ${inline(m[1])}</p>`); continue; } if ((m = t.match(/^>\s?(.*)/))) { flush(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); continue; } if (/^\|/.test(t)) { flush(); if (!/^\|[\s:|-]+\|$/.test(t)) out.push('<p>' + inline(t.split('|').filter(Boolean).map(s => s.trim()).join(' · ')) + '</p>'); continue; } buf.push(t); }
    flush(); return out.join(''); },
  async open(u) { return NET.cached('r' + u, 900000, async () => {
    if (/wikipedia\.org\/wiki\//.test(u)) { try { return await READ.wiki(u); } catch (e) {} }
    const tries = [];
    if (NET.canNative()) tries.push(NET.page(u, { ms: 12000 }).then(x => READ.readable(x, u)));
    tries.push((NET.canNative() ? sleep(2500) : Promise.resolve()).then(() => NET.md(u, { headers: { 'X-Remove-Selector': 'nav, footer, aside, [role=navigation], #siteNotice, .cookie-banner' } })).then(m => { const title = (m.match(/^Title:\s*(.*)$/m) || [])[1] || host(u), body = m.split('Markdown Content:')[1] || m;
      if (/^(just a moment|attention required|access denied|please wait|verifying|403|404)/i.test(title.trim()) || body.trim().length < 150) throw new Error('blocked'); return { title, site: host(u), html: READ.mdToHTML(body) }; }));
    return NET.any(tries); }); },
};

// ---------- daily feed (GitHub Actions, every 3 h) ----------
const DAILY = (() => { let mem = Store.get('daily', null), busy = null;
  async function load(force) { if (mem && !force && Date.now() - (mem._got || 0) < 30 * 60000) return mem; if (busy) return busy;
    busy = (async () => { for (const u of ['https://raw.githubusercontent.com/ZAID654-code/qos/main/data/daily.json', 'https://cdn.jsdelivr.net/gh/ZAID654-code/qos@main/data/daily.json']) {
      try { const d = NET.canNative() ? JSON.parse((await NET.native(u + '?t=' + Date.now())).text) : await (await NET.f(u + '?t=' + Math.floor(Date.now() / 6e5), { ms: 7000 })).json(); d._got = Date.now(); mem = d; Store.set('daily', d); return d; } catch (e) {} } return mem; })();
    try { return await busy; } finally { busy = null; } }
  return { load, get now() { return mem; } }; })();

// ---------- weather ----------
const WX = c => c === 0 ? ['Clear', 'sun'] : c <= 2 ? ['Partly cloudy', 'cloud'] : c === 3 ? ['Cloudy', 'cloud'] : c <= 48 ? ['Fog', 'cloud'] : c <= 57 ? ['Drizzle', 'cloud'] : c <= 67 ? ['Rain', 'cloud'] : c <= 77 ? ['Snow', 'cloud'] : c <= 82 ? ['Showers', 'cloud'] : ['Storm', 'cloud'];
const WXE = c => c === 0 ? '☀️' : c <= 2 ? '⛅' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️';
const LOC = { get() { return Store.get('loc', { lat: 31.95, lon: 35.93, name: 'Amman' }); },
  here() { return new Promise(r => { if (!navigator.geolocation) return r(LOC.get()); navigator.geolocation.getCurrentPosition(p => { const l = { lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), name: 'My location' }; Store.set('loc', l); r(l); }, () => r(LOC.get()), { timeout: 8000, maximumAge: 6e5 }); }); } };
async function weather(l = LOC.get()) { return NET.cached('wx' + l.lat + l.lon, 900000, async () => {
  try { return await NET.json(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=7`, { native: false, ttl: 900000 }); }
  catch (e) { const W = c => { c = +c; return c === 113 ? 0 : c === 116 ? 2 : c === 119 || c === 122 ? 3 : [143, 248, 260].includes(c) ? 45 : [176, 263, 266, 293, 296, 353].includes(c) ? 61 : [299, 302, 305, 308, 356, 359].includes(c) ? 65 : [179, 182, 185, 227, 230, 323, 326, 329, 332, 335, 338, 368, 371].includes(c) ? 73 : [200, 386, 389, 392, 395].includes(c) ? 95 : 3; };
    const d = await NET.json(`https://wttr.in/${l.lat},${l.lon}?format=j1`, { native: false }), c = d.current_condition[0];
    return { current: { temperature_2m: +c.temp_C, apparent_temperature: +c.FeelsLikeC, weather_code: W(c.weatherCode), wind_speed_10m: +c.windspeedKmph, relative_humidity_2m: +c.humidity, is_day: 1 },
      hourly: { time: d.weather[0].hourly.map((x, i) => new Date(new Date().setHours(i * 3, 0, 0, 0)).toISOString()), temperature_2m: d.weather[0].hourly.map(x => +x.tempC), weather_code: d.weather[0].hourly.map(x => W(x.weatherCode)), precipitation_probability: d.weather[0].hourly.map(x => +x.chanceofrain) },
      daily: { time: d.weather.map(x => x.date), weather_code: d.weather.map(x => W(x.hourly[4].weatherCode)), temperature_2m_max: d.weather.map(x => +x.maxtempC), temperature_2m_min: d.weather.map(x => +x.mintempC), precipitation_probability_max: d.weather.map(x => Math.max(...x.hourly.map(h => +h.chanceofrain))) } }; } }); }
