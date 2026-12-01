// QOS 7.2 · apps that feel like real apps: Safari-style Browser, App Store tab bar, iOS Settings · © 2026 Zaid
(() => { const st = document.createElement('style'); st.id = 'apps9-css'; st.textContent = `
.g9{background:rgba(255,255,255,.58);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);border:.5px solid rgba(255,255,255,.65);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 -1px 0 rgba(0,0,0,.04),0 8px 28px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.08)}
:root[data-theme=night] .g9{background:rgba(40,40,44,.55);border-color:rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 8px 28px rgba(0,0,0,.45)}
.view.saf .vh{display:none}.view.saf .vb{padding-top:50px;padding-bottom:120px}
.view.saf.full .vb{padding-top:47px;padding-bottom:0}
.saf-top{position:absolute;top:0;left:0;right:0;height:58px;z-index:5;pointer-events:none;background:linear-gradient(var(--bg) 70%,color-mix(in srgb,var(--bg) 0%,transparent))}
.sbar9{position:absolute;left:10px;right:10px;bottom:10px;z-index:6;display:flex;align-items:center;gap:8px;transition:transform .35s var(--ease),opacity .25s}
.sbar9 .cb{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:var(--ink)}
.sbar9 .cb svg{width:22px;height:22px}.sbar9 .cb:disabled{opacity:.35}
.sbar9 .cap{flex:1;min-width:0;height:48px;border-radius:24px;display:flex;align-items:center;gap:6px;padding:0 6px 0 8px;position:relative;overflow:hidden;color:var(--ink)}
.sbar9 .cap .host{flex:1;min-width:0;text-align:center;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}
.sbar9 .cap .host.ph{color:var(--ink2);font-weight:500}
.sbar9 .cap .ib{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;color:var(--ink)}.sbar9 .cap .ib svg{width:19px;height:19px}
.sbar9 .cap .lock{width:13px;height:13px;color:var(--ink2);flex:none;margin-right:-2px}
.sbar9 .cap i.pg{position:absolute;left:0;bottom:0;height:3px;width:var(--p,0%);background:var(--accent);border-radius:2px;transition:width .3s,opacity .4s;opacity:0}
.sbar9 .cap.loading i.pg{opacity:1}
.saf-edit{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;background:rgba(242,242,247,.72);-webkit-backdrop-filter:blur(30px) saturate(160%);backdrop-filter:blur(30px) saturate(160%);animation:fade .2s both}
:root[data-theme=night] .saf-edit{background:rgba(0,0,0,.6)}
.saf-edit .sug{flex:1;overflow:auto;padding:56px 0 12px}
.saf-edit .ebar{display:flex;align-items:center;gap:8px;padding:10px 10px 12px}
.saf-edit .ebar .cap{flex:1;min-width:0;height:48px;border-radius:24px;display:flex;align-items:center;gap:8px;padding:0 8px 0 14px}
.saf-edit .ebar input{flex:1;min-width:0;border:0;background:none;outline:none;font-size:17px;color:var(--ink);height:46px}
.saf-edit .ebar .cancel{flex:none;font-weight:600;color:var(--accent);padding:0 6px;font-size:16px}
.fav9{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;padding:4px 14px 8px}
.fav9 button{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0}
.fav9 .fi{width:62px;height:62px;border-radius:16px;background:var(--surface);display:grid;place-items:center;box-shadow:0 1px 3px rgba(0,0,0,.08),0 0 0 .5px var(--line);font-weight:700;font-size:22px;color:var(--ink2);overflow:hidden}
.fav9 .fi img{width:34px;height:34px;border-radius:7px}
.fav9 span{font-size:12px;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}
.h9{font-size:22px;font-weight:700;letter-spacing:-.02em;padding:18px 18px 10px;display:flex;justify-content:space-between;align-items:baseline}
.h9 button{font-size:15px;font-weight:600;color:var(--accent)}
.tabs9{position:absolute;left:14px;right:14px;bottom:10px;z-index:6;display:flex;gap:10px;align-items:center}
.tabs9 .tb{flex:1;height:60px;border-radius:30px;display:flex;align-items:center;padding:4px}
.tabs9 .tb button{flex:1;height:52px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10.5px;font-weight:600;color:var(--ink);transition:background .25s,color .2s}
.tabs9 .tb button svg{width:23px;height:23px}
.tabs9 .tb button.on{color:var(--accent);background:rgba(120,120,128,.14)}
.tabs9 .sr{flex:none;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;color:var(--ink)}.tabs9 .sr svg{width:24px;height:24px}.tabs9 .sr.on{color:var(--accent)}
.view.tab9 .vb{padding-bottom:110px}
.ed9{margin:0 16px 18px;border-radius:26px;overflow:hidden;position:relative;box-shadow:0 10px 30px rgba(0,0,0,.12);background:var(--surface);cursor:pointer;transition:transform .2s var(--ease)}
.ed9:active{transform:scale(.98)}
.ed9 .art9{height:300px;position:relative;display:grid;place-items:center}
.ed9 .art9 img{width:120px;height:120px;border-radius:28px;background:#fff;padding:14px;box-shadow:0 18px 40px rgba(0,0,0,.22)}
.ed9 .art9 .ico9{width:120px;height:120px;border-radius:28px;display:grid;place-items:center;color:#fff;box-shadow:0 18px 40px rgba(0,0,0,.22)}.ed9 .art9 .ico9 svg{width:64px;height:64px}
.ed9 .kick{position:absolute;top:18px;left:20px;right:20px;font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;opacity:.75}
.ed9 .ttl{position:absolute;top:38px;left:20px;right:20px;font-size:28px;font-weight:800;letter-spacing:-.025em;line-height:1.08}
.ed9 .foot9{display:flex;align-items:center;gap:12px;padding:12px 16px}
.ed9 .foot9 .tx{flex:1;min-width:0;display:flex;flex-direction:column}.ed9 .foot9 b{font-size:16px}.ed9 .foot9 small{color:var(--ink2);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rank9{display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,auto);grid-auto-columns:88%;gap:0 12px;overflow-x:auto;padding:0 16px 6px;scroll-snap-type:x mandatory;scrollbar-width:none}
.rank9::-webkit-scrollbar{display:none}
.rank9 .rr{display:flex;align-items:center;gap:12px;padding:8px 0;scroll-snap-align:start;border-bottom:.5px solid var(--line);cursor:pointer}
.rank9 .rr .n{width:16px;font-weight:700;color:var(--ink2);text-align:center;flex:none}
.rank9 .rr .tx{flex:1;min-width:0;display:flex;flex-direction:column}.rank9 .rr b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rank9 .rr small{color:var(--ink2);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.me9{width:36px;height:36px;border-radius:50%;overflow:hidden;background:var(--sunk);display:grid;place-items:center;color:var(--ink2)}.me9 img{width:100%;height:100%;object-fit:cover}.me9 svg{width:20px;height:20px}
.lt9{display:flex;align-items:flex-end;justify-content:space-between;padding:4px 18px 12px}.lt9 small{display:block;font-size:13px;font-weight:700;color:var(--ink2);text-transform:uppercase;letter-spacing:.02em}.lt9 b{font-size:34px;font-weight:800;letter-spacing:-.03em;line-height:1.05}
.set9 .row{min-height:48px;padding:8px 14px}.set9 .row .ic.xs{width:30px;height:30px;border-radius:8px;flex:none;box-shadow:none}.set9 .row .ic.xs svg{width:62%;height:62%}
.set9 .group{border-radius:20px}.set9 .lab{padding:20px 30px 6px}
.set9 .hit-none{display:none!important}
input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;display:none}
`; document.head.append(st); })();

const A9 = {};
A9.saf = vv => { vv.el.classList.add('saf'); if (!$('.saf-top', vv.el)) vv.el.append(h('<div class="saf-top"></div>')); };
A9.favs = () => Store.get('marks', MARKS);
A9.sugHTML = (q) => { const ql = q.toLowerCase().trim(), marks = A9.favs(), hist = Store.get('whist', []);
  if (!ql) return `<div class="h9">Favourites</div><div class="fav9">${marks.slice(0, 8).map(([n, u]) => A9.favTile(n, u)).join('')}</div>${hist.length ? `<div class="h9">Recently read</div><div class="group">${hist.slice(0, 6).map(x => `<button class="row" data-go="${esc(x.u)}"><img src="${esc(fav(x.u))}" alt="" style="width:22px;height:22px;border-radius:6px" onerror="this.style.visibility='hidden'"><span class="tx"><b style="font-weight:500;font-size:15px;white-space:nowrap">${esc(x.u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</b></span></button>`).join('')}</div>` : ''}`;
  const hm = [...marks.map(([n, u]) => ({ n, u })), ...hist.map(x => ({ n: '', u: x.u }))].filter(x => (x.n + ' ' + x.u).toLowerCase().includes(ql)).slice(0, 3);
  return `<div class="group"><button class="row" data-q="${esc(q)}">${svg('search', 'style="width:20px;height:20px;color:var(--accent)"')}<span class="tx"><b>${esc(q)}</b><small>Search</small></span></button>${isURL(q) ? `<button class="row" data-go="${esc(toURL(q))}">${svg('globe', 'style="width:20px;height:20px;color:var(--accent)"')}<span class="tx"><b>${esc(q)}</b><small>Go to site</small></span></button>` : ''}</div><div class="group a9sg" style="margin-top:12px"></div>${hm.length ? `<div class="h9" style="font-size:17px">From Favourites &amp; History</div><div class="group">${hm.map(x => `<button class="row" data-go="${esc(x.u)}"><img src="${esc(fav(x.u))}" alt="" style="width:22px;height:22px;border-radius:6px"><span class="tx"><b style="font-size:15px">${esc(x.n || host(x.u))}</b><small>${esc(x.u.replace(/^https?:\/\//, '').slice(0, 50))}</small></span></button>`).join('')}</div>` : ''}`; };
A9.favTile = (n, u) => `<button data-go="${esc(u)}"><span class="fi"><img src="${esc(fav(u))}" alt="" onerror="this.replaceWith(document.createTextNode('${esc(n[0])}'))"></span><span>${esc(n)}</span></button>`;
// full-screen "type an address" mode, Safari-style (field at the bottom, suggestions above)
A9.edit = (vv, init, onGo) => { if ($('.saf-edit', vv.el)) return; const natHidden = NAT && NAT.webHide && vv.el.querySelector('.natweb'); if (natHidden) NAT.webHide();
  const e = h(`<div class="saf-edit"><div class="sug"></div><div class="ebar"><div class="cap g9 glass">${svg('search', 'style="width:18px;height:18px;color:var(--ink2);flex:none"')}<input type="text" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search or enter website" value="${esc(init || '')}"><button class="x" data-clr aria-label="Clear" style="color:var(--ink3)">${svg('x', 'style="width:18px;height:18px"')}</button></div><button class="cancel">Cancel</button></div></div>`);
  vv.el.append(e); const i = $('input', e), sug = $('.sug', e); let tm;
  const close = () => { e.remove(); if (natHidden && vv.onShow) vv.onShow(); };
  const draw = () => { const q = i.value; sug.innerHTML = A9.sugHTML(q); if (q.trim()) { const my = q; SEARCH.suggest(q).then(list => { if (my !== i.value) return; const g = $('.a9sg', sug); if (g && list.length) g.innerHTML = list.filter(s => s !== q).slice(0, 6).map(s => `<button class="row" data-q="${esc(s)}">${svg('search', 'style="width:20px;height:20px;color:var(--ink3)"')}<span class="tx"><b style="font-weight:500">${esc(s)}</b></span></button>`).join(''); else if (g) g.remove(); }).catch(() => { const g = $('.a9sg', sug); if (g) g.remove(); }); } };
  i.oninput = () => { clearTimeout(tm); tm = setTimeout(draw, 120); };
  i.onkeydown = ev => { if (ev.key === 'Enter' && i.value.trim()) { const v = i.value.trim(); close(); onGo(v); } if (ev.key === 'Escape') close(); };
  $('[data-clr]', e).onclick = () => { i.value = ''; draw(); i.focus(); }; $('.cancel', e).onclick = close;
  sug.onclick = ev => { const t = ev.target.closest('[data-go],[data-q]'); if (!t) return; HW.tap(); close(); onGo(t.dataset.go || t.dataset.q, !!t.dataset.go); };
  draw(); setTimeout(() => { i.focus(); i.select(); }, 60); };
// the floating bottom bar
A9.bar = (vv, o) => { const b = h(`<div class="sbar9"><button class="cb g9 glass" data-back aria-label="Back">${svg('back')}</button><div class="cap g9 glass" role="button" tabindex="0" aria-label="Address"><button class="ib" data-aa aria-label="Page menu">${svg('book')}</button><span class="host ph">Search or enter website</span><button class="ib" data-rl aria-label="Reload">${svg('refresh')}</button><i class="pg"></i></div><button class="cb g9 glass" data-more aria-label="More">${svg('more')}</button></div>`);
  vv.el.append(b); const cap = $('.cap', b);
  $('[data-back]', b).onclick = e => { e.stopPropagation(); HW.tap(); o.back(); };
  $('[data-more]', b).onclick = e => { e.stopPropagation(); HW.tap(); o.more(); };
  $('[data-aa]', b).onclick = e => { e.stopPropagation(); HW.tap(); o.aa ? o.aa() : o.more(); };
  $('[data-rl]', b).onclick = e => { e.stopPropagation(); HW.tap(); o.reload && o.reload(); };
  cap.onclick = () => { HW.tap(); A9.edit(vv, o.url ? o.url() : '', o.go); };
  if (!o.reload) { $('[data-rl]', b).style.visibility = 'hidden'; $('[data-aa]', b).innerHTML = svg('search'); }
  // hide on scroll down, show on scroll up (like Safari)
  let ly = 0; vv.vb.addEventListener('scroll', () => { const y = vv.vb.scrollTop; b.style.transform = y > ly + 6 && y > 80 ? 'translateY(8px) scale(.92)' : y < ly - 6 || y < 80 ? '' : b.style.transform; ly = y; }, { passive: true });
  return { set(t, url) { const s = $('.host', b); s.textContent = t || 'Search or enter website'; s.classList.toggle('ph', !t); s.innerHTML = (url && /^https:/.test(url) ? svg('lock', 'class="lock"') : '') + esc(t || 'Search or enter website'); if (!t) s.classList.add('ph'); },
    progress(p) { cap.classList.toggle('loading', p != null); cap.style.setProperty('--p', (p == null ? 100 : p) + '%'); }, el: b }; };

// ---------- Browser start page ----------
browserHome = function (ctx) { return { title: 'Browser', large: false, render(b, v) { A9.saf(v);
  const go = (x, isLink) => { if (isLink || isURL(x)) openLink(ctx, isLink ? x : toURL(x)); else ctx.push(resultsView(ctx, x)); };
  const draw = () => { const marks = A9.favs(), hist = Store.get('whist', []);
    b.innerHTML = `<div class="h9" style="padding-top:22px">Favourites<button data-add>Add</button></div><div class="fav9">${marks.map(([n, u]) => A9.favTile(n, u)).join('')}</div>
      ${hist.length ? `<div class="h9">Recently read<button data-clr>Clear</button></div><div class="group">${hist.slice(0, 8).map(x => `<button class="row" data-go="${esc(x.u)}"><img src="${esc(fav(x.u))}" alt="" style="width:22px;height:22px;border-radius:6px" onerror="this.style.visibility='hidden'"><span class="tx"><b style="font-weight:500;font-size:15px;white-space:nowrap">${esc(x.u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 56))}</b></span><small style="color:var(--ink3)">${ago(x.t)}</small></button>`).join('')}</div>` : ''}
      <div class="h9">Privacy</div><div class="group"><div class="row"><span class="ic xs" style="background:#34c759">${svg('lock')}</span><span class="tx"><b>Trackers blocked</b><small>Pages open without their scripts, ads and trackers</small></span></div></div>`;
    $$('[data-go]', b).forEach(x => { const i = marks.findIndex(m => m[1] === x.dataset.go); press(x, () => go(x.dataset.go, true), i >= 0 ? async () => { if (await ask('Remove ' + marks[i][0] + '?', '', { ok: 'Remove' })) { marks.splice(i, 1); Store.set('marks', marks); draw(); } } : null); });
    $('[data-add]', b).onclick = async () => { const u = await dialog('Add a favourite', 'Web address', { input: '', cancel: 'Cancel', ok: 'Next', placeholder: 'example.com' }); if (!u) return; const n = await dialog('Name', '', { input: host(toURL(u)).split('.')[0], ok: 'Add', cancel: 'Cancel' }); if (n) { marks.push([n, toURL(u)]); Store.set('marks', marks); draw(); } };
    const c = $('[data-clr]', b); if (c) c.onclick = () => { Store.set('whist', []); draw(); }; };
  if (!v.bar9) v.bar9 = A9.bar(v, { back: () => goBack(), go, more: async () => { const r = await sheet('Browser', [{ t: 'History', icon: 'clock' }, { t: 'Add favourite', icon: 'plus' }, { t: 'Clear history', icon: 'trash' }]); if (r === 0) A9.edit(v, '', go); if (r === 1) $('[data-add]', b).click(); if (r === 2) { Store.set('whist', []); draw(); } } });
  draw(); v.onShow = draw; } }; };

// ---------- live page (Safari-style) ----------
liveView = function (u, ctx) { const nat = !!(NAT && NAT.webOpen); const hist = [u]; let idx = 0, bar = null; const C = () => ctx || makeCtx(v.win);
  const v = { title: host(u), large: false,
    render(b, vv) { A9.saf(vv); vv.el.classList.add('full'); vv.vb.style.overflow = 'hidden'; b.style.height = '100%'; b.style.position = 'relative'; v.b = b;
      bar = A9.bar(vv, { url: () => hist[idx], back: () => { if (!v.onBack()) popView(vv.win) || goHome(); }, reload: () => nat ? NAT.webReload() : load(hist[idx], true), go: (x, isLink) => { const n = isLink || isURL(x) ? (isLink ? x : toURL(x)) : null; if (n) go(n); else C().push(resultsView(C(), x)); }, aa: () => C().push(readerView(C(), hist[idx])), more });
      if (nat) { b.innerHTML = '<div class="natweb" style="position:absolute;left:0;right:0;top:50px;bottom:74px"></div>'; const place = () => { const r = $('.natweb', b).getBoundingClientRect(); NAT.webPlace(Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)); };
        NAT.webOpen(u); bar.set(host(u), u); requestAnimationFrame(place); v.onLeave = () => NAT.webClose(); v.onShow = place; vv.win.onHide = () => NAT.webHide(); return; }
      const onMsg = e => { const f = $('iframe', b); if (f && e.source === f.contentWindow && e.data && e.data.qosnav) { HW.tap(); const n = e.data.qosnav; const yt = (n.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1]; if (yt) return launch('youtube', { play: yt }); go(n); } };
      addEventListener('message', onMsg); v.onLeave = () => removeEventListener('message', onMsg); load(u); },
    onBack() { if (nat) { if (NAT.webCanBack && NAT.webCanBack()) { NAT.webBack(); return true; } return false; } if (idx > 0) { idx--; load(hist[idx]); return true; } return false; } };
  async function more() { const cur = hist[idx]; const r = await sheet(host(cur), [{ t: 'Reader view', icon: 'book' }, { t: 'Forward', icon: 'chev' }, { t: 'Add to Favourites', icon: 'star' }, { t: 'Copy link', icon: 'link' }, { t: 'Share', icon: 'share' }, { t: 'Save to Notes', icon: 'note' }]);
    if (r === 0) C().push(readerView(C(), cur)); if (r === 1) { if (nat) NAT.webFwd(); else if (idx < hist.length - 1) { idx++; load(hist[idx]); } else toast('No next page'); }
    if (r === 2) { const m = A9.favs(); if (!m.some(x => x[1] === cur)) { m.push([host(cur).split('.')[0].replace(/^./, c => c.toUpperCase()), cur]); Store.set('marks', m); } toast('Added to Favourites'); }
    if (r === 3) copy(cur); if (r === 4) shareLink(cur); if (r === 5) { const n = Store.get('notes', []); n.unshift({ id: Date.now(), t: 'Link: ' + host(cur), b: cur, at: Date.now() }); Store.set('notes', n); toast('Saved to Notes'); } }
  const go = n => { if (nat) { NAT.webOpen(n); hist.push(n); idx = hist.length - 1; bar.set(host(n), n); histAdd(n); return; } hist.splice(idx + 1); hist.push(n); idx = hist.length - 1; load(n); histAdd(n); };
  const load = async (x, fresh) => { const b = v.b; if (!b) return; bar && bar.set(host(x), x); v.title = host(x);
    if (EMBED.test(host(x))) { b.innerHTML = `<iframe src="${esc(x)}" sandbox="${SANDBOX}" allow="fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; accelerometer" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff"></iframe>`; bar && bar.progress(60); $('iframe', b).onload = () => bar && bar.progress(null); return; }
    b.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:var(--bg)"><span class="spin"></span></div>`; bar && bar.progress(25);
    try { if (fresh) NET.mem.clear(); let html = await proxyFetch(x); const txt = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (txt.length < 400) { bar && bar.progress(60); try { html = await proxyFetch(x, 'browser'); } catch (e) {} }
      if (!v.b || hist[idx] !== x) return; bar && bar.progress(90);
      if (!/<link[^>]+stylesheet/i.test(html) && !/<style[^>]*>[^<]{15000,}/i.test(html)) { try { const a = READ.readable(html, x); b.innerHTML = `<div style="position:absolute;inset:0;overflow:auto;padding:50px 0 110px"><article class="art" dir="${a.dir || 'auto'}"><p class="src">${esc(a.site)}</p><h1>${esc(a.title)}</h1>${a.html}</article></div>`; $$('.art img', b).forEach(im => im.onerror = () => im.remove()); b.onclick = e => { const l = e.target.closest('[data-u]'); if (l) { e.preventDefault(); HW.tap(); go(l.dataset.u); } }; bar && bar.progress(null); return; } catch (e) {} }
      const f = h(`<iframe sandbox="allow-scripts allow-popups" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff"></iframe>`); f.srcdoc = proxyDoc(html, x, !/<link[^>]+stylesheet/i.test(html)); b.innerHTML = ''; b.append(f); }
    catch (e) { b.innerHTML = ''; const d = h(`<div style="padding-top:90px">${empty('globe', 'Couldn’t open ' + host(x), NET.why(e), 'Try reader view')}</div>`); b.append(d); $('[data-empty]', d).onclick = () => C().push(readerView(C(), x)); }
    bar && bar.progress(null); };
  return v; };

// ---------- Store: App Store layout with a floating tab bar ----------
const A9_SOFT = { w_photopea: ['#e8f7f1', '#0b7a5a'], w_excalidraw: ['#eeeaff', '#4c3fbf'], w_tldraw: ['#f2f2f2', '#111'], w_jspaint: ['#e9f0ff', '#1d4ed8'], w_p5: ['#ffe9ef', '#c0264f'], w_tetris: ['#1b1035', '#ffd23f'], w_slither: ['#13202b', '#7de38b'], w_diep: ['#e6f6ff', '#0077b6'], w_skribbl: ['#e8f1ff', '#2b59c3'], w_wordle: ['#eef7e8', '#3c7a20'], w_win98: ['#d7f3f1', '#007a78'], w_geogebra: ['#f1ecff', '#6a40d8'], w_desmos: ['#eaf6e8', '#2b7a2b'], w_squoosh: ['#fff0f5', '#d6246e'], w_lofi: ['#241a33', '#f6c1ff'], w_coolmath: ['#e9f4ff', '#1f5fae'] };
const A9_STORIES = [['w_photopea', 'App of the day', 'Edit like a pro, free'], ['w_excalidraw', 'Get creative', 'Sketch ideas in seconds'], ['w_tetris', 'Game of the day', 'The classic never gets old'], ['w_geogebra', 'Study smarter', 'Graphs that explain themselves'], ['w_skribbl', 'Play together', 'Draw, guess, laugh'], ['w_win98', 'Throwback', 'A whole PC from 1998'], ['w_lofi', 'Focus', 'Music for deep work']];
function a9Art(id) { const a = APPS[id], [bg, fg] = A9_SOFT[id] || ['#eef1f6', '#333']; return { bg, fg, html: a.web ? `<img src="${esc(logo(a.web).replace('sz=128', 'sz=256'))}" alt="">` : `<span class="ico9" style="background:linear-gradient(160deg,${a.color[0]},${a.color[1]})">${svg(a.icon)}</span>` }; }
storeHome = function (ctx) { return { title: 'Store', large: false, render(b, v) { let tab = 'today'; v.el.classList.add('tab9'); v.el.classList.add('saf');
  const optional = () => ORDER.filter(id => !APPS[id].hidden && !APPS[id].core);
  const row = id => `<div class="row ind tap" data-det="${id}">${iconHTML(id, 'sm')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${esc(APPS[id].desc)}</small></span>${getBtn(id)}</div>`;
  const rank = (ids) => `<div class="rank9">${ids.filter(id => APPS[id]).map((id, i) => `<div class="rr" data-det="${id}"><span class="n">${i + 1}</span>${iconHTML(id, 'sm')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${esc(APPS[id].desc)}</small></span>${getBtn(id)}</div>`).join('')}</div>`;
  const strip = (t, ids) => `<div class="h9">${t}</div><div class="hscroll">${ids.filter(id => APPS[id]).map(id => `<button class="ai" data-det="${id}" style="width:76px;flex:none">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('')}</div>`;
  const story = ([id, kick, title]) => { if (!APPS[id]) return ''; const a = APPS[id], art = a9Art(id); return `<div class="ed9" data-det="${id}" role="button" tabindex="0"><div class="art9" style="background:${art.bg};color:${art.fg}"><span class="kick">${esc(kick)}</span><span class="ttl">${esc(title)}</span><span style="margin-top:70px">${art.html}</span></div><div class="foot9">${iconHTML(id, 'sm')}<span class="tx"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>${getBtn(id)}</div></div>`; };
  const av = () => { const p = Store.get('avatar', ''); return `<button class="me9" data-mine aria-label="Your apps">${p ? `<img src="${p}" alt="">` : svg('person')}</button>`; };
  const head = (kick, title) => `<div class="lt9"><span><small>${esc(kick)}</small><b>${esc(title)}</b></span>${av()}</div>`;
  const isDroid = !!(NAT && NAT.installApk);
  const draw = async () => { const box = b; const day = Math.floor(Date.now() / 864e5);
    $$('.tabs9 [data-t]', v.el).forEach(x => x.classList.toggle('on', x.dataset.t === tab));
    if (tab === 'today') { const s = A9_STORIES.slice(day % A9_STORIES.length).concat(A9_STORIES.slice(0, day % A9_STORIES.length));
      box.innerHTML = `${head(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), 'Today')}${story(s[0])}${story(s[1])}
        ${isDroid ? `<div class="h9">Android apps<button data-t2="android">See all</button></div><div class="group">${DROID.slice(0, 3).map(droidRow).join('')}</div><div style="height:16px"></div>` : ''}
        ${story(s[2])}${strip('Play online', ['w_slither', 'w_diep', 'w_skribbl', 'w_tetris', 'w_wordle', 'w_coolmath', 'w_win98'])}${story(s[3])}${strip('Made for QOS', ['blocks', 'word', 'sudoku', 'today', 'prayer', 'quran', 'radio'])}${story(s[4])}`; }
    else if (tab === 'games') { const g = optional().filter(id => APPS[id].group === 'Games'); box.innerHTML = `${head('Play', 'Games')}${story(['w_tetris', 'Featured', 'Stack it up'])}<div class="h9">Top free games</div>${rank(g.slice(0, 12))}${strip('Online with friends', ['w_skribbl', 'w_slither', 'w_diep', 'w_wordle'])}${strip('Classic puzzles', g.filter(id => !APPS[id].web).slice(0, 10))}<div class="h9">All games</div><div class="group">${g.map(row).join('')}</div>`; }
    else if (tab === 'apps') { const a = optional().filter(id => APPS[id].group !== 'Games'); box.innerHTML = `${head('Discover', 'Apps')}${story(['w_photopea', 'Editors’ choice', 'Photoshop, in your pocket'])}<div class="h9">Top free apps</div>${rank(a.slice(0, 12))}${strip('Create', ['w_photopea', 'w_excalidraw', 'w_tldraw', 'w_jspaint', 'w_p5', 'paint'])}${strip('Study', ['w_geogebra', 'w_desmos', 'w_wikipedia', 'w_archive', 'dict', 'translate'])}${strip('Tools', ['w_squoosh', 'w_gdb', 'w_fast', 'w_ventusky', 'w_calcnet', 'convert'])}<div class="h9">All apps</div><div class="group">${a.map(row).join('')}</div>`; }
    else if (tab === 'android') { if (!isDroid) { box.innerHTML = `${head('Android', 'Android apps')}<div class="netoff">${svg('phone', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Android apps install on phones</b><p>With the QOS Android app, this tab installs real Android apps: Aurora Store (every Google Play app), NewPipe, Telegram, VLC, Firefox and thousands more from F-Droid. Browsers can’t install Android apps, so here you get the web apps instead.</p></div><div class="group" style="opacity:.6;pointer-events:none">${DROID.slice(0, 6).map(droidRow).join('')}</div>`; return; }
      const mine = phoneApps(); box.innerHTML = `${head('F-Droid · Google Play via Aurora', 'Android')}<div class="group">${DROID.map(droidRow).join('')}</div><div class="note">Search finds any of 5,000+ free apps. For Google Play apps, get Aurora Store.</div>
        <div class="h9">On this phone · ${mine.length}</div><div class="group phl">${mine.map(x => `<div class="row tap" data-plaunch="${esc(x.p)}"><span class="ic sm" style="background:none;box-shadow:none"><img data-pic="${esc(x.p)}" alt="" style="width:100%;height:100%"></span><span class="tx"><b>${esc(x.n)}</b><small>${esc(x.p)}</small></span><button class="btn sm" data-pmore="${esc(x.p)}" aria-label="More">${svg('more')}</button></div>`).join('')}</div>`;
      const imgs = $$('[data-pic]', box); let k = 0; const step = () => { for (let n = 0; n < 8 && k < imgs.length; n++, k++) { const im = imgs[k]; if (im.isConnected) im.src = picon(im.dataset.pic); } if (k < imgs.length && box.isConnected) setTimeout(step, 30); }; step(); }
    else if (tab === 'search') { const prev = $('.sbar input', box) ? $('.sbar input', box).value : '';
      if (!$('.sres', box)) { box.innerHTML = `${head('Find', 'Search')}${field('Games, apps and more', prev)}<div class="sres"></div>`; bindField(box, { autofocus: true, onInput: () => { clearTimeout(v._tm); v._tm = setTimeout(searchDraw, 250); } }); }
      searchDraw(); } };
  const searchDraw = async () => { const inp = $('.sbar input', b), res = $('.sres', b); if (!inp || !res) return; const q = inp.value.toLowerCase().trim();
    if (!q) { res.innerHTML = `<div class="h9">Discover</div><div style="display:flex;flex-wrap:wrap;gap:8px;padding:0 16px">${['photo editor', 'games', 'draw', 'math', 'music', 'quran', 'youtube', 'chess'].map(s => `<button class="chip" data-sq="${s}">${svg('search', 'style="width:14px;height:14px"')} ${s}</button>`).join('')}</div>${strip('Suggested', ['w_photopea', 'w_excalidraw', 'youtube', 'w_tetris', 'today', 'w_geogebra'])}`; return; }
    const hits = optional().filter(id => (APPS[id].name + ' ' + APPS[id].desc + ' ' + APPS[id].group).toLowerCase().includes(q));
    res.innerHTML = `${hits.length ? `<div class="lab">Apps</div><div class="group">${hits.map(row).join('')}</div>` : ''}${isDroid ? '<div class="lab">Android apps</div><div class="group fd"><div class="row"><span class="spin"></span><span class="tx"><small>Searching F-Droid…</small></span></div></div>' : ''}${!hits.length && !isDroid ? empty('search', 'No apps found', 'Try another word.') : ''}`;
    if (isDroid) { const my = q; try { const r = await NET.json('https://search.f-droid.org/api/search_apps?q=' + encodeURIComponent(q), { ttl: 300000 }); if (my !== ($('.sbar input', b) || {}).value.toLowerCase().trim()) return;
      const list = (r.apps || []).slice(0, 15).map(a => { const p = (a.url.match(/packages\/([^/?#]+)/) || [])[1]; if (p && a.icon) DICON[p] = a.icon; return [p, a.name, a.summary]; }).filter(x => x[0]); const g = $('.fd', res); if (g) g.innerHTML = list.length ? list.map(droidRow).join('') : '<div class="row"><span class="tx"><small>Nothing on F-Droid</small></span></div>'; } catch (e) { const g = $('.fd', res); if (g) g.innerHTML = `<div class="row"><span class="tx"><small>${esc(NET.why(e))}</small></span></div>`; } } };
  const tabs = h(`<div class="tabs9"><div class="tb g9 glass">${[['today', 'today', 'Today'], ['games', 'game', 'Games'], ['apps', 'grid', 'Apps'], ['android', 'phone', 'Android']].map(([k, ic, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${svg(ic)}<span>${n}</span></button>`).join('')}</div><button class="sr g9 glass" data-t="search" aria-label="Search">${svg('search')}</button></div>`);
  v.el.append(tabs); A9.saf(v);
  const setTab = t => { if (t === tab && t !== 'search') { v.vb.scrollTo({ top: 0, behavior: 'smooth' }); return; } tab = t; HW.tap(); v.vb.scrollTop = 0; draw(); };
  $$('[data-t]', tabs).forEach(x => x.onclick = () => setTab(x.dataset.t));
  b.addEventListener('click', e => { const g = e.target.closest('[data-get]'), d = e.target.closest('[data-det]'), dg = e.target.closest('[data-dget]'), dop = e.target.closest('[data-dopen]'), dd = e.target.closest('[data-ddet]'), pl = e.target.closest('[data-plaunch]'), pm = e.target.closest('[data-pmore]'), t2 = e.target.closest('[data-t2]'), sq = e.target.closest('[data-sq]'), mine = e.target.closest('[data-mine]');
    if (t2) return setTab(t2.dataset.t2); if (sq) { const i = $('.sbar input', b); i.value = sq.dataset.sq; searchDraw(); return; }
    if (mine) { HW.tap(); ctx.push({ title: 'Your apps', render(bb, vv) { const draw2 = () => { const list = optional().filter(id => installed(id)); bb.innerHTML = list.length ? `<div class="group">${list.map(row).join('')}</div><div class="note">Built-in apps can’t be removed. Everything else can.</div>` : empty('bag', 'Nothing installed yet', 'Get apps from Today, Games or Apps.'); }; draw2(); vv.onShow = draw2; bb.addEventListener('click', e2 => { const g2 = e2.target.closest('[data-get]'), d2 = e2.target.closest('[data-det]'); if (g2) { e2.stopPropagation(); install(g2.dataset.get, g2); return; } if (d2) ctx.push(storeDetail(ctx, d2.dataset.det)); }); } }); return; }
    if (g) { e.stopPropagation(); HW.tap(); install(g.dataset.get, g); return; } if (dg) { e.stopPropagation(); HW.tap(); droidInstall(dg.dataset.dget); return; } if (dop) { e.stopPropagation(); NAT.launch(dop.dataset.dopen); return; }
    if (pm) { e.stopPropagation(); const p = pm.dataset.pmore, x = phoneApps().find(a => a.p === p) || { n: p }; sheet(x.n, [{ t: 'Open', icon: 'chev' }, { t: 'Add to QOS home screen', icon: 'plus' }, { t: 'App info', icon: 'info' }, { t: 'Uninstall', icon: 'trash', danger: true }]).then(r => { if (r === 0) NAT.launch(p); if (r === 1) addPhoneApp(p, x.n); if (r === 2) NAT.info(p); if (r === 3) NAT.uninstall(p); }); return; }
    if (pl) { HW.tap(); NAT.launch(pl.dataset.plaunch); return; }
    if (dd) { HW.tap(); const p = dd.dataset.ddet, x = DROID.find(y => y[0] === p), n = x ? x[1] : $('b', dd).textContent, ds = x ? x[2] : ($('small', dd) || {}).textContent; ctx.push(droidDetail(ctx, p, n, ds)); return; }
    if (d) { HW.tap(); ctx.push(storeDetail(ctx, d.dataset.det)); } });
  const on = e => { $$('[data-dbtn]', b).forEach(s => { if (e.detail === '*' || s.dataset.dbtn === e.detail) s.innerHTML = droidBtn(s.dataset.dbtn); }); if (e.detail === '*' && tab === 'android') draw(); };
  document.addEventListener('qos-dl', on); v.onLeave = () => document.removeEventListener('qos-dl', on);
  draw(); v.onShow = () => { if (tab !== 'search') draw(); }; } }; };

// ---------- Settings: iOS layout, search, coloured icons ----------
settingsHome = function (ctx) { return { title: 'Settings', render(b, v) { b.classList.add('set9');
  const tog = (k, on) => `<button class="toggle ${on ? 'on' : ''}" data-tog="${k}" aria-pressed="${on}" aria-label="${k}"></button>`, chev = svg('chev', 'class="chev"');
  const ic = (name, col) => `<span class="ic xs" style="background:${col}">${svg(name)}</span>`;
  const goRow = (k, icon, col, t, sub) => `<button class="row" data-go="${k}" data-s="${esc((t + ' ' + (sub || '')).toLowerCase())}">${ic(icon, col)}<span class="tx"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${chev}</button>`;
  let q = '';
  const draw = () => { const used = Store.bytes(), av = Store.get('avatar', '');
    b.innerHTML = `${field('Search', q)}
      <button class="group row tap" data-go="me" data-s="profile name birthday photo ${esc((S.user + ' ' + S.last).toLowerCase())}" style="margin-bottom:6px;width:calc(100% - 32px);min-height:76px"><span class="avatar" style="width:58px;height:58px;margin:0">${av ? `<img src="${av}" alt="">` : svg('person')}</span><span class="tx"><b style="font-size:20px">${esc([S.user, S.last].filter(Boolean).join(' ') || 'Your name')}</b><small>Profile, birthday, photo</small></span>${chev}</button>
      <div class="lab">Connections</div><div class="group">${goRow('privacy', 'wifi', '#34c759', 'Internet services', S.net ? 'On' : 'Off · QOS is offline')}${goRow('yt', 'yt', '#ff3b30', 'YouTube API key', S.ytKey ? 'Added' : 'Optional')}${goRow('test', 'refresh', '#8e8e93', 'Test connection')}</div>
      <div class="lab">Display &amp; Brightness</div><div class="group"><div class="row" data-s="appearance theme dark light auto classic">${ic('moon', '#007aff')}<span class="tx"><b>Appearance</b></span></div><div style="padding:0 12px 12px" data-s="appearance theme dark light auto classic"><div class="seg" style="margin:0">${[['auto', 'Auto'], ['paper', 'Light'], ['night', 'Dark'], ['bit', 'Classic']].map(([k, n]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="row" data-s="accent colour color tint">${ic('brush', '#ff9500')}<span class="tx"><b>Accent</b></span><span class="end">${['#0a84ff', '#ff5b1f', '#30d158', '#bf5af2', '#ff375f', '#64d2ff'].map(c => `<button data-acc="${c}" aria-label="Colour" style="width:24px;height:24px;border-radius:50%;background:${c};box-shadow:${S.accent === c ? '0 0 0 2px var(--surface),0 0 0 4px ' + c : 'none'}"></button>`).join('')}</span></div>
        <div class="row" style="overflow-x:auto" data-s="wallpaper background photo">${ic('photo', '#5ac8fa')}<span class="tx" style="flex:none"><b>Wallpaper</b></span><span class="end" style="gap:6px">${WALLS.map((w, i) => `<button data-wall="${i}" aria-label="Wallpaper ${i + 1}" style="flex:none;width:24px;height:42px;border-radius:6px;background:${w};box-shadow:${S.wall === i ? '0 0 0 2px var(--accent)' : 'inset 0 0 0 1px var(--line)'}"></button>`).join('')}</span></div>
        <div class="row" data-s="text size font zoom larger">${ic('book', '#007aff')}<span class="tx"><b>Text size</b><small class="num" data-zv>${Math.round(S.zoom * 100)}%</small></span><input type="range" min="0.85" max="1.3" step="0.05" value="${S.zoom}" data-z style="width:42%;accent-color:var(--accent)"></div>
        <div class="row" data-s="reduce motion animation accessibility">${ic('wave', '#5856d6')}<span class="tx"><b>Reduce motion</b></span>${tog('reduce', S.reduce)}</div></div>
      <div class="lab">Sounds &amp; Haptics</div><div class="group"><div class="row" data-s="sounds sound volume">${ic('vol', '#ff2d55')}<span class="tx"><b>Sounds</b></span>${tog('sound', S.sound)}</div><div class="row" data-s="vibration haptics">${ic('vib', '#ff2d55')}<span class="tx"><b>Vibration</b></span>${tog('haptics', S.haptics)}</div><div class="row" data-s="notifications alerts">${ic('bell', '#ff3b30')}<span class="tx"><b>Notifications</b></span>${tog('notif', S.notif)}</div></div>
      <div class="lab">General</div><div class="group">${goRow('region', 'globe', '#007aff', 'Language &amp; Region', esc(S.country) + ' · ' + (S.celsius ? '°C' : '°F') + ' · ' + (S.clock24 ? '24-hour' : '12-hour'))}${goRow('loc', 'pin', '#34c759', 'Location', esc(LOC.get().name))}${goRow('pin', 'lock', '#8e8e93', 'Passcode', S.pin ? 'On' : 'Off')}<button class="row" data-go="lock" data-s="lock now screen">${ic('lock', '#1c1c1e')}<span class="tx"><b>Lock now</b></span></button></div>
      ${NAT ? `<div class="lab">This phone</div><div class="group">${[['home', 'home', '#007aff', 'Make QOS your home screen'], ['wifi', 'wifi', '#007aff', 'Wi-Fi'], ['bluetooth', 'bt', '#007aff', 'Bluetooth'], ['display', 'sun', '#ff9500', 'Display'], ['all', 'gear', '#8e8e93', 'All phone settings']].map(([k, i, c, n]) => `<button class="row" data-nat="${k}" data-s="${esc(n.toLowerCase())}">${ic(i, c)}<span class="tx"><b>${n}</b></span>${chev}</button>`).join('')}</div>` : `<div class="lab">Install</div><div class="group">${goRow('install', 'down', '#007aff', 'Add QOS to your home screen', 'Full screen, own icon, works offline')}</div>`}
      <div class="lab">Privacy &amp; Storage</div><div class="group">${goRow('privacy', 'lock', '#007aff', 'Privacy &amp; Internet', 'What goes online, your data')}<div class="row" data-s="storage used space">${ic('folder', '#8e8e93')}<span class="tx"><b>Storage used</b></span><span class="end num">${(used / 1024).toFixed(0)} KB</span></div><button class="row" data-go="clearcache" data-s="clear web data history cache">${ic('trash', '#ff9500')}<span class="tx"><b>Clear web data</b><small>Search history, feed, cache</small></span></button><button class="row" data-go="reset" data-s="erase reset qos delete everything">${ic('trash', '#ff3b30')}<span class="tx"><b style="color:var(--bad)">Erase QOS</b><small>Delete everything and set up again</small></span></button></div>
      <div class="lab">About</div><div class="group"><div class="row" data-s="about version qos">${ic('info', '#8e8e93')}<span class="tx"><b>QOS ${QOS_V}</b><small>© 2026 Zaid. All rights reserved.</small></span></div>${goRow('terms', 'note', '#8e8e93', 'Terms &amp; Conditions', 'Agreed ' + fmtDate(S.termsAt))}${goRow('credits', 'photo', '#8e8e93', 'Wallpaper photos', 'Wikimedia Commons')}</div><div class="nohit" style="display:none">${empty('search', 'No results', 'Try another word.')}</div><div style="height:30px"></div>`;
    const filter = () => { const qq = q.toLowerCase().trim(); let any = false; $$('[data-s]', b).forEach(r => { const hit = !qq || r.dataset.s.includes(qq); r.classList.toggle('hit-none', !hit); if (hit) any = true; });
      $$('.group', b).forEach(g => { const vis = [...g.querySelectorAll('[data-s]')].some(r => !r.classList.contains('hit-none')) || (g.matches('[data-s]') && !g.classList.contains('hit-none')); g.classList.toggle('hit-none', !!qq && !vis); const l = g.previousElementSibling; if (l && l.classList.contains('lab')) l.classList.toggle('hit-none', !!qq && !vis); });
      $('.nohit', b).style.display = any ? 'none' : 'block'; };
    bindField(b, { onInput: x => { q = x; filter(); } }); filter();
    $$('[data-tog]', b).forEach(t => t.onclick = () => { S[t.dataset.tog] = !S[t.dataset.tog]; save(); HW.tap(); if (t.dataset.tog === 'notif' && S.notif && window.Notification && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); draw(); });
    $$('[data-theme]', b).forEach(t => t.onclick = () => { S.theme = t.dataset.theme; save(); applyTheme(); buildHome(); draw(); });
    $$('[data-acc]', b).forEach(t => t.onclick = () => { S.accent = t.dataset.acc; save(); applyTheme(); draw(); });
    $$('[data-wall]', b).forEach(t => t.onclick = () => { S.wall = +t.dataset.wall; save(); applyWall(); draw(); });
    $('[data-z]', b).oninput = e => { S.zoom = +e.target.value; $('[data-zv]', b).textContent = Math.round(S.zoom * 100) + '%'; applyZoom(); save(); };
    $$('[data-nat]', b).forEach(t => t.onclick = () => NAT.settings(t.dataset.nat));
    $$('[data-go]', b).forEach(t => t.onclick = async () => { const g = t.dataset.go; HW.tap();
      if (g === 'me') ctx.push(profileView()); if (g === 'privacy') ctx.push(privacyView(ctx)); if (g === 'terms') ctx.push(termsView()); if (g === 'region') ctx.push(regionView()); if (g === 'test') ctx.push(testView());
      if (g === 'credits') alertBox('Wallpaper photos', WP_CREDITS.join(' · ') + '. From Wikimedia Commons, cropped. CC BY / CC BY-SA licences.');
      if (g === 'loc') { const r = await sheet('Location', [{ t: 'Use my exact location', icon: 'pin' }, ...PLACES.map(c => c[0])]); if (r === 0) { const l = await LOC.here(); toast(l.name === 'My location' ? 'Location found' : 'Location isn’t available here'); } else if (r > 0) { const c = PLACES[r - 1]; Store.set('loc', { name: c[0], lat: c[1], lon: c[2] }); } Store.del('wxw'); draw(); buildHome(); }
      if (g === 'pin') { if (S.pin) { if (await ask('Turn off passcode?', '', { ok: 'Turn off' })) { S.pin = ''; save(); draw(); } } else { const p = await dialog('New passcode', '4 digits', { input: '', ok: 'Next', cancel: 'Cancel', placeholder: '••••' }); if (p && /^\d{4}$/.test(p)) { const p2 = await dialog('Type it again', '', { input: '', ok: 'Save', cancel: 'Cancel' }); if (p2 === p) { S.pin = p; save(); toast('Passcode on'); draw(); } else toast('Didn’t match'); } else if (p) toast('Use exactly 4 digits'); } }
      if (g === 'lock') lockScreen();
      if (g === 'yt') { const k = await dialog('YouTube API key', 'Optional. Free from Google Cloud Console → YouTube Data API v3 → Credentials. Leave empty to remove.', { input: S.ytKey, ok: 'Save', cancel: 'Cancel', placeholder: 'AIza…' }); if (k != null) { S.ytKey = k.trim(); save(); NET.mem.clear(); draw(); } }
      if (g === 'install') { if (window.installEvt) installEvt.prompt(); else alertBox('Add to home screen', /iPhone|iPad/.test(navigator.userAgent) ? 'In Safari: Share → Add to Home Screen.' : 'In Chrome: ⋮ menu → Install app.'); }
      if (g === 'clearcache') { ['shist', 'whist', 'daily', 'wcache'].forEach(k => Store.del(k)); NET.mem.clear(); toast('Cleared'); draw(); }
      if (g === 'reset') { if (await ask('Erase QOS?', 'Everything on this device will be deleted: profile, notes, contacts, settings, scores. QOS will set up again.', { ok: 'Erase', danger: true })) { try { Object.keys(localStorage).filter(k => k.startsWith('qos6.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); } } }); };
  draw(); v.onShow = draw; } }; };
