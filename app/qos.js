// QOS 7 · core · © 2026 Zaid. All rights reserved.
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const NAT = window.QOSNative || null;
const IN_CLAUDE = /claude|anthropic/.test(location.hostname);
const isAR = s => /[؀-ۿ]/.test(s || '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtTime = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return isNaN(m) ? '' : m < 1 ? 'now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; };

// ---------- storage ----------
const Store = (() => { const P = 'qos6.', mem = {}; let ok = false; try { localStorage.setItem(P + 't', '1'); ok = true; } catch (e) {}
  return { get(k, d) { try { const v = ok ? localStorage.getItem(P + k) : mem[k]; return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { const s = JSON.stringify(v); ok ? localStorage.setItem(P + k, s) : mem[k] = s; return true; } catch (e) { toast('Storage is full'); return false; } },
    del(k) { try { ok ? localStorage.removeItem(P + k) : delete mem[k]; } catch (e) {} },
    bytes() { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += (localStorage.getItem(k) || '').length; } } catch (e) {} return n; },
    old(k, d) { try { const v = localStorage.getItem('qosm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } } }; })();
const DEF = { user: '', theme: 'auto', accent: '#ff5b1f', wall: 0, sound: true, haptics: true, pin: '', installed: ['web', 'youtube', 'news', 'today', 'weather', 'store'], dock: ['phone', 'web', 'youtube', 'camera'], order: [], ytKey: '', setup: false, celsius: true, color: false };
const S = Object.assign({}, DEF, Store.get('S', {}));
const save = () => Store.set('S', S);
if (!Store.get('S', null)) { const o = Store.old('S', null); if (o && o.user) { S.user = o.user; S.setup = true; } }

// ---------- sound + haptics ----------
const HW = (() => { let ac; const ctx = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
  const tone = (f = 600, d = .05, v = .05, type = 'sine') => { if (!S.sound) return; try { const c = ctx(), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + d + .02); } catch (e) {} };
  return { tone, tap() { if (S.haptics && navigator.vibrate) navigator.vibrate(6); tone(1800, .012, .02, 'square'); }, buzz(p = 30) { if (S.haptics && navigator.vibrate) navigator.vibrate(p); },
    chime() { tone(880, .12, .05); setTimeout(() => tone(1320, .18, .05), 110); }, bat: null }; })();
if (navigator.getBattery) navigator.getBattery().then(b => { HW.bat = b; b.onlevelchange = b.onchargingchange = () => drawSB(); drawSB(); }).catch(() => {});

// ---------- icons (24×24 line glyphs, original) ----------
const G = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.2" r="1.1" fill="currentColor"/>',
  bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>', moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', vib: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/>',
  torch: '<path d="M8 3h8v4l-2 3v11h-4V10L8 7z"/><path d="M12 13v2"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>', yt: '<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="M10 9v6l5-3z" fill="currentColor"/>',
  news: '<rect x="3" y="4" width="15" height="16" rx="2"/><path d="M18 8h3v10a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/>', today: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="2.2"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10zM12 3v4M20.5 9.5 16 10M17 19l-2.5-4.5M7 19l2.5-4.5M3.5 9.5 8 10"/>', cloud: '<path d="M7 18a5 5 0 1 1 1.2-9.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 18 18z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', radio: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8l10-5"/><circle cx="8.5" cy="14" r="2.5"/><path d="M14 12.5h4M14 15.5h4"/>',
  lang: '<path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8M13 21l4-9 4 9M14.5 18h5"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  chart: '<path d="M3 20h18M5 16l4-5 4 3 6-8"/><path d="M15 6h4v4"/>', crescent: '<path d="M16 3.5A9 9 0 1 0 20.5 16 7 7 0 0 1 16 3.5z"/><path d="M18 6.5l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="currentColor"/>',
  quran: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 11h8M8 15h8M8 19h5"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8" y="6" width="8" height="3.5" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" stroke-width="2.6"/>',
  camera: '<path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.8"/>', photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M3.5 17l5-5 4 4 3-3 5 5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>',
  brush: '<path d="M14 4l6 6-8.5 8.5a3 3 0 0 1-4.2 0l-1.8-1.8a3 3 0 0 1 0-4.2z"/><path d="M4 20c1-3 2.5-3.5 4-2"/>', music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M12 15h5"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>', bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5l1.6 2.3 2.8-.5.8 2.7 2.6 1.2-.8 2.7 1.7 2.2-2.2 1.7.3 2.8-2.8.4-1.3 2.5L12 19.5l-2.5 1.1-1.3-2.5-2.8-.4.3-2.8L3.5 13.2l1.7-2.2-.8-2.7L7 7.1l.8-2.7 2.8.5z"/>',
  game: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M15.5 11.5h.01M18 13.5h.01" stroke-width="2.4"/>', blocks: '<path d="M3 13h6v6H3zM9 13h6v6H9zM9 7h6v6H9zM15 13h6v6h-6z"/>',
  bird: '<path d="M4 13c2-5 9-7 13-4l3-1-1.5 3c0 4-4 7-9 7-3 0-5-2-5.5-5z"/><circle cx="15" cy="10.5" r=".8" fill="currentColor"/>', brick: '<path d="M3 5h8v4H3zM13 5h8v4h-8zM7 11h8v4H7zM10 20h4M12 17v.01" stroke-width="2"/>',
  pong: '<path d="M4 5v6M20 13v6"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>', run: '<circle cx="14" cy="4.5" r="1.8"/><path d="M7 21l3.5-5 3 2 1-6 3 3h3M9 9l3-2 3 1"/>',
  alien: '<path d="M6 8h12v6H6zM4 11h2M18 11h2M8 14l-2 3M16 14l2 3M9 5l1 3M15 5l-1 3"/><path d="M9 11h.01M15 11h.01" stroke-width="2.6"/>', sudoku: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  ttt: '<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><path d="M4.5 4.5l3 3M7.5 4.5l-3 3"/><circle cx="18" cy="18" r="1.6"/>', cards: '<rect x="3" y="6" width="9" height="13" rx="2"/><rect x="12" y="4" width="9" height="13" rx="2"/>',
  word: '<rect x="2.5" y="8" width="5.5" height="8" rx="1"/><rect x="9.25" y="8" width="5.5" height="8" rx="1"/><rect x="16" y="8" width="5.5" height="8" rx="1"/>', simon: '<path d="M12 3a9 9 0 0 1 9 9h-6a3 3 0 0 0-3-3zM21 12a9 9 0 0 1-9 9v-6a3 3 0 0 0 3-3zM12 21a9 9 0 0 1-9-9h6a3 3 0 0 0 3 3zM3 12a9 9 0 0 1 9-9v6a3 3 0 0 0-3 3z"/>',
  snake: '<path d="M4 18h9a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h9"/><circle cx="18" cy="6" r="1.2" fill="currentColor"/>', n2048: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>',
  mine: '<circle cx="12" cy="13" r="6"/><path d="M12 3v4M12 19v2M4 13H2M22 13h-2M6.3 7.3 5 6M17.7 7.3 19 6"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01" stroke-width="2.8"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', down: '<path d="M12 4v13M6 11l6 6 6-6M5 21h14"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', out: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
};
const svg = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${G[n] || G.grid}</svg>`;

// ---------- app registry ----------
const APPS = {}, ORDER = [];
function app(def) { APPS[def.id] = Object.assign({ cat: 'Apps', color: ['#666', '#333'], icon: 'grid', desc: '', core: false }, def); ORDER.push(def.id); }
const iconHTML = (id, cls = '') => { const a = APPS[id] || {}; return `<span class="ic ${cls}" style="background:linear-gradient(160deg,${a.color[0]},${a.color[1]})">${svg(a.icon)}</span>`; };
const installed = id => APPS[id] && (APPS[id].core || S.installed.includes(id));
const homeApps = () => { const all = ORDER.filter(id => installed(id) && !APPS[id].hidden && !S.dock.includes(id)); const o = S.order.filter(id => all.includes(id)); return [...o, ...all.filter(id => !o.includes(id))]; };

// ---------- overlays: toast, banner, sheet, dialog ----------
let osEl;
function toast(msg, ms = 1800) { $$('.toast', osEl).forEach(t => t.remove()); const t = h(`<div class="toast" role="status">${esc(msg)}</div>`); osEl.append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, ms); }
const NOTIF = Store.get('notifs', []);
function notify(o) { NOTIF.unshift(Object.assign({ t: Date.now() }, o)); NOTIF.length = Math.min(NOTIF.length, 40); Store.set('notifs', NOTIF); HW.chime();
  $$('.banner', osEl).forEach(b => b.remove()); const b = h(`<button class="banner">${iconHTML(o.app, 'sm')}<span class="tx"><b>${esc(o.title)}</b>${o.body ? `<small>${esc(o.body)}</small>` : ''}</span><small style="color:var(--ink2)">now</small></button>`);
  osEl.append(b); const kill = () => { b.classList.add('out'); setTimeout(() => b.remove(), 300); }; b.onclick = () => { kill(); if (o.open || o.app) launch(o.open || o.app, o.arg); }; setTimeout(kill, 4200); }
function overlay(node, { onClose } = {}) { const sc = h('<div class="scrim"></div>'); osEl.append(sc, node); let done = false;
  const close = (v) => { if (done) return; done = true; sc.classList.add('out'); node.classList.add('out'); setTimeout(() => { sc.remove(); node.remove(); }, 260); onClose && onClose(v); };
  const t0 = Date.now(); sc.onclick = () => { if (Date.now() - t0 > 450) close(null); }
  node.addEventListener('click', e => { if (Date.now() - t0 < 450) { e.stopPropagation(); e.preventDefault(); } }, true); OVL.push(close); return close; }
const OVL = []; const closeTop = () => { const c = OVL.pop(); if (c) { c(null); return true; } return false; };
function sheet(title, opts, sub = '') { return new Promise(res => { const n = h(`<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="grab"></div>${title ? `<div class="st">${esc(title)}</div>` : ''}${sub ? `<div class="sm">${esc(sub)}</div>` : ''}<div class="opts">${opts.map((o, i) => { o = typeof o === 'string' ? { t: o } : o; return `<button class="opt ${o.danger ? 'danger' : ''}" data-i="${i}">${o.icon ? svg(o.icon) : ''}${esc(o.t)}</button>`; }).join('')}<button class="opt" data-i="-1" style="justify-content:center;color:var(--ink2)">Cancel</button></div></div>`);
  const close = overlay(n, { onClose: v => res(v == null ? -1 : v) }); n.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { HW.tap(); OVL.pop(); close(+b.dataset.i); } };
  let y0 = null; n.addEventListener('pointerdown', e => { if (e.target.closest('.opts') && n.querySelector('.opts').scrollTop > 0) return; y0 = e.clientY; }); n.addEventListener('pointermove', e => { if (y0 != null) { const d = Math.max(0, e.clientY - y0); n.style.transform = `translateY(${d}px)`; } });
  n.addEventListener('pointerup', e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; if (d > 80) { OVL.pop(); close(-1); } else n.style.transform = ''; }); }); }
function dialog(title, text = '', { ok = 'OK', cancel = null, input = null, danger = false, placeholder = '' } = {}) { return new Promise(res => {
  const n = h(`<div class="dlg" role="alertdialog"><b>${esc(title)}</b>${text ? `<p>${esc(text)}</p>` : ''}${input != null ? `<input class="field" value="${esc(input)}" placeholder="${esc(placeholder)}">` : ''}<div class="acts">${cancel ? `<button class="btn" data-c>${esc(cancel)}</button>` : ''}<button class="btn pri" data-o style="${danger ? 'background:var(--bad)' : ''}">${esc(ok)}</button></div></div>`);
  const close = overlay(n, { onClose: v => res(v) }); const inp = $('input', n); if (inp) { setTimeout(() => { inp.focus(); inp.select(); }, 60); inp.onkeydown = e => { if (e.key === 'Enter') $('[data-o]', n).click(); }; }
  $('[data-o]', n).onclick = () => { HW.tap(); OVL.pop(); close(inp ? inp.value : true); }; const c = $('[data-c]', n); if (c) c.onclick = () => { OVL.pop(); close(inp ? null : false); }; }); }
const ask = (t, x, o = {}) => dialog(t, x, Object.assign({ cancel: 'Cancel' }, o));
const alertBox = (t, x) => dialog(t, x);

// ---------- press helper (tap + long press, no ghost clicks) ----------
function press(el, tap, long) { let tm = null, fired = false, x0, y0;
  el.addEventListener('pointerdown', e => { fired = false; x0 = e.clientX; y0 = e.clientY; el.classList.add('press'); if (long) tm = setTimeout(() => { fired = true; el.classList.remove('press'); HW.buzz(18); long(e); }, 480); });
  el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10) { clearTimeout(tm); el.classList.remove('press'); } });
  const end = () => { clearTimeout(tm); el.classList.remove('press'); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', end);
  el.addEventListener('click', e => { if (fired) { e.preventDefault(); return; } HW.tap(); tap(e); }); el.addEventListener('contextmenu', e => e.preventDefault()); }

// ---------- window manager ----------
const WM = { wins: {}, cur: null, rect: null };
function viewHTML(v, depth) { return `<div class="view"><div class="vh ${v.large === false ? 'solo' : ''}">${depth > 0 || v.back !== false ? `<button class="vbtn" data-back aria-label="Back">${svg('back')}<span>${esc(depth > 0 ? (v.backLabel || '') : '')}</span></button>` : '<span style="width:38px"></span>'}<span class="t">${esc(v.title || '')}</span><span class="acts" style="display:flex;gap:2px">${(v.actions || []).map((a, i) => `<button class="vbtn ${a.solid ? 'solid' : ''}" data-a="${i}" aria-label="${esc(a.label || a.icon)}">${a.icon ? svg(a.icon) : esc(a.label)}</button>`).join('')}</span></div><div class="pbar"><i></i></div><div class="vb">${v.large === false ? '' : `<div class="lt">${esc(v.title || '')}</div>`}<div class="vc"></div></div></div>`; }
function mountView(w, v, animate) { const depth = w.stack.length; const el = h(viewHTML(v, depth)); v.el = el; v.body = $('.vc', el); v.vb = $('.vb', el); v.win = w;
  v.setTitle = t => { v.title = t; $('.vh .t', el).textContent = t; const lt = $('.lt', el); if (lt) lt.textContent = t; };
  v.setActions = acts => { v.actions = acts; const box = $('.acts', el); box.innerHTML = acts.map((a, i) => `<button class="vbtn ${a.solid ? 'solid' : ''}" data-a="${i}" aria-label="${esc(a.label || a.icon)}">${a.icon ? svg(a.icon) : esc(a.label)}</button>`).join(''); bindActs(); };
  v.progress = p => { const i = $('.pbar i', el); i.style.opacity = p == null ? 0 : 1; i.style.width = (p == null ? 100 : p) + '%'; if (p == null) setTimeout(() => { i.style.width = '0'; }, 300); };
  const bindActs = () => $$('.acts [data-a]', el).forEach(b => press(b, () => v.actions[b.dataset.a].fn(b)));
  bindActs(); $('[data-back]', el) && press($('[data-back]', el), () => goBack());
  const head = $('.vh', el); v.vb.addEventListener('scroll', () => head.classList.toggle('scrolled', v.vb.scrollTop > 30), { passive: true });
  const prev = w.stack[w.stack.length - 1]; w.stack.push(v); $('.views', w.el).append(el);
  if (prev && animate) { el.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('enter'); prev.el.classList.add('under'); })); } else if (prev) prev.el.classList.add('under');
  try { v.render && v.render(v.body, v); } catch (e) { console.error(e); v.body.innerHTML = `<div class="empty">${svg('info')}<b>Something went wrong</b><span>${esc(e.message)}</span></div>`; }
  return v; }
function makeCtx(w) { return { id: w.id, win: w, data: w.data, push: v => mountView(w, v, true), replace: v => { const old = w.stack.pop(); old && old.el.remove(); return mountView(w, v, false); }, pop: () => popView(w), top: () => w.stack[w.stack.length - 1], close: () => closeApp(w.id) }; }
function popView(w) { if (w.stack.length < 2) return false; const v = w.stack.pop(); v.onLeave && v.onLeave(); const p = w.stack[w.stack.length - 1]; v.el.classList.add('enter'); p.el.classList.remove('under'); p.onShow && p.onShow(); setTimeout(() => v.el.remove(), 380); return true; }
async function launch(id, arg, fromEl) {
  const a = APPS[id]; if (!a) return; closeCC(); while (closeTop());
  if (!installed(id) && !a.hidden) { S.installed.push(id); save(); buildHome(); }
  const prev = WM.cur && WM.wins[WM.cur]; if (prev && prev.id !== id) { prev.el.classList.add('hide'); prev.hidden = true; APPS[prev.id].hide && APPS[prev.id].hide(makeCtx(prev)); }
  let w = WM.wins[id];
  const r = fromEl ? fromEl.getBoundingClientRect() : null, o = osEl.getBoundingClientRect();
  const from = r ? `translate(${r.left + r.width / 2 - o.left - o.width / 2}px,${r.top + r.height / 2 - o.top - o.height / 2}px) scale(${r.width / o.width})` : 'scale(.9)';
  if (w) { w.el.classList.remove('hide'); w.hidden = false; WM.cur = id; a.show && a.show(makeCtx(w), arg); if (arg != null && a.reopen) a.reopen(makeCtx(w), arg); }
  else { w = { id, data: {}, stack: [] }; w.el = h(`<section class="win" aria-label="${esc(a.name)}"><div class="views"></div><div class="wbar"><i></i></div></section>`); WM.wins[id] = w; WM.cur = id; osEl.append(w.el); bindBar(w);
    const ctx = makeCtx(w); try { a.open(ctx, arg); } catch (e) { console.error(e); mountView(w, { title: a.name, render: b => b.innerHTML = `<div class="empty">${svg('info')}<b>${esc(a.name)} couldn’t start</b><span>${esc(e.message)}</span></div>` }); } }
  w.el.style.setProperty('--from', from); w.el.classList.remove('opening', 'closing'); void w.el.offsetWidth; w.el.classList.add('opening'); WM.rect = from;
  $('#home').classList.add('away'); drawSB(); RECENT.unshift(id); RECENT.splice(0, RECENT.length, ...new Set(RECENT)); }
const RECENT = [];
function goHome() { while (closeTop()); closeCC(); const w = WM.cur && WM.wins[WM.cur]; if (w) { const a = APPS[w.id]; a.hide && a.hide(makeCtx(w)); w.el.classList.remove('opening'); w.el.classList.add('closing'); const el = w.el; setTimeout(() => { if (WM.cur !== w.id) el.classList.add('hide'); el.classList.remove('closing'); }, 300); w.hidden = true; }
  WM.cur = null; $('#home').classList.remove('away'); drawSB(); }
function closeApp(id) { const w = WM.wins[id]; if (!w) return; const a = APPS[id]; w.stack.forEach(v => v.onLeave && v.onLeave()); a.close && a.close(makeCtx(w)); if (WM.cur === id) goHome(); setTimeout(() => w.el.remove(), 320); delete WM.wins[id]; }
function goBack() { if (closeTop()) return; if ($('#cc')) return closeCC(); const w = WM.cur && WM.wins[WM.cur]; if (!w) return; const v = w.stack[w.stack.length - 1]; if (v && v.onBack && v.onBack() === true) return; if (!popView(w)) goHome(); }
function bindBar(w) { const bar = $('.wbar', w.el); let y0 = null; bar.onpointerdown = e => { y0 = e.clientY; bar.setPointerCapture(e.pointerId); };
  bar.onpointerup = e => { if (y0 == null) return; const d = y0 - e.clientY; y0 = null; HW.tap(); if (d > 30 || Math.abs(d) < 6) goHome(); }; }
window.QOS_back = () => goBack(); window.QOS_home = () => goHome();
addEventListener('keydown', e => { if (e.key === 'Escape') goBack(); });

// ---------- status bar ----------
function drawSB() { const sb = $('#sb'); if (!sb) return; const d = new Date(), b = HW.bat;
  sb.classList.toggle('on-wall', !WM.cur);
  sb.innerHTML = `<span class="num">${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</span><span class="r">${navigator.onLine ? svg('wifi') : '<small>Offline</small>'}${b ? `<span class="batt num">${Math.round(b.level * 100)}<i><b style="width:${Math.round(b.level * 100)}%"></b></i></span>` : ''}</span>`; }
setInterval(() => drawSB(), 15000); addEventListener('online', () => drawSB()); addEventListener('offline', () => drawSB());

// ---------- theme ----------
function applyTheme() { const dark = S.theme === 'night' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = S.theme === 'bit' ? 'bit' : dark ? 'night' : 'paper';
  if (S.theme !== 'bit') document.documentElement.style.setProperty('--accent', S.accent); else document.documentElement.style.removeProperty('--accent');
  const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#0c0c0e' : '#f3f2ee'; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
const WALLS = [null, 'linear-gradient(160deg,#ff9a76,#ffd38a 45%,#8fd3ff)', 'linear-gradient(160deg,#1f2a44,#4b3f72 50%,#e07a5f)', 'radial-gradient(circle at 30% 20%,#b8f2e6,#5e8b7e 70%)', 'linear-gradient(180deg,#0f0f10,#2a2a30)', 'linear-gradient(135deg,#fdfbfb,#ebedee)'];
const applyWall = () => { const w = WALLS[S.wall]; $('#home').style.background = w || ''; const l = $('#os > .lock'); if (l) l.style.background = w || ''; };

// ---------- home ----------
const WIDGETS = [];   // apps add widgets: {id, render(el)}
function buildHome() { const home = $('#home'); if (!home) return; const apps = homeApps(), cap = home._cap || {}, per = cap.per || 20, first = cap.first || 16, pages = [];
  pages.push(apps.slice(0, first)); for (let i = first; i < apps.length; i += per) pages.push(apps.slice(i, i + per));
  const tile = id => `<button class="ai" data-app="${id}" aria-label="${esc(APPS[id].name)}">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`;
  home.innerHTML = `<div class="pages">${pages.map((p, i) => `<div class="page">${i === 0 ? '<div style="grid-column:1/-1;margin:-10px -10px 0"><div class="widgets"></div><button class="hsearch" data-search aria-label="Search">' + svg('search') + '<span>Search apps, web, YouTube</span><i class="mic" data-voice>' + svg('mic') + '</i></button></div>' : ''}${p.map(tile).join('')}</div>`).join('')}</div>
    <div class="dots">${pages.length > 1 ? pages.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : ''}</div>
    <div class="dock">${S.dock.filter(id => APPS[id]).map(tile).join('')}</div><div class="homebar"><i></i></div>`;
  const wg = $('.widgets', home); WIDGETS.forEach(W => { try { const el = h(`<button class="wg" data-w="${W.id}"></button>`); wg.append(el); W.render(el); if (W.open) press(el, () => W.open(el)); } catch (e) { console.error(e); } });
  $$('[data-app]', home).forEach(b => press(b, () => launch(b.dataset.app, null, $('.ic', b)), () => iconMenu(b.dataset.app)));
  press($('[data-search]', home), e => { if (e.target.closest('[data-voice]')) return voice(t => launch('search', t)); launch('search'); });
  const pg = $('.pages', home), dots = $$('.dots i', home); pg.addEventListener('scroll', () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
  let y0 = null, x0 = 0; pg.addEventListener('pointerdown', e => { y0 = e.clientY; x0 = e.clientX; }); pg.addEventListener('pointerup', e => { if (y0 == null) return; const dy = y0 - e.clientY, dx = Math.abs(e.clientX - x0); y0 = null; if (dy > 90 && dx < 60) launch('library'); if (dy < -90 && dx < 60) openCC(); });
  press($('.homebar', home), () => launch('library'));
  applyWall(); 
  requestAnimationFrame(() => { const pg = $$('.page', home), t = $('.page .ai', home); if (!pg.length || !t || !pg[0].clientHeight) return; const cs = getComputedStyle(pg[0]), gap = parseFloat(cs.rowGap) || 18, rh = t.offsetHeight + gap, padB = parseFloat(cs.paddingBottom) || 0;
    const avail = pg[0].clientHeight - padB, top0 = t.getBoundingClientRect().top - pg[0].getBoundingClientRect().top, topN = parseFloat(cs.paddingTop) || 14;
    const nf = Math.max(4, Math.floor((avail - top0 + gap) / rh) * 4), np = Math.max(8, Math.floor((avail - topN + gap) / rh) * 4);
    if (nf !== first || np !== per) { home._cap = { first: nf, per: np }; buildHome(); } });
}
async function iconMenu(id) { const a = APPS[id]; const opts = [{ t: 'Open', icon: 'chev' }, { t: S.dock.includes(id) ? 'Remove from dock' : 'Add to dock', icon: 'grid' }, { t: 'About this app', icon: 'info' }];
  if (!a.core) opts.push({ t: 'Remove app', icon: 'trash', danger: true });
  const r = await sheet(a.name, opts, a.desc);
  if (r === 0) launch(id); if (r === 1) { if (S.dock.includes(id)) S.dock = S.dock.filter(x => x !== id); else { if (S.dock.length >= 4) S.dock.pop(); S.dock.unshift(id); } save(); buildHome(); }
  if (r === 2) launch('store', { app: id }); if (r === 3) uninstall(id); }
async function uninstall(id) { const a = APPS[id]; if (a.core) return; if (!(await ask('Remove ' + a.name + '?', 'You can get it again from the Store.', { ok: 'Remove', danger: true }))) return false;
  S.installed = S.installed.filter(x => x !== id); S.dock = S.dock.filter(x => x !== id); save(); closeApp(id); buildHome(); toast(a.name + ' removed'); return true; }
async function install(id, btn) { if (installed(id)) return launch(id); const a = APPS[id];
  if (btn) { btn.disabled = true; btn.style.setProperty('--p', '0%'); btn.classList.add('ing'); for (let p = 0; p <= 100; p += 8) { btn.style.setProperty('--p', p + '%'); btn.textContent = p < 100 ? p + '%' : ''; await sleep(28 + Math.random() * 26); } btn.classList.remove('ing'); btn.disabled = false; btn.textContent = 'Open'; }
  S.installed.push(id); save(); buildHome(); notify({ app: id, title: a.name + ' is ready', body: 'Added to your home screen.', open: id }); }

// ---------- control center ----------
function openCC() { if ($('#cc')) return closeCC(); while (closeTop()); const dark = document.documentElement.dataset.theme === 'night';
  const tiles = [['theme', dark ? 'moon' : 'sun', 'Dark', dark], ['sound', 'vol', 'Sound', S.sound], ['haptics', 'vib', 'Haptics', S.haptics], ['torch', 'torch', 'Light', !!HW.torch], ['wifi', 'wifi', 'Wi-Fi', navigator.onLine], ['bit', 'grid', '1-bit', S.theme === 'bit'], ['lock', 'lock', 'Lock', false], ['settings', 'gear', 'Settings', false]];
  const now = (window.NowPlaying && NowPlaying()) || null, rec = RECENT.filter(id => APPS[id] && WM.wins[id]).slice(0, 4);
  const cc = h(`<div id="cc" role="dialog" aria-label="Control centre"><div class="ccg">${tiles.map(([k, ic, l, on]) => `<button class="cct ${on ? 'on' : ''}" data-k="${k}">${svg(ic)}<span>${l}</span></button>`).join('')}</div>
    ${now ? `<div class="ccw"><div class="cclab"><span>Now playing</span></div><div class="row" style="padding:8px 0"><span class="tx"><b>${esc(now.title)}</b><small>${esc(now.sub || '')}</small></span><button class="vbtn" data-np style="color:inherit">${svg(now.playing ? 'pause' : 'play')}</button></div></div>` : ''}
    ${rec.length ? `<div class="ccw"><div class="cclab"><span>Open apps</span></div><div style="display:flex;gap:14px;padding-top:10px">${rec.map(id => `<button class="ai" data-open="${id}" style="width:62px">${iconHTML(id, 'sm')}<span style="color:inherit;text-shadow:none">${esc(APPS[id].name)}</span></button>`).join('')}</div></div>` : ''}
    <div class="ccw"><div class="cclab"><span>Notifications</span>${NOTIF.length ? '<button data-clear style="color:inherit">Clear</button>' : ''}</div>${NOTIF.length ? NOTIF.slice(0, 8).map((n, i) => `<button class="row" data-n="${i}">${iconHTML(n.app, 'xs')}<span class="tx"><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small></span><span class="end" style="color:inherit;opacity:.7;font-size:12px">${ago(n.t)}</span></button>`).join('') : '<div style="padding:10px 0;opacity:.75;font-size:14px">No notifications</div>'}</div>
    <button class="homebar" data-close style="margin-top:auto"><i style="background:#fff"></i></button></div>`);
  osEl.append(cc);
  cc.onclick = e => { const t = e.target.closest('[data-k]'), n = e.target.closest('[data-n]'), o = e.target.closest('[data-open]');
    if (e.target === cc || e.target.closest('[data-close]')) return closeCC();
    if (t) { HW.tap(); const k = t.dataset.k;
      if (k === 'theme') { S.theme = dark ? 'paper' : 'night'; if (S.theme === 'paper') S.theme = 'auto' === S.theme ? 'paper' : 'paper'; save(); applyTheme(); }
      if (k === 'sound') { S.sound = !S.sound; save(); } if (k === 'haptics') { S.haptics = !S.haptics; save(); } if (k === 'bit') { S.theme = S.theme === 'bit' ? 'auto' : 'bit'; save(); applyTheme(); buildHome(); }
      if (k === 'torch') { if (NAT && NAT.torch) { HW.torch = !HW.torch; if (!NAT.torch(HW.torch)) { HW.torch = false; toast('No flashlight on this phone'); } } else return toast('The flashlight works in the Android app'); }
      if (k === 'wifi') { if (NAT) { closeCC(); return NAT.settings('wifi'); } return toast(navigator.onLine ? 'Online' : 'Offline'); }
      if (k === 'lock') { closeCC(); return lockScreen(); } if (k === 'settings') return launch('settings');
      closeCC(); openCC(); return; }
    if (e.target.closest('[data-np]')) { window.NowPlayingToggle && NowPlayingToggle(); closeCC(); setTimeout(openCC, 50); return; }
    if (e.target.closest('[data-clear]')) { NOTIF.length = 0; Store.set('notifs', NOTIF); closeCC(); openCC(); return; }
    if (n) { const x = NOTIF[n.dataset.n]; closeCC(); launch(x.open || x.app, x.arg); } if (o) launch(o.dataset.open); };
  let y0 = null; cc.addEventListener('pointerdown', e => { if (!e.target.closest('.ccw .row')) y0 = e.clientY; }); cc.addEventListener('pointerup', e => { if (y0 != null && y0 - e.clientY > 70) closeCC(); y0 = null; }); }
function closeCC() { const c = $('#cc'); if (c) { c.classList.add('out'); setTimeout(() => c.remove(), 240); } }

// ---------- voice ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let voiceCb = null; window.QOS_voice = t => { if (t && voiceCb) voiceCb(t); voiceCb = null; };
function voice(cb) { voiceCb = cb; if (NAT && NAT.listen) return NAT.listen(); if (!SR) return toast('Voice needs Chrome or the Android app');
  try { const r = new SR(); r.lang = isAR(navigator.language) ? 'ar' : navigator.language || 'en-US'; r.interimResults = false; r.onresult = e => QOS_voice(e.results[0][0].transcript); r.onerror = () => toast('Didn’t catch that'); r.start(); toast('Listening…', 2500); } catch (e) { toast('Voice isn’t available here'); } }

// ---------- lock + setup + boot ----------
function lockScreen() { if ($('#os > .lock')) return; const el = h(`<div class="lock"><div class="tm num"></div><div class="dt"></div><div style="flex:1"></div>${S.pin ? '<div class="pdots"><i></i><i></i><i></i><i></i></div><div class="pin">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => `<button data-k="${k}" ${k === '' ? 'style="visibility:hidden"' : ''}>${k}</button>`).join('') + '</div>' : '<small style="padding-bottom:50px;font-weight:600">Swipe up or tap to unlock</small>'}</div>`);
  osEl.append(el); applyWall(); const tick = () => { $('.tm', el).textContent = fmtTime(new Date()).replace(/ [AP]M/, ''); $('.dt', el).textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }; tick(); const iv = setInterval(tick, 10000);
  const open = () => { clearInterval(iv); el.classList.add('up'); HW.chime(); setTimeout(() => el.remove(), 450); };
  if (!S.pin) { el.onclick = open; return; } let code = ''; $$('.pin button', el).forEach(b => press(b, () => { const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (k !== '') code += k; $$('.pdots i', el).forEach((d, i) => d.classList.toggle('on', i < code.length));
    if (code.length === 4) { if (code === S.pin) open(); else { HW.buzz([60, 40, 60]); el.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], 300); code = ''; setTimeout(() => $$('.pdots i', el).forEach(d => d.classList.remove('on')), 300); } } })); }
function setup() { return new Promise(res => { const el = h(`<div class="setup"><div style="flex:1"></div><h1>Hello.</h1><p>Welcome to QOS 7. What should we call you?</p><input class="field" placeholder="Your name" autocomplete="given-name" maxlength="24"><div class="seg" style="margin:0"><button class="on" data-t="auto">Auto</button><button data-t="paper">Light</button><button data-t="night">Dark</button><button data-t="bit">1-bit</button></div><button class="btn pri blk" data-go>Get started</button><small style="color:var(--ink2);text-align:center">© 2026 Zaid · QOS</small></div>`);
  osEl.append(el); $$('[data-t]', el).forEach(b => b.onclick = () => { $$('[data-t]', el).forEach(x => x.classList.toggle('on', x === b)); S.theme = b.dataset.t; applyTheme(); });
  $('[data-go]', el).onclick = () => { S.user = $('input', el).value.trim(); S.setup = true; save(); el.style.opacity = 0; el.style.transition = 'opacity .3s'; setTimeout(() => { el.remove(); res(); }, 300); }; }); }
async function boot() { osEl = $('#os'); applyTheme(); drawSB();
  const b = $('#boot'); if (!S.setup) await sleep(500); b.style.opacity = 0; setTimeout(() => b.remove(), 400);
  buildHome(); if (!S.setup) await setup(); if (S.pin) lockScreen();
  const q = new URLSearchParams(location.search).get('app'); if (q && APPS[q]) launch(q);
  window.dispatchEvent(new Event('qos-ready')); }
let _rsz; addEventListener('resize', () => { clearTimeout(_rsz); _rsz = setTimeout(() => { const hm = $('#home'); if (hm && !hm.classList.contains('edit')) { hm._cap = null; buildHome(); } }, 250); });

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

// QOS 7 · system apps: Search, Library, Store, Settings · © 2026 Zaid
const empty = (icon, title, text, btn) => `<div class="empty">${svg(icon)}<b>${esc(title)}</b><span>${esc(text || '')}</span>${btn ? `<button class="btn pri" data-empty>${esc(btn)}</button>` : ''}</div>`;
const skel = (n = 5, hgt = 64) => Array.from({ length: n }, () => `<div class="skel" style="height:${hgt}px;margin:10px 16px"></div>`).join('');
const errBox = (e, retry) => { const d = h(`<div>${empty('wifi', 'Couldn’t load this', NET.why(e), retry ? 'Try again' : '')}</div>`); if (retry) $('[data-empty]', d).onclick = retry; return d; };
const field = (ph, val = '', type = 'search') => `<div class="sbar">${svg('search')}<input type="${type}" placeholder="${esc(ph)}" value="${esc(val)}" enterkeyhint="search" autocomplete="off" autocapitalize="off"><button class="x hide" aria-label="Clear">${svg('x')}</button>${SR || NAT ? `<button class="x" data-mic aria-label="Voice">${svg('mic')}</button>` : ''}</div>`;
function bindField(root, { onInput, onSubmit, autofocus } = {}) { const i = $('.sbar input', root), x = $('.sbar .x:not([data-mic])', root), m = $('[data-mic]', root);
  i.addEventListener('input', () => { x.classList.toggle('hide', !i.value); onInput && onInput(i.value); });
  i.addEventListener('keydown', e => { if (e.key === 'Enter' && i.value.trim()) { i.blur(); onSubmit && onSubmit(i.value.trim()); } });
  x.onclick = () => { i.value = ''; x.classList.add('hide'); i.focus(); onInput && onInput(''); }; if (m) m.onclick = () => voice(t => { i.value = t; onSubmit && onSubmit(t); });
  if (autofocus) setTimeout(() => i.focus(), 350); x.classList.toggle('hide', !i.value); return i; }
const vidCard = (v, w = '') => `<button class="vid" data-v="${esc(v.id)}" style="${w}"><span class="th"><img loading="lazy" src="${YT.thumb(v.id)}" alt="">${v.dur ? `<i>${esc(v.dur)}</i>` : v.live ? '<i style="background:#e5484d">LIVE</i>' : ''}</span><span class="mt"><b dir="auto">${esc(v.t)}</b><small>${esc([v.ch, v.views, v.at].filter(Boolean).join(' · '))}</small></span></button>`;

// ---------- shared: search results (All / Videos / Images / News) ----------
function resultsView(ctx, q, tab = 'all') { return { title: q, large: false, actions: [{ icon: 'globe', label: 'Open in Browser', fn: () => launch('web', { q }) }], render(b, v) {
  const tabs = [['all', 'All'], ['videos', 'Videos'], ['images', 'Images'], ['news', 'News']];
  b.innerHTML = `<div style="padding-top:4px">${field('Search', q)}</div><div class="seg">${tabs.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="rbox"></div>`;
  bindField(b, { onSubmit: nq => { q = nq; v.setTitle(q); go(); } });
  $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); go(); });
  const box = $('.rbox', b);
  const go = async () => { const my = v.tok = Math.random(), k = tab; histPush(q); v.progress(30); box.innerHTML = skel(k === 'images' ? 0 : 6, k === 'videos' ? 220 : 70) + (k === 'images' ? '<div class="imgs">' + Array.from({ length: 8 }, (_, i) => `<div class="skel" style="height:${120 + (i % 3) * 40}px;margin-bottom:8px"></div>`).join('') + '</div>' : '');
    try {
      if (k === 'all') { const ans = SEARCH.answer(q).catch(() => null), vids = YT.search(q).catch(() => []), web = await SEARCH.web(q); if (v.tok !== my) return;
        box.innerHTML = `<div class="aslot"></div>${web.slice(0, 3).map(resHTML).join('')}<div class="vslot"></div>${web.slice(3).map(resHTML).join('')}`;
        ans.then(a => { if (a && v.tok === my) $('.aslot', box).innerHTML = `<div class="ans"><div class="hd">${a.img ? `<img src="${esc(a.img)}" alt="">` : ''}<span style="display:flex;flex-direction:column;gap:2px"><b dir="auto">${esc(a.t)}</b>${a.d ? `<small>${esc(a.d)}</small>` : ''}</span></div><p dir="auto">${esc((a.s || '').slice(0, 420))}</p>${a.u ? `<button class="btn sm" data-u="${esc(a.u)}" style="align-self:flex-start">More on ${esc(a.src || 'the web')}</button>` : `<small>${esc(a.src || '')}</small>`}</div>`; });
        vids.then(vs => { if (vs.length && v.tok === my) $('.vslot', box).innerHTML = `<div class="sh"><b>Videos</b><button data-more>See all</button></div><div class="hscroll">${vs.slice(0, 8).map(x => vidCard(x, 'width:250px;flex:none')).join('')}</div>`; const mm = $('[data-more]', box); if (mm) mm.onclick = () => $('[data-t=videos]', b).click(); }); }
      if (k === 'videos') { const vs = await YT.search(q); if (v.tok !== my) return; box.innerHTML = `<div style="display:flex;flex-direction:column;gap:18px;padding:4px 16px">${vs.map(x => vidCard(x)).join('')}</div>`; }
      if (k === 'images') { const im = await SEARCH.images(q); if (v.tok !== my) return; box.innerHTML = im.length ? `<div class="imgs">${im.map((x, i) => `<button data-img="${i}"><img loading="lazy" src="${esc(x.thumb)}" alt="${esc(x.t)}" style="aspect-ratio:${x.w && x.h ? x.w + '/' + x.h : 'auto'}"></button>`).join('')}</div><div class="note" style="text-align:center;padding-bottom:20px">Openly licensed images (Openverse, Wikimedia Commons)</div>` : empty('photo', 'No images', 'Try other words.');
        $$('[data-img]', box).forEach(x => x.onclick = () => { const it = im[x.dataset.img]; ctx.push(imageView(it)); }); }
      if (k === 'news') { const ns = await SEARCH.news(q); if (v.tok !== my) return; box.innerHTML = ns.length ? ns.map(n => `<button class="res" data-u="${esc(n.u)}"><span class="u">${esc(n.src || host(n.u))}${n.at ? ' · ' + ago(n.at) : ''}</span><b dir="auto" style="color:var(--ink)">${esc(n.t)}</b>${n.s ? `<p dir="auto">${esc(n.s)}</p>` : ''}</button>`).join('') : empty('news', 'No news found', ''); }
    } catch (e) { if (v.tok === my) { box.innerHTML = ''; box.append(errBox(e, go)); } }
    v.progress(null); };
  b.addEventListener('click', e => { const u = e.target.closest('[data-u]'), vd = e.target.closest('[data-v]'); if (u) { e.preventDefault(); HW.tap(); openLink(ctx, u.dataset.u); } if (vd) { HW.tap(); launch('youtube', { play: vd.dataset.v }); } });
  go(); } }; }
const resHTML = r => `<button class="res" data-u="${esc(r.u)}"><span class="u"><img src="${esc(fav(r.u))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">${esc(r.h)}</span><b dir="auto">${esc(r.t)}</b>${r.s ? `<p dir="auto">${esc(r.s)}</p>` : ''}</button>`;
const histPush = q => { const hh = Store.get('shist', []).filter(x => x !== q); hh.unshift(q); Store.set('shist', hh.slice(0, 20)); };
function imageView(it) { return { title: 'Image', large: false, actions: [{ icon: 'out', fn: () => openOutside(it.src || it.url) }], render(b) { b.innerHTML = `<div style="padding:8px 16px"><img src="${esc(it.url)}" alt="" style="width:100%;border-radius:var(--r-lg);background:var(--sunk)"><p dir="auto" style="font-weight:600">${esc(it.t || '')}</p><p class="note" style="padding:0">${esc(it.by ? 'By ' + it.by : '')} · ${esc(host(it.src || it.url))}</p></div>`; } }; }
const OUTSIDE = /(^|\.)(play\.google\.com|accounts\.google\.com|wa\.me|whatsapp\.com|apps\.apple\.com)$/;
function openOutside(u) { if (NAT && NAT.openExternal) return NAT.openExternal(u); if (NAT && NAT.openUrl) return NAT.openUrl(u); const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; document.body.append(a); a.click(); a.remove(); }
function openLink(ctx, u) { const yt = (u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/) || [])[1]; if (yt) return launch('youtube', { play: yt }); if (OUTSIDE.test(host(u))) return openOutside(u); let root = false; try { root = /^\/?$/.test(new URL(u).pathname); } catch (e) {} if (root && NAT && NAT.webOpen) return ctx.push(liveView(u)); ctx.push(readerView(ctx, u)); }

// ---------- shared: reader ----------
function readerView(ctx, u) { return { title: host(u), large: false, actions: [{ icon: 'share', fn: () => shareLink(u) }, { icon: 'more', fn: async () => { const r = await sheet(host(u), [{ t: 'Open live page', icon: 'globe' }, { t: 'Open outside QOS', icon: 'out' }, { t: 'Copy link', icon: 'link' }, { t: 'Save to Notes', icon: 'note' }]); if (r === 0) ctx.push(liveView(u)); if (r === 1) openOutside(u); if (r === 2) copy(u); if (r === 3) { const n = Store.get('notes', []); n.unshift({ id: Date.now(), t: 'Link: ' + host(u), b: u, at: Date.now() }); Store.set('notes', n); toast('Saved to Notes'); } } }],
  render(b, v) { b.innerHTML = `<div style="padding:12px 20px">${'<div class="skel" style="height:30px;margin-bottom:14px;width:80%"></div>' + '<div class="skel" style="height:16px;margin-bottom:10px"></div>'.repeat(8)}</div>`; v.progress(40); histAdd(u);
    READ.open(u).then(a => { v.progress(null); v.setTitle(a.title.slice(0, 40)); b.innerHTML = `<article class="art" dir="${a.dir || 'auto'}"><p class="src">${esc(a.site)}</p><h1>${esc(a.title)}</h1>${a.html}</article><div style="padding:0 20px 30px;display:flex;gap:8px"><button class="btn sm" data-live>${svg('globe')} Live page</button><button class="btn sm" data-out>${svg('out')} Open outside</button></div>`;
      $('[data-live]', b).onclick = () => ctx.push(liveView(u)); $('[data-out]', b).onclick = () => openOutside(u);
      b.onclick = e => { const a2 = e.target.closest('[data-u]'); if (a2) { e.preventDefault(); HW.tap(); openLink(ctx, a2.dataset.u); } };
      $$('.art img', b).forEach(im => im.onerror = () => im.remove()); })
    .catch(e => { v.progress(null); b.innerHTML = ''; const d = h(`<div>${empty('globe', 'This site won’t open in reader view', 'Some sites block readers. Try the live page or open it outside QOS.', 'Open live page')}<div style="display:flex;justify-content:center"><button class="btn" data-out>${svg('out')} Open outside</button></div></div>`); b.append(d); $('[data-empty]', d).onclick = () => ctx.push(liveView(u)); $('[data-out]', d).onclick = () => openOutside(u); }); } }; }
function liveView(u) { return { title: host(u), large: false, actions: [{ icon: 'out', fn: () => openOutside(u) }], render(b, v) { v.vb.style.overflow = 'hidden'; v.vb.style.paddingBottom = '0'; b.style.height = '100%';
  if (NAT && NAT.webOpen) { b.innerHTML = '<div class="natweb" style="height:100%"></div>'; const place = () => { const r = $('.natweb', b).getBoundingClientRect(); NAT.webPlace(Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)); }; NAT.webOpen(u); requestAnimationFrame(place); v.onLeave = () => NAT.webClose(); v.onShow = place; v.win.onHide = () => NAT.webHide(); return; }
  b.innerHTML = `<iframe src="${esc(u)}" style="width:100%;height:100%;border:0;background:#fff" referrerpolicy="no-referrer" allow="fullscreen; autoplay; geolocation"></iframe>`; } }; }
const histAdd = u => { const hh = Store.get('whist', []).filter(x => x.u !== u); hh.unshift({ u, t: Date.now() }); Store.set('whist', hh.slice(0, 40)); };
const shareLink = u => { if (navigator.share) navigator.share({ url: u }).catch(() => {}); else copy(u); };
const copy = t => { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied'), () => toast('Couldn’t copy')); };

// ---------- Search (system) ----------
app({ id: 'search', name: 'Search', icon: 'search', color: ['#6b7280', '#374151'], core: true, hidden: true, open(ctx, q) { ctx.data.q = q; ctx.push(searchHome(ctx)); if (typeof q === 'string' && q) ctx.push(resultsView(ctx, q)); }, reopen(ctx, q) { if (typeof q === 'string' && q) ctx.push(resultsView(ctx, q)); } });
function searchHome(ctx) { return { title: 'Search', large: false, render(b, v) {
  b.innerHTML = `<div style="padding-top:6px">${field('Search apps, web, YouTube')}</div><div class="sugbox"></div>`;
  const box = $('.sugbox', b); let tm;
  const draw = async q => { const ql = q.toLowerCase().trim();
    if (!ql) { const hs = Store.get('shist', []); box.innerHTML = `${hs.length ? `<div class="lab">Recent</div><div class="group">${hs.slice(0, 8).map(x => `<button class="row" data-q="${esc(x)}">${svg('clock', 'style="width:20px;height:20px;color:var(--ink3)"')}<span class="tx"><b style="font-weight:500">${esc(x)}</b></span></button>`).join('')}</div>` : ''}<div class="lab">Suggested apps</div><div class="hscroll" style="padding-top:4px">${RECENT.concat(['youtube', 'web', 'news', 'today']).filter((x, i, a) => APPS[x] && !APPS[x].hidden && a.indexOf(x) === i).slice(0, 6).map(id => `<button class="ai" data-app="${id}" style="width:72px">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('')}</div>`; return; }
    const apps = ORDER.filter(id => !APPS[id].hidden && (APPS[id].name.toLowerCase().includes(ql) || (APPS[id].desc || '').toLowerCase().includes(ql))).slice(0, 4);
    const people = Store.get('contacts', []).filter(c => c.name.toLowerCase().includes(ql)).slice(0, 3), notes = Store.get('notes', []).filter(n => (n.t + ' ' + n.b).toLowerCase().includes(ql)).slice(0, 3);
    let calc = null; if (/^[\d\s.+\-*/()%^]+$/.test(q) && /[+\-*/^%]/.test(q)) { try { const r = Function('"use strict";return(' + q.replace(/\^/g, '**') + ')')(); if (isFinite(r)) calc = +r.toFixed(10); } catch (e) {} }
    const part = `${calc != null ? `<div class="group" style="margin-bottom:10px"><div class="row"><span class="tx"><small>${esc(q)} =</small><b style="font-size:28px" class="num">${calc}</b></span></div></div>` : ''}
      ${apps.length ? `<div class="lab">Apps</div><div class="group">${apps.map(id => `<button class="row ind" data-app="${id}">${iconHTML(id, 'xs')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${installed(id) ? 'Open' : 'Get from the Store'}</small></span></button>`).join('')}</div>` : ''}
      ${people.length ? `<div class="lab">Contacts</div><div class="group">${people.map(c => `<button class="row" data-call="${esc(c.n)}">${svg('person', 'style="width:22px;height:22px"')}<span class="tx"><b>${esc(c.name)}</b><small>${esc(c.n)}</small></span>${svg('phone', 'style="width:20px;height:20px;color:var(--good)"')}</button>`).join('')}</div>` : ''}
      ${notes.length ? `<div class="lab">Notes</div><div class="group">${notes.map(n => `<button class="row" data-note="${n.id}"><span class="tx"><b>${esc(n.t || 'Note')}</b><small>${esc((n.b || '').slice(0, 60))}</small></span></button>`).join('')}</div>` : ''}
      <div class="lab">Web</div><div class="group wsug"><button class="row" data-q="${esc(q)}">${svg('search', 'style="width:20px;height:20px"')}<span class="tx"><b>${esc(q)}</b></span></button>${isURL(q) ? `<button class="row" data-url="${esc(toURL(q))}">${svg('globe', 'style="width:20px;height:20px"')}<span class="tx"><b>Go to ${esc(q)}</b></span></button>` : ''}</div>`;
    box.innerHTML = part; const my = q; SEARCH.suggest(q).then(list => { if (my !== $('.sbar input', b).value || !list.length) return; const g = $('.wsug', box); if (g) g.insertAdjacentHTML('beforeend', list.filter(s => s !== q).slice(0, 6).map(s => `<button class="row" data-q="${esc(s)}">${svg('search', 'style="width:20px;height:20px;color:var(--ink3)"')}<span class="tx"><b style="font-weight:500">${esc(s)}</b></span></button>`).join('')); }); };
  const inp = bindField(b, { autofocus: true, onInput: q => { clearTimeout(tm); tm = setTimeout(() => draw(q), 120); }, onSubmit: q => isURL(q) ? ctx.push(readerView(ctx, toURL(q))) : ctx.push(resultsView(ctx, q)) });
  box.onclick = e => { const t = e.target.closest('[data-q],[data-app],[data-call],[data-note],[data-url]'); if (!t) return; HW.tap(); const d = t.dataset;
    if (d.q) ctx.push(resultsView(ctx, d.q)); if (d.app) launch(d.app); if (d.call) openOutside('tel:' + d.call.replace(/[^\d+]/g, '')); if (d.note) launch('notes', { id: +d.note }); if (d.url) ctx.push(readerView(ctx, d.url)); };
  draw(''); v.onShow = () => draw(inp.value); } }; }

// ---------- App Library ----------
app({ id: 'library', name: 'App Library', icon: 'grid', color: ['#64748b', '#334155'], core: true, hidden: true, open(ctx) { ctx.push({ title: 'App Library', render(b, v) {
  let cat = 'All'; const cats = ['All', 'Internet', 'Media', 'Tools', 'Games', 'Faith'];
  const draw = () => { const q = ($('.sbar input', b) || { value: '' }).value.toLowerCase(); const list = ORDER.filter(id => installed(id) && !APPS[id].hidden && (cat === 'All' || APPS[id].group === cat) && APPS[id].name.toLowerCase().includes(q)).sort((a, c) => APPS[a].name.localeCompare(APPS[c].name));
    $('.lgrid', b).innerHTML = list.map(id => `<button class="ai" data-app="${id}">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('') || `<div style="grid-column:1/-1">${empty('search', 'Nothing here', 'Get more apps from the Store.')}</div>`;
    $$('.lgrid [data-app]', b).forEach(x => press(x, () => launch(x.dataset.app, null, $('.ic', x)), () => iconMenu(x.dataset.app))); };
  b.innerHTML = `${field('Search your apps')}<div class="chips">${cats.map(c => `<button class="chip ${c === cat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div><div class="lgrid page" style="padding:6px 6px 30px"></div><div style="padding:0 16px 30px"><button class="btn blk" data-store>${svg('bag')} Get more apps</button></div>`;
  bindField(b, { onInput: draw }); $$('[data-c]', b).forEach(x => x.onclick = () => { cat = x.dataset.c; $$('[data-c]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); $('[data-store]', b).onclick = () => launch('store'); draw(); v.onShow = draw; } }); } });

// ---------- Store ----------
const FEATURED = ['youtube', 'today', 'blocks', 'word', 'sports', 'radio', 'sudoku', 'translate', 'flappy', 'maps'];
app({ id: 'store', name: 'Store', icon: 'bag', color: ['#3b82f6', '#1d4ed8'], core: true, group: 'Tools', desc: 'Get apps and games for QOS',
  open(ctx, arg) { ctx.push(storeHome(ctx)); if (arg && arg.app) ctx.push(storeDetail(ctx, arg.app)); }, reopen(ctx, arg) { if (arg && arg.app) ctx.push(storeDetail(ctx, arg.app)); } });
const getBtn = id => `<button class="btn sm ${installed(id) ? '' : 'pri'} getb" data-get="${id}" style="min-width:74px">${installed(id) ? 'Open' : 'Get'}</button>`;
function storeHome(ctx) { return { title: 'Store', render(b, v) { let tab = 'today';
  const optional = () => ORDER.filter(id => !APPS[id].hidden && !APPS[id].core);
  const row = id => `<div class="row ind tap" data-det="${id}">${iconHTML(id, 'sm')}<span class="tx"><b>${esc(APPS[id].name)}</b><small>${esc(APPS[id].desc)}</small></span>${getBtn(id)}</div>`;
  const draw = () => { const q = $('.sbar input', b).value.toLowerCase().trim(); const box = $('.sbx', b);
    if (q) { const hits = optional().filter(id => (APPS[id].name + ' ' + APPS[id].desc + ' ' + APPS[id].group).toLowerCase().includes(q)); box.innerHTML = hits.length ? `<div class="group">${hits.map(row).join('')}</div>` : empty('search', 'No apps found', ''); return; }
    if (tab === 'today') { const day = Math.floor(Date.now() / 864e5), f = FEATURED.filter(id => APPS[id]), hero = f[day % f.length], a = APPS[hero];
      const strip = (t, ids) => `<div class="sh"><b>${t}</b></div><div class="hscroll">${ids.filter(id => APPS[id]).map(id => `<button class="ai" data-det="${id}" style="width:76px;flex:none">${iconHTML(id)}<span>${esc(APPS[id].name)}</span></button>`).join('')}</div>`;
      box.innerHTML = `<div class="hero-card" role="button" tabindex="0" data-det="${hero}" style="display:block;cursor:pointer"><div style="height:170px;background:linear-gradient(135deg,${a.color[0]},${a.color[1]});display:grid;place-items:center;color:#fff">${svg(a.icon, 'style="width:84px;height:84px;opacity:.95"')}</div><div style="padding:14px 16px;display:flex;align-items:center;gap:12px"><span class="tx" style="flex:1"><small style="color:var(--ink2);font-weight:700;font-size:12px">APP OF THE DAY</small><b style="display:block;font-size:22px">${esc(a.name)}</b><small style="color:var(--ink2)">${esc(a.desc)}</small></span>${getBtn(hero)}</div></div>
        ${strip('New games', ['blocks', 'word', 'sudoku', 'flappy', 'invaders', 'runner', 'bricks', 'chess'])}${strip('Live every day', ['today', 'youtube', 'news', 'sports', 'radio', 'markets', 'weather'])}${strip('Everyday tools', ['translate', 'maps', 'phone', 'recorder', 'photos', 'dict', 'convert'])}${strip('Faith', ['prayer', 'quran'])}`; }
    else { const list = optional().filter(id => tab === 'games' ? APPS[id].group === 'Games' : tab === 'apps' ? APPS[id].group !== 'Games' : installed(id)); box.innerHTML = list.length ? `<div class="group">${list.map(row).join('')}</div>` : empty('bag', 'Nothing installed yet', ''); }
    if (tab === 'mine') box.insertAdjacentHTML('beforeend', `<div class="note">Built-in apps can’t be removed. Everything else can.</div>`);
    if (tab === 'apps') box.insertAdjacentHTML('beforeend', `<div class="lab">Google Play</div><div class="group">${[['WhatsApp', 'com.whatsapp'], ['Instagram', 'com.instagram.android'], ['TikTok', 'com.zhiliaoapp.musically'], ['Snapchat', 'com.snapchat.android'], ['Spotify', 'com.spotify.music'], ['Careem', 'com.careem.acma'], ['Talabat', 'com.talabat'], ['Google Maps', 'com.google.android.apps.maps']].map(([n, p]) => `<button class="row" data-play="${p}"><span class="tx"><b>${n}</b><small>Opens Google Play</small></span>${svg('out', 'style="width:18px;height:18px;color:var(--ink3)"')}</button>`).join('')}</div>`); };
  b.innerHTML = `${field('Search apps and games')}<div class="seg">${[['today', 'Today'], ['games', 'Games'], ['apps', 'Apps'], ['mine', 'Installed']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="sbx"></div>`;
  bindField(b, { onInput: draw }); $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); });
  b.addEventListener('click', e => { const g = e.target.closest('[data-get]'), d = e.target.closest('[data-det]'), p = e.target.closest('[data-play]');
    if (g) { e.stopPropagation(); HW.tap(); install(g.dataset.get, g); return; } if (p) return openOutside('https://play.google.com/store/apps/details?id=' + p.dataset.play); if (d) { HW.tap(); ctx.push(storeDetail(ctx, d.dataset.det)); } });
  draw(); v.onShow = draw; } }; }
function storeDetail(ctx, id) { const a = APPS[id]; return { title: a.name, large: false, render(b, v) { const draw = () => { b.innerHTML = `<div style="display:flex;gap:16px;padding:6px 18px 16px;align-items:center">${iconHTML(id, 'lg')}<span style="display:flex;flex-direction:column;gap:4px;flex:1"><b style="font-size:24px;line-height:1.1">${esc(a.name)}</b><small style="color:var(--ink2)">${esc(a.group || 'Apps')}</small><span style="display:flex;gap:8px;margin-top:6px">${getBtn(id)}${installed(id) && !a.core ? `<button class="btn sm" data-rm>${svg('trash')}</button>` : ''}</span></span></div>
    <div class="kv"><div><small>PRICE</small><b>Free</b></div><div><small>NEEDS</small><b>${a.net ? 'Internet' : 'Nothing'}</b></div><div><small>SIZE</small><b>${a.size || '12 KB'}</b></div></div><p style="padding:16px 20px 0;margin:0;font-size:16px;line-height:1.5">${esc(a.desc)}.</p>${a.more ? `<p style="padding:8px 20px 0;margin:0;color:var(--ink2);line-height:1.5">${esc(a.more)}</p>` : ''}<div class="note" style="padding-top:20px">Made for QOS · © 2026 Zaid</div>`;
    $('[data-get]', b).onclick = e => install(id, e.currentTarget).then(() => setTimeout(draw, 50)); const rm = $('[data-rm]', b); if (rm) rm.onclick = async () => { if (await uninstall(id)) draw(); }; }; draw(); v.onShow = draw; } }; }

// ---------- Settings ----------
app({ id: 'settings', name: 'Settings', icon: 'gear', color: ['#8e8e93', '#48484a'], core: true, group: 'Tools', desc: 'Theme, sounds, passcode, internet and storage', open(ctx, arg) { ctx.push(settingsHome(ctx)); }, show(ctx) { const t = ctx.top(); t && t.onShow && t.onShow(); } });
function settingsHome(ctx) { return { title: 'Settings', render(b, v) {
  const tog = (k, on) => `<button class="toggle ${on ? 'on' : ''}" data-tog="${k}" aria-pressed="${on}"></button>`;
  const draw = () => { const used = Store.bytes();
    b.innerHTML = `<button class="group row tap" data-go="me" style="margin-bottom:6px;width:calc(100% - 32px)"><span class="ic sm" style="background:linear-gradient(160deg,var(--accent),#222);border-radius:50%">${svg('person')}</span><span class="tx"><b style="font-size:18px">${esc(S.user || 'Your name')}</b><small>QOS 7 on this ${NAT ? 'phone' : 'browser'}</small></span>${svg('chev', 'class="chev"')}</button>
      <div class="lab">Appearance</div><div class="group"><div class="row"><span class="tx"><b>Theme</b></span></div><div style="padding:0 12px 12px"><div class="seg" style="margin:0">${[['auto', 'Auto'], ['paper', 'Light'], ['night', 'Dark'], ['bit', '1-bit']].map(([k, n]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="row"><span class="tx"><b>Accent colour</b></span><span class="end">${['#ff5b1f', '#2f6bff', '#16a34a', '#9b5cff', '#e11d74', '#0ea5a4'].map(c => `<button data-acc="${c}" aria-label="Colour" style="width:26px;height:26px;border-radius:50%;background:${c};box-shadow:${S.accent === c ? '0 0 0 2px var(--surface),0 0 0 4px ' + c : 'none'}"></button>`).join('')}</span></div>
        <div class="row"><span class="tx"><b>Wallpaper</b></span><span class="end">${WALLS.map((w, i) => `<button data-wall="${i}" aria-label="Wallpaper ${i + 1}" style="width:28px;height:40px;border-radius:7px;background:${w || 'var(--wall)'};background-size:cover;box-shadow:${S.wall === i ? '0 0 0 2px var(--accent)' : 'inset 0 0 0 1px var(--line)'}"></button>`).join('')}</span></div></div>
      <div class="lab">Sound & touch</div><div class="group"><div class="row"><span class="tx"><b>Sounds</b><small>Taps, chimes, games</small></span>${tog('sound', S.sound)}</div><div class="row"><span class="tx"><b>Vibration</b><small>Light buzz on taps (Android)</small></span>${tog('haptics', S.haptics)}</div></div>
      <div class="lab">Security</div><div class="group"><button class="row" data-go="pin"><span class="tx"><b>Passcode</b><small>${S.pin ? 'On' : 'Off'}</small></span>${svg('chev', 'class="chev"')}</button><button class="row" data-go="lock"><span class="tx"><b>Lock now</b></span></button></div>
      <div class="lab">Internet</div><div class="group"><button class="row" data-go="yt"><span class="tx"><b>YouTube API key</b><small>${S.ytKey ? 'Added · official YouTube search is on' : 'Optional · makes YouTube search fastest'}</small></span>${svg('chev', 'class="chev"')}</button><button class="row" data-go="test"><span class="tx"><b>Test connection</b><small>Checks search, YouTube, news and weather</small></span>${svg('chev', 'class="chev"')}</button></div>
      ${NAT ? `<div class="lab">This phone</div><div class="group">${[['home', 'Make QOS your home screen'], ['wifi', 'Wi-Fi'], ['bluetooth', 'Bluetooth'], ['display', 'Display'], ['all', 'All phone settings']].map(([k, n]) => `<button class="row" data-nat="${k}"><span class="tx"><b>${n}</b></span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>` : `<div class="lab">Install</div><div class="group"><button class="row" data-go="install"><span class="tx"><b>Add QOS to your home screen</b><small>Full screen, own icon, works offline</small></span>${svg('chev', 'class="chev"')}</button></div>`}
      <div class="lab">Storage</div><div class="group"><div class="row"><span class="tx"><b>Used on this device</b></span><span class="end num">${(used / 1024).toFixed(0)} KB</span></div><button class="row" data-go="clearcache"><span class="tx"><b>Clear saved web data</b><small>Search history, feed, cache</small></span></button><button class="row" data-go="reset"><span class="tx"><b style="color:var(--bad)">Reset QOS</b><small>Erase everything and start fresh</small></span></button></div>
      <div class="lab">About</div><div class="group"><div class="row"><span class="tx"><b>QOS 7</b><small>© 2026 Zaid. All rights reserved.</small></span></div></div><div style="height:30px"></div>`;
    $$('[data-tog]', b).forEach(t => t.onclick = () => { S[t.dataset.tog] = !S[t.dataset.tog]; save(); HW.tap(); draw(); });
    $$('[data-theme]', b).forEach(t => t.onclick = () => { S.theme = t.dataset.theme; save(); applyTheme(); buildHome(); draw(); });
    $$('[data-acc]', b).forEach(t => t.onclick = () => { S.accent = t.dataset.acc; save(); applyTheme(); draw(); });
    $$('[data-wall]', b).forEach(t => t.onclick = () => { S.wall = +t.dataset.wall; save(); applyWall(); draw(); });
    $$('[data-nat]', b).forEach(t => t.onclick = () => NAT.settings(t.dataset.nat));
    $$('[data-go]', b).forEach(t => t.onclick = async () => { const g = t.dataset.go; HW.tap();
      if (g === 'me') { const n = await dialog('Your name', '', { input: S.user, ok: 'Save', cancel: 'Cancel' }); if (n != null) { S.user = n.trim(); save(); draw(); buildHome(); } }
      if (g === 'pin') { if (S.pin) { if (await ask('Turn off passcode?', '', { ok: 'Turn off' })) { S.pin = ''; save(); draw(); } } else { const p = await dialog('New passcode', '4 digits', { input: '', ok: 'Next', cancel: 'Cancel', placeholder: '••••' }); if (p && /^\d{4}$/.test(p)) { const p2 = await dialog('Type it again', '', { input: '', ok: 'Save', cancel: 'Cancel' }); if (p2 === p) { S.pin = p; save(); toast('Passcode on'); draw(); } else toast('Didn’t match'); } else if (p) toast('Use exactly 4 digits'); } }
      if (g === 'lock') lockScreen();
      if (g === 'yt') { const k = await dialog('YouTube API key', 'Optional. Free from Google Cloud Console → APIs → YouTube Data API v3 → Credentials. Paste it here and YouTube search uses the official API. Leave empty to remove.', { input: S.ytKey, ok: 'Save', cancel: 'Cancel', placeholder: 'AIza…' }); if (k != null) { S.ytKey = k.trim(); save(); NET.mem.clear(); draw(); toast(S.ytKey ? 'Key saved' : 'Key removed'); } }
      if (g === 'test') ctx.push(testView());
      if (g === 'install') { if (window.installEvt) { installEvt.prompt(); } else alertBox('Add to home screen', /iPhone|iPad/.test(navigator.userAgent) ? 'In Safari: Share → Add to Home Screen.' : 'In Chrome: ⋮ menu → Install app (or Add to Home screen).'); }
      if (g === 'clearcache') { ['shist', 'whist', 'daily', 'wcache'].forEach(k => Store.del(k)); NET.mem.clear(); toast('Cleared'); draw(); }
      if (g === 'reset') { if (await ask('Reset QOS?', 'Everything on this device will be erased: notes, contacts, settings, scores.', { ok: 'Erase all', danger: true })) { try { Object.keys(localStorage).filter(k => k.startsWith('qos6.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); } } }); };
  draw(); v.onShow = draw; } }; }
function testView() { return { title: 'Connection', large: false, render(b) { const tests = [['Web search', () => SEARCH.web('amman jordan').then(r => r.length + ' results')], ['YouTube', () => YT.search('petra jordan').then(r => r.length + ' videos')], ['Instant answers', () => SEARCH.answer('petra').then(r => r.src)], ['Images', () => SEARCH.images('desert').then(r => r.length + ' images')], ['Daily feed', () => DAILY.load(true).then(d => d ? 'updated ' + ago(d.updated) : Promise.reject(new Error('none')))], ['Weather', () => weather().then(d => Math.round(d.current.temperature_2m) + '°')], ['Reader', () => READ.open('https://en.wikipedia.org/wiki/Amman').then(a => a.title)]];
  b.innerHTML = `<div class="group">${tests.map(([n], i) => `<div class="row"><span class="tx"><b>${n}</b><small data-r="${i}">Testing…</small></span><span class="end" data-s="${i}"><span class="spin"></span></span></div>`).join('')}</div><div class="note">${NET.canNative() ? 'Running in the Android app: everything loads directly.' : IN_CLAUDE ? 'This is the Claude preview: the internet is blocked here.' : 'Running in a browser: some sources go through r.jina.ai.'}</div>`;
  tests.forEach(([n, fn], i) => { const t0 = Date.now(); fn().then(r => { $(`[data-r="${i}"]`, b).textContent = `${r} · ${((Date.now() - t0) / 1000).toFixed(1)} s`; $(`[data-s="${i}"]`, b).innerHTML = `<span style="color:var(--good)">${svg('check', 'style="width:22px;height:22px"')}</span>`; }, e => { $(`[data-r="${i}"]`, b).textContent = NET.why(e); $(`[data-s="${i}"]`, b).innerHTML = `<span style="color:var(--bad)">${svg('x', 'style="width:22px;height:22px"')}</span>`; }); }); } }; }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.installEvt = e; });

const fmtViews = n => n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M views' : n >= 1e3 ? Math.round(n / 1e3) + 'K views' : n + ' views';
// QOS 7 · internet apps · © 2026 Zaid
// ---------- Browser ----------
const MARKS = [['Google', 'https://www.google.com'], ['Wikipedia', 'https://en.m.wikipedia.org'], ['Al Jazeera', 'https://www.aljazeera.net'], ['BBC', 'https://www.bbc.com/news'], ['GitHub', 'https://github.com'], ['Reddit', 'https://www.reddit.com'], ['Hala Akhbar', 'https://www.hala.jo'], ['Weather', 'https://wttr.in']];
app({ id: 'web', name: 'Browser', icon: 'globe', color: ['#38bdf8', '#2563eb'], group: 'Internet', net: true, desc: 'Search the web and read any site inside QOS', more: 'Results from DuckDuckGo, instant answers from Wikipedia, videos from YouTube, images from Openverse. Pages open in a clean reader view.',
  open(ctx, arg) { ctx.push(browserHome(ctx)); this.reopen(ctx, arg); }, reopen(ctx, arg) { if (!arg) return; if (arg.q) ctx.push(resultsView(ctx, arg.q)); else if (typeof arg === 'string') isURL(arg) ? ctx.push(readerView(ctx, toURL(arg))) : ctx.push(resultsView(ctx, arg)); } });
function browserHome(ctx) { return { title: 'Browser', render(b, v) { const draw = () => { const marks = Store.get('marks', MARKS), hist = Store.get('whist', []);
  b.innerHTML = `${field('Search or type a web address')}<div class="lab">Favourites</div><div class="page" style="padding:6px 6px 4px;gap:14px 0">${marks.map(([n, u], i) => `<button class="ai" data-u="${esc(u)}" data-i="${i}"><span class="ic" style="background:var(--surface);box-shadow:var(--sh-1)"><img src="${esc(fav(u))}" alt="" style="width:30px;height:30px;border-radius:7px;position:relative;z-index:1" onerror="this.replaceWith(document.createTextNode('${esc(n[0])}'))"></span><span>${esc(n)}</span></button>`).join('')}<button class="ai" data-add><span class="ic" style="background:var(--sunk);color:var(--ink2)">${svg('plus')}</span><span>Add</span></button></div>
    ${hist.length ? `<div class="sh"><b>Recently read</b><button data-clr>Clear</button></div><div class="group">${hist.slice(0, 10).map(x => `<button class="row" data-u="${esc(x.u)}"><img src="${esc(fav(x.u))}" alt="" style="width:22px;height:22px;border-radius:6px" onerror="this.style.visibility='hidden'"><span class="tx"><b style="font-weight:500;font-size:15px;white-space:nowrap">${esc(x.u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</b></span><small style="color:var(--ink3)">${ago(x.t)}</small></button>`).join('')}</div>` : ''}<div style="height:20px"></div>`;
  bindField(b, { onSubmit: q => isURL(q) ? ctx.push(readerView(ctx, toURL(q))) : ctx.push(resultsView(ctx, q)) });
  $$('[data-u]', b).forEach(x => press(x, () => openLink(ctx, x.dataset.u), x.dataset.i != null ? async () => { if (await ask('Remove ' + marks[x.dataset.i][0] + '?', '', { ok: 'Remove' })) { marks.splice(+x.dataset.i, 1); Store.set('marks', marks); draw(); } } : null));
  $('[data-add]', b).onclick = async () => { const u = await dialog('Add a favourite', 'Web address', { input: '', cancel: 'Cancel', ok: 'Next', placeholder: 'example.com' }); if (!u) return; const n = await dialog('Name', '', { input: host(toURL(u)).split('.')[0], ok: 'Add', cancel: 'Cancel' }); if (n) { marks.push([n, toURL(u)]); Store.set('marks', marks); draw(); } };
  const c = $('[data-clr]', b); if (c) c.onclick = () => { Store.set('whist', []); draw(); }; }; draw(); v.onShow = draw; } }; }

// ---------- YouTube ----------
const YTLIB = { get: k => Store.get('yt_' + k, []), add(k, vd) { const l = YTLIB.get(k).filter(x => x.id !== vd.id); l.unshift(vd); Store.set('yt_' + k, l.slice(0, 60)); }, del(k, id) { Store.set('yt_' + k, YTLIB.get(k).filter(x => x.id !== id)); } };
app({ id: 'youtube', name: 'YouTube', icon: 'yt', color: ['#ff4d4d', '#c41212'], group: 'Media', net: true, desc: 'Search and watch YouTube inside QOS', more: 'Uses the official YouTube API if you add a key in Settings; otherwise the YouTube results page. Videos play in YouTube’s own player.',
  open(ctx, arg) { ctx.push(ytHome(ctx)); this.reopen(ctx, arg); }, reopen(ctx, arg) { if (!arg) return; if (arg.play) ctx.push(ytPlayer(ctx, arg.play, arg.info)); else if (arg.q) ctx.push(ytResults(ctx, arg.q)); } });
const ytCats = [['home', 'For you'], ['news', 'News'], ['tech', 'Tech'], ['science', 'Science'], ['sport', 'Sport'], ['fun', 'Fun'], ['music', 'Music'], ['lib', 'Library']];
function ytList(ctx, b, list) { b.innerHTML = list.length ? `<div style="display:flex;flex-direction:column;gap:20px;padding:4px 16px 30px">${list.map(x => vidCard(x)).join('')}</div>` : empty('yt', 'Nothing here yet', ''); $$('[data-v]', b).forEach(x => x.onclick = () => { HW.tap(); ctx.push(ytPlayer(ctx, x.dataset.v, list.find(y => y.id === x.dataset.v))); }); }
function ytHome(ctx) { return { title: 'YouTube', render(b, v) { let cat = 'home';
  b.innerHTML = `${field('Search YouTube')}<div class="ysug"></div><div class="chips">${ytCats.map(([k, n]) => `<button class="chip ${k === cat ? 'on' : ''}" data-c="${k}">${n}</button>`).join('')}</div><div class="ybox"></div>`;
  let tm; const sug = $('.ysug', b);
  bindField(b, { onSubmit: q => { sug.innerHTML = ''; ctx.push(ytResults(ctx, q)); }, onInput: q => { clearTimeout(tm); if (!q) return sug.innerHTML = ''; tm = setTimeout(async () => { const l = await SEARCH.suggest(q); if ($('.sbar input', b).value !== q) return; sug.innerHTML = l.length ? `<div class="sugg" style="margin-bottom:10px">${l.map(s => `<button data-s="${esc(s)}">${svg('search')}<span dir="auto">${esc(s)}</span></button>`).join('')}</div>` : ''; $$('[data-s]', sug).forEach(x => x.onclick = () => { sug.innerHTML = ''; ctx.push(ytResults(ctx, x.dataset.s)); }); }, 140); } });
  const box = $('.ybox', b);
  const draw = async () => { if (cat === 'lib') { const wl = YTLIB.get('later'), hs = YTLIB.get('hist'); box.innerHTML = `<div class="sh"><b>Watch later</b></div><div class="wl"></div><div class="sh"><b>History</b>${hs.length ? '<button data-clr>Clear</button>' : ''}</div><div class="hs"></div>`; ytList(ctx, $('.wl', box), wl); ytList(ctx, $('.hs', box), hs.slice(0, 20)); const c = $('[data-clr]', box); if (c) c.onclick = () => { Store.set('yt_hist', []); draw(); }; return; }
    box.innerHTML = skel(4, 230); const d = await DAILY.load(); let list = ((d && d.videos) || []).map(x => ({ id: x.id, t: x.t, ch: x.ch, at: ago(x.at), views: fmtViews(x.views), cat: x.cat }));
    if (cat !== 'home') list = list.filter(x => x.cat === cat); else { const hs = YTLIB.get('hist'); list = list.sort(() => Math.random() - .5); }
    if (!list.length) { try { list = await YT.search(cat === 'home' ? 'trending jordan' : cat); } catch (e) { box.innerHTML = ''; return box.append(errBox(e, draw)); } }
    ytList(ctx, box, list.slice(0, 40)); };
  $$('[data-c]', b).forEach(x => x.onclick = () => { cat = x.dataset.c; $$('[data-c]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); draw(); } }; }
function ytResults(ctx, q) { return { title: q, large: false, render(b, v) { b.innerHTML = `${field('Search YouTube', q)}<div class="yr">${skel(4, 230)}</div>`;
  bindField(b, { onSubmit: nq => { ctx.replace(ytResults(ctx, nq)); } }); v.progress(40);
  YT.search(q).then(list => { v.progress(null); ytList(ctx, $('.yr', b), list); }, e => { v.progress(null); const y = $('.yr', b); y.innerHTML = ''; y.append(errBox(e, () => { NET.mem.delete('yt' + q); ctx.replace(ytResults(ctx, q)); })); }); } }; }
function ytPlayer(ctx, id, info) { info = info || { id, t: '', ch: '' }; YTLIB.add('hist', info); return { title: info.t || 'Video', large: false, actions: [{ icon: 'share', fn: () => shareLink('https://youtu.be/' + id) }], render(b, v) {
  v.vb.style.paddingBottom = '0'; const later = () => YTLIB.get('later').some(x => x.id === id);
  b.innerHTML = `<div style="position:sticky;top:0;z-index:2;background:#000;aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="Video" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%;height:100%;border:0;display:block"></iframe><div class="yterr hide" style="position:absolute;inset:0;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px"><b>This video only plays on YouTube</b><small style="opacity:.75">Its owner turned off playing it in other apps.</small><button class="btn pri sm" data-ytgo>${svg('out')} Watch on YouTube</button></div></div>
    <div style="padding:14px 16px 4px"><b dir="auto" style="font-size:18px;line-height:1.3;display:block" class="vt">${esc(info.t)}</b><small style="color:var(--ink2)">${esc([info.ch, info.views, info.at].filter(Boolean).join(' · '))}</small></div>
    <div class="chips" style="padding-top:8px"><button class="chip" data-later>${svg(later() ? 'check' : 'plus', 'style="width:16px;height:16px"')} Watch later</button><button class="chip" data-share>${svg('share', 'style="width:16px;height:16px"')} Share</button><button class="chip" data-yt>${svg('out', 'style="width:16px;height:16px"')} YouTube app</button></div>
    <div class="sh"><b>Up next</b></div><div class="un">${skel(3, 200)}</div>`;
  $('[data-later]', b).onclick = e => { if (later()) YTLIB.del('later', id); else YTLIB.add('later', info); e.currentTarget.innerHTML = `${svg(later() ? 'check' : 'plus', 'style="width:16px;height:16px"')} Watch later`; toast(later() ? 'Saved to Watch later' : 'Removed'); };
  $('[data-share]', b).onclick = () => shareLink('https://youtu.be/' + id); $('[data-yt]', b).onclick = () => openOutside('https://www.youtube.com/watch?v=' + id);
  const q = info.t ? info.t.split(/[\s|–\-:]+/).filter(w => w.length > 2).slice(0, 5).join(' ') : (info.ch || 'trending');
  YT.search(q || 'trending').then(l => { const list = l.filter(x => x.id !== id).slice(0, 15); if (!info.t) { const me = l.find(x => x.id === id); if (me) { $('.vt', b).textContent = me.t; v.setTitle(me.t); } } ytList(ctx, $('.un', b), list); }, () => { const d = DAILY.now; ytList(ctx, $('.un', b), ((d && d.videos) || []).filter(x => x.id !== id).slice(0, 10).map(x => ({ id: x.id, t: x.t, ch: x.ch, at: ago(x.at) }))); });
  const fr = $('iframe', b), onMsg = e => { if (!/youtube/.test(e.origin)) return; let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (er) { return; } if (d && (d.event === 'onError' || (d.info && d.info.videoData && d.info.videoData.errorCode))) { $('.yterr', b).classList.remove('hide'); clearInterval(lst); } if (d && d.info && d.info.playerState === 1) clearInterval(lst); };
  addEventListener('message', onMsg); let n = 0; const lst = setInterval(() => { if (++n > 40 || !fr.isConnected) return clearInterval(lst); try { fr.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (er) {} }, 300);
  $('[data-ytgo]', b).onclick = () => openOutside('https://www.youtube.com/watch?v=' + id);
  v.onLeave = () => { clearInterval(lst); removeEventListener('message', onMsg); const f = $('iframe', b); if (f) f.src = 'about:blank'; }; } }; }

// ---------- News ----------
const NTABS = [['jordan', 'الأردن'], ['jordan_en', 'Jordan'], ['world', 'World'], ['aje', 'Al Jazeera'], ['arabic', 'عربي'], ['tech', 'Tech'], ['sport', 'Sport']];
app({ id: 'news', name: 'News', icon: 'news', color: ['#f43f5e', '#9f1239'], group: 'Internet', net: true, desc: 'Jordan, Arabic and world news, updated every 3 hours', open(ctx) { ctx.push({ title: 'News', actions: [{ icon: 'refresh', fn: () => { DAILY.load(true).then(() => ctx.top().onShow()); } }], render(b, v) { let tab = 'jordan';
  b.innerHTML = `${field('Search news')}<div class="chips">${NTABS.map(([k, n]) => `<button class="chip ${k === tab ? 'on' : ''}" data-c="${k}">${n}</button>`).join('')}</div><div class="nb"></div>`;
  bindField(b, { onSubmit: q => ctx.push(resultsView(ctx, q, 'news')) });
  const draw = async () => { const box = $('.nb', b); box.innerHTML = skel(6, 80); const d = await DAILY.load(); if (!d) { box.innerHTML = ''; return box.append(errBox(new Error('OFFLINE'), draw)); }
    const list = (d.news && d.news[tab]) || [], top = list[0];
    box.innerHTML = top ? `${top.img ? `<button class="hero-card" data-u="${esc(top.u)}" style="display:block;width:calc(100% - 32px);text-align:start"><img src="${esc(top.img)}" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block" class="thumb"><div style="padding:12px 14px" dir="auto"><b style="font-size:19px;line-height:1.25;display:block">${esc(top.t)}</b><small style="color:var(--ink2)">${esc(top.src || '')} · ${ago(top.at)}</small></div></button>` : ''}
      <div class="group" style="margin-top:12px">${list.slice(top.img ? 1 : 0).map(n => `<button class="row" data-u="${esc(n.u)}" dir="auto" style="align-items:flex-start"><span class="tx"><b style="white-space:normal;line-height:1.3;font-size:15.5px">${esc(n.t)}</b><small>${esc(n.src || '')}${n.at ? ' · ' + ago(n.at) : ''}</small></span>${n.img ? `<img src="${esc(n.img)}" alt="" class="thumb" style="width:76px;height:58px;border-radius:10px;flex:none">` : ''}</button>`).join('')}</div><div class="note" style="text-align:center;padding:14px">Updated ${ago(d.updated)} · refreshes every 3 hours</div>` : empty('news', 'No stories right now', '');
    $$('[data-u]', box).forEach(x => x.onclick = () => { HW.tap(); openLink(ctx, x.dataset.u); }); };
  $$('[data-c]', b).forEach(x => x.onclick = () => { tab = x.dataset.c; $$('[data-c]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); draw(); v.onShow = draw; } }); } });

// ---------- Today ----------
app({ id: 'today', name: 'Today', icon: 'today', color: ['#fb923c', '#ea580c'], group: 'Internet', net: true, desc: 'Your daily brief: weather, news, videos, scores', open(ctx) { ctx.push({ title: 'Today', render(b, v) { const draw = async () => {
  b.innerHTML = skel(5, 110); const [d, w] = await Promise.all([DAILY.load(), weather().catch(() => null)]); if (!d) { b.innerHTML = ''; return b.append(errBox(new Error('OFFLINE'), draw)); }
  const hr = new Date().getHours(), top = [...(d.news.jordan || []).slice(0, 3), ...(d.news.world || []).slice(0, 3)], games = Object.values(d.sports || {}).filter(Boolean).flatMap(l => l.games.map(g => Object.assign({ lg: l.name }, g))).filter(g => g.state !== 'pre').slice(0, 4);
  b.innerHTML = `<div style="padding:0 18px 10px;color:var(--ink2);font-weight:600;margin-top:-6px">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}${S.user ? ', ' + esc(S.user) : ''}</div>
    ${w ? `<button class="card" data-app="weather" style="margin:0 16px;padding:16px;display:flex;align-items:center;gap:14px;width:calc(100% - 32px);text-align:left"><span style="font-size:46px">${WXE(w.current.weather_code)}</span><span style="flex:1"><b style="font-size:34px" class="num">${Math.round(w.current.temperature_2m)}°</b><br><small style="color:var(--ink2)">${WX(w.current.weather_code)[0]} · H ${Math.round(w.daily.temperature_2m_max[0])}° L ${Math.round(w.daily.temperature_2m_min[0])}° · ${esc(LOC.get().name)}</small></span></button>` : ''}
    ${d.quote ? `<div class="card" style="margin:12px 16px 0;padding:16px"><small style="color:var(--ink2);font-weight:700;font-size:12px">QUOTE OF THE DAY</small><p style="margin:6px 0;font-size:18px;line-height:1.4;font-weight:600">“${esc(d.quote.q)}”</p><small style="color:var(--ink2)">${esc(d.quote.a)}</small></div>` : ''}
    <div class="sh"><b>Top stories</b><button data-app="news">More</button></div><div class="group">${top.map(n => `<button class="row" data-u="${esc(n.u)}" dir="auto"><span class="tx"><b style="white-space:normal;line-height:1.3;font-size:15.5px">${esc(n.t)}</b><small>${esc(n.src || '')} · ${ago(n.at)}</small></span></button>`).join('')}</div>
    ${(d.videos || []).length ? `<div class="sh"><b>New videos</b><button data-app="youtube">YouTube</button></div><div class="hscroll">${d.videos.slice(0, 8).map(x => vidCard({ id: x.id, t: x.t, ch: x.ch, at: ago(x.at) }, 'width:240px;flex:none')).join('')}</div>` : ''}
    ${games.length ? `<div class="sh"><b>Scores</b><button data-app="sports">Sports</button></div><div class="group">${games.map(g => `<div class="row"><span class="tx" style="flex:1"><b style="font-size:15px">${esc(g.h)}</b></span><b class="num" style="font-size:18px">${g.hs ?? ''} – ${g.as ?? ''}</b><span class="tx" style="flex:1;text-align:end"><b style="font-size:15px">${esc(g.a)}</b></span></div>`).join('')}</div>` : ''}
    ${d.wiki && d.wiki.tfa ? `<div class="sh"><b>From Wikipedia</b></div><button class="hero-card" data-u="${esc(d.wiki.tfa.u)}" style="display:block;width:calc(100% - 32px);text-align:left">${d.wiki.tfa.img ? `<img src="${esc(d.wiki.tfa.img)}" alt="" class="thumb" style="width:100%;height:170px">` : ''}<div style="padding:12px 14px"><b style="font-size:18px">${esc(d.wiki.tfa.t)}</b><p style="margin:4px 0 0;color:var(--ink2);font-size:14.5px">${esc(d.wiki.tfa.s)}</p></div></button>` : ''}
    ${d.ayah && installed('quran') ? `<div class="card" style="margin:16px 16px 0;padding:16px"><small style="color:var(--ink2);font-weight:700;font-size:12px">VERSE OF THE DAY · ${esc(d.ayah.ref)}</small><p dir="rtl" style="font-size:22px;line-height:1.9;margin:8px 0">${esc(d.ayah.ar)}</p><small style="color:var(--ink2)">${esc(d.ayah.en)}</small></div>` : ''}
    ${d.wiki && d.wiki.otd ? `<div class="sh"><b>On this day</b></div><div class="group">${d.wiki.otd.slice(0, 3).map(o => `<div class="row"><b class="num" style="color:var(--accent)">${o.y}</b><span class="tx"><small style="color:var(--ink);font-size:14.5px">${esc(o.t)}</small></span></div>`).join('')}</div>` : ''}
    <div class="note" style="text-align:center;padding:16px">Updated ${ago(d.updated)}</div>`;
  b.onclick = e => { const a = e.target.closest('[data-app]'), u = e.target.closest('[data-u]'), vd = e.target.closest('[data-v]'); if (a) launch(a.dataset.app); else if (u) openLink(ctx, u.dataset.u); else if (vd) launch('youtube', { play: vd.dataset.v }); }; }; draw(); } }); } });

// ---------- Sports ----------
const LEAGUES = [['eng.1', 'Premier League'], ['esp.1', 'La Liga'], ['uefa.champions', 'Champions League'], ['ksa.1', 'Saudi Pro League'], ['ita.1', 'Serie A'], ['ger.1', 'Bundesliga'], ['fra.1', 'Ligue 1'], ['jor.1', 'Jordan']];
app({ id: 'sports', name: 'Sports', icon: 'ball', color: ['#22c55e', '#15803d'], group: 'Internet', net: true, desc: 'Live football scores and league tables', open(ctx) { ctx.push({ title: 'Sports', render(b, v) { let lg = Store.get('lg', 'eng.1'), tab = 'scores';
  b.innerHTML = `<div class="chips">${LEAGUES.map(([k, n]) => `<button class="chip ${k === lg ? 'on' : ''}" data-l="${k}">${n}</button>`).join('')}</div><div class="seg"><button data-t="scores" class="on">Scores</button><button data-t="table">Table</button></div><div class="sb2"></div>`;
  const box = $('.sb2', b); let iv;
  const draw = async (quiet) => { if (!quiet) box.innerHTML = skel(5, 70); try {
    if (tab === 'scores') { let games; try { const d = await NET.json(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard`, { ttl: 20000 }); games = (d.events || []).map(ev => { const c = ev.competitions[0], h = c.competitors.find(x => x.homeAway === 'home'), a = c.competitors.find(x => x.homeAway === 'away'); return { h: h.team.shortDisplayName, a: a.team.shortDisplayName, hl: h.team.logo, al: a.team.logo, hs: h.score, as: a.score, st: ev.status.type.shortDetail, state: ev.status.type.state, at: ev.date }; }); }
      catch (e) { const s = DAILY.now && DAILY.now.sports && DAILY.now.sports[lg]; if (!s) throw e; games = s.games; }
      box.innerHTML = games.length ? `<div class="group">${games.map(g => `<div class="row" style="flex-direction:column;align-items:stretch;gap:6px;padding:12px 16px"><div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px;min-width:0">${g.hl ? `<img src="${esc(g.hl)}" alt="" style="width:24px;height:24px">` : ''}<b style="font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g.h)}</b></span><b class="num" style="font-size:20px;padding:2px 10px;border-radius:8px;${g.state === 'in' ? 'background:var(--bad);color:#fff' : ''}">${g.state === 'pre' ? new Date(g.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : `${g.hs ?? 0} – ${g.as ?? 0}`}</b><span style="display:flex;align-items:center;gap:8px;justify-content:flex-end;min-width:0"><b style="font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g.a)}</b>${g.al ? `<img src="${esc(g.al)}" alt="" style="width:24px;height:24px">` : ''}</span></div><small style="text-align:center;color:${g.state === 'in' ? 'var(--bad)' : 'var(--ink2)'};font-weight:600">${g.state === 'pre' ? new Date(g.at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : esc(g.st)}</small></div>`).join('')}</div>` : empty('ball', 'No matches this week', '');
      clearInterval(iv); if (games.some(g => g.state === 'in')) iv = setInterval(() => { if (WM.cur === 'sports') draw(true); }, 30000); }
    else { const d = await NET.json(`https://site.api.espn.com/apis/v2/sports/soccer/${lg}/standings`, { ttl: 600000 }); const en = d.children[0].standings.entries.map(e => { const st = k => (e.stats.find(s => s.name === k) || {}).displayValue || ''; return { t: e.team.shortDisplayName, l: (e.team.logos || [])[0], r: st('rank'), p: st('gamesPlayed'), gd: st('pointDifferential'), pts: st('points') }; }).sort((a, c) => +a.r - +c.r);
      box.innerHTML = `<div class="group"><div class="row" style="min-height:36px;color:var(--ink2);font-size:13px;font-weight:600"><span style="width:22px">#</span><span class="tx">Team</span><span style="width:30px;text-align:end">P</span><span style="width:38px;text-align:end">GD</span><span style="width:36px;text-align:end">Pts</span></div>${en.map(e => `<div class="row" style="min-height:46px"><span class="num" style="width:22px;color:var(--ink2)">${e.r}</span>${e.l ? `<img src="${esc(e.l.href)}" alt="" style="width:20px;height:20px">` : ''}<span class="tx"><b style="font-size:15px">${esc(e.t)}</b></span><span class="num" style="width:30px;text-align:end">${e.p}</span><span class="num" style="width:38px;text-align:end">${e.gd}</span><b class="num" style="width:36px;text-align:end">${e.pts}</b></div>`).join('')}</div>`; }
  } catch (e) { box.innerHTML = ''; box.append(errBox(e, () => draw())); } };
  $$('[data-l]', b).forEach(x => x.onclick = () => { lg = x.dataset.l; Store.set('lg', lg); $$('[data-l]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); });
  $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); draw(); v.onLeave = () => clearInterval(iv); } }); }, close() {} });

// ---------- Weather ----------
app({ id: 'weather', name: 'Weather', icon: 'cloud', color: ['#60a5fa', '#2563eb'], group: 'Internet', net: true, desc: '7-day forecast for anywhere', open(ctx) { ctx.push({ title: 'Weather', actions: [{ icon: 'search', fn: () => ctx.push(placeSearch(ctx)) }], render(b, v) { const draw = async (fresh) => {
  const l = fresh ? await LOC.here() : LOC.get(); b.innerHTML = skel(4, 120); try { const w = await weather(l), c = w.current;
    const hrs = w.hourly.time.map((t, i) => ({ t: new Date(t), v: w.hourly.temperature_2m[i], c: w.hourly.weather_code[i], p: (w.hourly.precipitation_probability || [])[i] })).filter(x => x.t > Date.now() - 36e5).slice(0, 24);
    b.innerHTML = `<div style="text-align:center;padding:4px 0 14px"><small style="font-weight:700;color:var(--ink2)">${esc(l.name)}</small><div style="font-size:92px;font-weight:200;letter-spacing:-.05em;line-height:1" class="num">${Math.round(c.temperature_2m)}°</div><b style="font-size:19px">${WXE(c.weather_code)} ${WX(c.weather_code)[0]}</b><br><small style="color:var(--ink2)">H ${Math.round(w.daily.temperature_2m_max[0])}° · L ${Math.round(w.daily.temperature_2m_min[0])}° · Feels ${Math.round(c.apparent_temperature)}°</small></div>
      <div class="card" style="margin:0 16px"><div class="hscroll" style="padding:14px 12px;gap:18px">${hrs.map((x, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:none;min-width:40px"><small style="color:var(--ink2);font-weight:600">${i ? x.t.toLocaleTimeString('en-US', { hour: 'numeric' }) : 'Now'}</small><span style="font-size:22px">${WXE(x.c)}</span><b class="num">${Math.round(x.v)}°</b>${x.p ? `<small style="color:#2f6bff;font-weight:600">${x.p}%</small>` : ''}</div>`).join('')}</div></div>
      <div class="lab">7-day forecast</div><div class="group">${w.daily.time.map((t, i) => `<div class="row"><b style="width:56px">${i ? new Date(t).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</b><span style="font-size:22px;width:34px">${WXE(w.daily.weather_code[i])}</span><small style="color:#2f6bff;width:40px;font-weight:600">${(w.daily.precipitation_probability_max || [])[i] ? w.daily.precipitation_probability_max[i] + '%' : ''}</small><span class="tx"></span><span class="num" style="color:var(--ink2)">${Math.round(w.daily.temperature_2m_min[i])}°</span><span style="width:60px;height:5px;border-radius:3px;background:linear-gradient(90deg,#60a5fa,#f59e0b);margin:0 8px"></span><b class="num">${Math.round(w.daily.temperature_2m_max[i])}°</b></div>`).join('')}</div>
      <div class="kv" style="margin-top:14px"><div><small>WIND</small><b>${Math.round(c.wind_speed_10m)} km/h</b></div><div><small>HUMIDITY</small><b>${Math.round(c.relative_humidity_2m)}%</b></div><div><small>FEELS</small><b>${Math.round(c.apparent_temperature)}°</b></div></div>
      <div style="padding:16px;display:flex;justify-content:center"><button class="btn sm" data-here>${svg('pin')} Use my location</button></div>`;
    $('[data-here]', b).onclick = () => draw(true); } catch (e) { b.innerHTML = ''; b.append(errBox(e, () => draw())); } }; draw(); v.onShow = () => draw(); } }); } });
function placeSearch(ctx) { return { title: 'Find a place', large: false, render(b) { b.innerHTML = `${field('City or place')}<div class="pr"></div>`; let tm;
  bindField(b, { autofocus: true, onInput: q => { clearTimeout(tm); if (q.length < 2) return; tm = setTimeout(async () => { try { const r = await NET.json(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en`, { native: false }); $('.pr', b).innerHTML = `<div class="group">${(r.results || []).map((p, i) => `<button class="row" data-i="${i}"><span class="tx"><b>${esc(p.name)}</b><small>${esc([p.admin1, p.country].filter(Boolean).join(', '))}</small></span></button>`).join('')}</div>`; $$('[data-i]', b).forEach(x => x.onclick = () => { const p = r.results[x.dataset.i]; Store.set('loc', { lat: p.latitude, lon: p.longitude, name: p.name }); ctx.pop(); buildHome(); }); } catch (e) {} }, 250); } }); } }; }

// ---------- Maps ----------
app({ id: 'maps', name: 'Maps', icon: 'pin', color: ['#34d399', '#0f766e'], group: 'Tools', net: true, desc: 'Live map with place search', open(ctx) { ctx.push({ title: 'Maps', large: false, render(b, v) { v.vb.style.overflow = 'hidden'; v.vb.style.paddingBottom = '0';
  let m = Object.assign({ z: 13 }, LOC.get()); b.style.cssText = 'display:flex;flex-direction:column;height:100%';
  b.innerHTML = `<div style="padding:4px 0 0">${field('Search places, like Petra')}</div><div class="mr" style="max-height:40%;overflow:auto"></div><div style="flex:1;position:relative;min-height:0"><iframe class="mf" title="Map" style="width:100%;height:100%;border:0"></iframe><div style="position:absolute;right:12px;bottom:30px;display:flex;flex-direction:column;gap:8px"><button class="btn" data-me style="width:46px;padding:0;box-shadow:var(--sh-2)">${svg('pin')}</button></div><button class="btn pri sm" data-dir style="position:absolute;left:12px;bottom:30px;box-shadow:var(--sh-2)">${svg('out')} Directions</button></div>`;
  const draw = () => { const s = 360 / Math.pow(2, m.z) * 1.1; $('.mf', b).src = `https://www.openstreetmap.org/export/embed.html?bbox=${[m.lon - s, m.lat - s * .7, m.lon + s, m.lat + s * .7].map(x => x.toFixed(5)).join(',')}&layer=mapnik&marker=${m.lat},${m.lon}`; };
  bindField(b, { onSubmit: async q => { const box = $('.mr', b); box.innerHTML = skel(2, 50); try { const r = await NET.json('https://nominatim.openstreetmap.org/search?format=json&limit=6&q=' + encodeURIComponent(q), { native: false });
    box.innerHTML = r.length ? `<div class="group" style="margin-bottom:8px">${r.map((p, i) => `<button class="row" data-i="${i}"><span class="tx"><b style="font-size:15px">${esc(p.display_name.split(',')[0])}</b><small>${esc(p.display_name.split(',').slice(1, 4).join(','))}</small></span></button>`).join('')}</div>` : empty('pin', 'Nothing found', '');
    $$('[data-i]', box).forEach(x => x.onclick = () => { const p = r[x.dataset.i]; m = { lat: +p.lat, lon: +p.lon, z: 15 }; box.innerHTML = ''; draw(); }); } catch (e) { box.innerHTML = ''; box.append(errBox(e)); } } });
  $('[data-me]', b).onclick = async () => { const l = await LOC.here(); m = { lat: l.lat, lon: l.lon, z: 15 }; draw(); };
  $('[data-dir]', b).onclick = () => openOutside(`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}`); draw(); } }); } });

// ---------- Radio ----------
const RADIO = { a: new Audio(), st: null }; RADIO.a.preload = 'none';
window.NowPlaying = () => RADIO.st ? { title: RADIO.st.name, sub: 'Radio', playing: !RADIO.a.paused } : (window.MusicNow ? MusicNow() : null);
window.NowPlayingToggle = () => { if (RADIO.st) RADIO.a.paused ? RADIO.a.play() : RADIO.a.pause(); else if (window.MusicToggle) MusicToggle(); };
app({ id: 'radio', name: 'Radio', icon: 'radio', color: ['#a78bfa', '#6d28d9'], group: 'Media', net: true, desc: 'Live radio from Jordan and the world', open(ctx) { ctx.push({ title: 'Radio', render(b, v) { let tab = 'JO';
  b.innerHTML = `${field('Search stations or styles')}<div class="seg"><button data-t="JO" class="on">Jordan</button><button data-t="ar">Arabic</button><button data-t="top">World</button><button data-t="fav">Saved</button></div><div class="np"></div><div class="rl"></div>`;
  const np = () => { const s = RADIO.st; $('.np', b).innerHTML = s ? `<div class="card" style="margin:0 16px 12px;padding:12px 14px;display:flex;align-items:center;gap:12px"><span class="ic sm" style="background:linear-gradient(160deg,#a78bfa,#6d28d9)">${svg('radio')}</span><span class="tx" style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</b><small style="color:var(--ink2)">${RADIO.a.paused ? 'Paused' : 'Live now'}</small></span><button class="btn pri" data-pp style="width:52px;padding:0">${svg(RADIO.a.paused ? 'play' : 'pause')}</button></div>` : ''; const p = $('[data-pp]', b); if (p) p.onclick = () => { RADIO.a.paused ? RADIO.a.play() : RADIO.a.pause(); }; };
  ['play', 'pause', 'playing'].forEach(e => RADIO.a.addEventListener(e, np));
  const load = async (q) => { const box = $('.rl', b); box.innerHTML = skel(6, 54); const base = 'https://de1.api.radio-browser.info/json/stations/', o = '&hidebroken=true&order=clickcount&reverse=true&limit=60';
    let list; try { list = tab === 'fav' && !q ? Store.get('rfav', []) : await NET.json(q ? base + 'search?name=' + encodeURIComponent(q) + o : tab === 'JO' ? base + 'search?countrycode=JO' + o : tab === 'ar' ? base + 'search?language=arabic' + o : base + 'topclick/80?hidebroken=true', { native: false, ttl: 600000 }); } catch (e) { box.innerHTML = ''; return box.append(errBox(e, () => load(q))); }
    list = list.filter(s => /^https:/.test(s.url_resolved || '')).slice(0, 50); const favs = Store.get('rfav', []);
    box.innerHTML = list.length ? `<div class="group">${list.map((s, i) => `<button class="row" data-i="${i}">${s.favicon ? `<img src="${esc(s.favicon)}" alt="" style="width:38px;height:38px;border-radius:10px;object-fit:cover;background:var(--sunk)" onerror="this.style.visibility='hidden'">` : `<span class="ic xs" style="background:var(--sunk);color:var(--ink2)">${svg('radio')}</span>`}<span class="tx"><b style="white-space:nowrap">${esc(s.name.trim())}</b><small>${esc([s.state, s.country, (s.tags || '').split(',')[0]].filter(Boolean).join(' · '))}</small></span><span data-fav="${i}" style="color:${favs.some(f => f.stationuuid === s.stationuuid) ? 'var(--accent)' : 'var(--ink3)'}">${svg('heart', 'style="width:22px;height:22px"')}</span></button>`).join('')}</div>` : empty('radio', tab === 'fav' ? 'No saved stations' : 'No stations found', tab === 'fav' ? 'Tap the heart on any station.' : '');
    $$('[data-i]', box).forEach(x => x.onclick = e => { const s = list[x.dataset.i]; if (e.target.closest('[data-fav]')) { const f = Store.get('rfav', []), k = f.findIndex(y => y.stationuuid === s.stationuuid); k >= 0 ? f.splice(k, 1) : f.unshift(s); Store.set('rfav', f); return load(q); }
      HW.tap(); RADIO.st = s; RADIO.a.src = s.url_resolved; RADIO.a.play().catch(() => toast('This station isn’t answering')); if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: 'QOS Radio' }); np(); }); };
  bindField(b, { onSubmit: q => load(q) }); $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); load(); }); np(); load(); } }); } });

// ---------- Translate ----------
const LANGS = [['auto', 'Detect'], ['ar', 'Arabic'], ['en', 'English'], ['fr', 'French'], ['es', 'Spanish'], ['de', 'German'], ['tr', 'Turkish'], ['it', 'Italian'], ['ru', 'Russian'], ['zh-CN', 'Chinese'], ['ja', 'Japanese'], ['ko', 'Korean'], ['hi', 'Hindi'], ['ur', 'Urdu'], ['fa', 'Persian'], ['he', 'Hebrew'], ['pt', 'Portuguese'], ['nl', 'Dutch'], ['id', 'Indonesian']];
async function translateText(q, sl, tl) { try { const r = await NET.json(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(q)}`, { native: false, ttl: 864e5 }); return r[0].map(x => x[0]).join(''); }
  catch (e) { const r = await NET.json(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${sl === 'auto' ? 'en' : sl}|${tl}`, { native: false }); return r.responseData.translatedText; } }
app({ id: 'translate', name: 'Translate', icon: 'lang', color: ['#2dd4bf', '#0369a1'], group: 'Tools', net: true, desc: 'Arabic ⇄ English and 100+ languages', open(ctx) { ctx.push({ title: 'Translate', render(b) {
  const opt = (sel, auto) => LANGS.filter(l => auto || l[0] !== 'auto').map(([c, n]) => `<option value="${c}" ${c === sel ? 'selected' : ''}>${n}</option>`).join('');
  b.innerHTML = `<div style="display:flex;gap:8px;align-items:center;padding:0 16px 12px"><select class="field" id="sl" style="flex:1">${opt('auto', 1)}</select><button class="btn" id="sw" style="width:48px;padding:0">${svg('swap')}</button><select class="field" id="tl" style="flex:1">${opt('ar')}</select></div>
    <div class="card" style="margin:0 16px"><textarea class="field" id="tx" placeholder="Type or paste text" style="background:transparent;min-height:130px;box-shadow:none" dir="auto"></textarea><div style="display:flex;gap:8px;padding:0 12px 12px"><button class="btn sm" id="mic">${svg('mic')}</button><span style="flex:1"></span><button class="btn sm pri" id="go">Translate</button></div></div>
    <div class="card" style="margin:12px 16px 0;padding:16px;min-height:120px"><div id="out" dir="auto" style="font-size:20px;line-height:1.45;white-space:pre-wrap;color:var(--ink2)">Translation appears here</div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn sm" id="cp">${svg('link')} Copy</button><button class="btn sm" id="say">${svg('vol')} Listen</button></div></div><div class="lab">Recent</div><div class="group th"></div>`;
  const sl = $('#sl', b), tl = $('#tl', b), tx = $('#tx', b), out = $('#out', b);
  const hist = () => { const hh = Store.get('trh', []); $('.th', b).innerHTML = hh.slice(0, 8).map((x, i) => `<button class="row" data-i="${i}"><span class="tx"><b dir="auto" style="font-weight:500">${esc(x[0])}</b><small dir="auto">${esc(x[1])}</small></span></button>`).join('') || '<div class="row"><small style="color:var(--ink2)">Nothing yet</small></div>'; $$('.th [data-i]', b).forEach(r => r.onclick = () => { tx.value = Store.get('trh', [])[r.dataset.i][0]; go(); }); };
  const go = async () => { const q = tx.value.trim(); if (!q) return; out.style.color = 'var(--ink)'; out.textContent = '…'; try { const t = await translateText(q, sl.value, tl.value); out.textContent = t; const hh = Store.get('trh', []); hh.unshift([q, t]); Store.set('trh', hh.slice(0, 30)); hist(); } catch (e) { out.textContent = NET.why(e); } };
  let tm; tx.oninput = () => { clearTimeout(tm); if (tx.value.trim().length > 1) tm = setTimeout(go, 900); }; $('#go', b).onclick = go;
  $('#sw', b).onclick = () => { if (sl.value === 'auto') sl.value = 'en'; const a = sl.value; sl.value = tl.value; tl.value = a; if (out.textContent && out.textContent !== '…') tx.value = out.textContent; go(); };
  $('#cp', b).onclick = () => copy(out.textContent); $('#say', b).onclick = () => { if (!window.speechSynthesis) return toast('No voice here'); const u = new SpeechSynthesisUtterance(out.textContent); u.lang = tl.value; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  $('#mic', b).onclick = () => voice(t => { tx.value = t; go(); }); hist(); } }); } });

// ---------- Dictionary ----------
app({ id: 'dict', name: 'Dictionary', icon: 'book', color: ['#fbbf24', '#b45309'], group: 'Tools', net: true, desc: 'Meanings, examples and pronunciation', open(ctx) { ctx.push({ title: 'Dictionary', render(b) { b.innerHTML = `${field('Look up an English word')}<div class="dr"></div>`;
  const look = async (w, wod) => { const box = $('.dr', b); box.innerHTML = skel(4, 60); try { const r = await NET.json('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w.toLowerCase()), { native: false, ttl: 864e5 }), e = r[0], au = (e.phonetics || []).find(p => p.audio);
    box.innerHTML = `<div style="padding:4px 18px">${wod ? '<small style="color:var(--accent);font-weight:700">WORD OF THE DAY</small>' : ''}<div style="display:flex;align-items:center;gap:12px"><b style="font-size:36px;letter-spacing:-.02em">${esc(e.word)}</b>${au ? `<button class="btn sm" data-au>${svg('vol')}</button>` : ''}</div><span style="color:var(--ink2);font-family:var(--mono)">${esc(e.phonetic || '')}</span></div>
      ${e.meanings.map(m => `<div class="lab">${esc(m.partOfSpeech)}</div><div class="group">${m.definitions.slice(0, 4).map(d => `<div class="row" style="align-items:flex-start"><span class="tx"><span style="font-size:15.5px;line-height:1.45">${esc(d.definition)}</span>${d.example ? `<small style="font-style:italic;margin-top:4px">“${esc(d.example)}”</small>` : ''}</span></div>`).join('')}</div>${m.synonyms && m.synonyms.length ? `<div class="chips" style="padding-top:10px">${m.synonyms.slice(0, 8).map(s => `<button class="chip" data-w="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}`).join('')}
      <div style="padding:16px"><button class="btn blk" data-tr>${svg('lang')} Translate to Arabic</button></div>`;
    const a = $('[data-au]', box); if (a) a.onclick = () => new Audio(au.audio).play().catch(() => {}); $$('[data-w]', box).forEach(x => x.onclick = () => look(x.dataset.w));
    $('[data-tr]', box).onclick = async () => { try { alertBox(e.word, await translateText(e.word, 'en', 'ar')); } catch (er) { toast(NET.why(er)); } };
  } catch (e) { box.innerHTML = /404/.test(e.message) ? empty('book', 'No entry for “' + w + '”', 'Check the spelling.') : ''; if (!/404/.test(e.message)) box.append(errBox(e, () => look(w))); } };
  bindField(b, { onSubmit: look }); look(['serendipity', 'ephemeral', 'resilient', 'luminous', 'candid', 'wander', 'gravity', 'quiet', 'spark', 'harbor'][new Date().getDate() % 10], true); } }); } });

// ---------- Markets ----------
app({ id: 'markets', name: 'Markets', icon: 'chart', color: ['#10b981', '#065f46'], group: 'Tools', net: true, desc: 'Gold in JD, Bitcoin, currencies live', open(ctx) { ctx.push({ title: 'Markets', actions: [{ icon: 'refresh', fn: () => ctx.top().onShow(true) }], render(b, v) { const draw = async (force) => { if (force) NET.mem.clear(); b.innerHTML = skel(6, 60);
  try { let c, fx; try { [c, fx] = await Promise.all([NET.json('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,pax-gold&vs_currencies=usd&include_24hr_change=true', { native: false, ttl: 60000 }), NET.json('https://open.er-api.com/v6/latest/USD', { native: false, ttl: 600000 }).then(x => x.rates)]); } catch (e) { const d = DAILY.now; if (!d || !d.crypto) throw e; c = d.crypto; fx = d.fx; }
    const j = fx.JOD, n = (x, dd = 2) => Number(x).toLocaleString('en-US', { maximumFractionDigits: dd }), ch = x => x == null ? '' : `<small style="color:${x >= 0 ? 'var(--good)' : 'var(--bad)'};font-weight:700">${x >= 0 ? '▲' : '▼'} ${Math.abs(x).toFixed(2)}%</small>`, g = c['pax-gold'].usd / 31.1035 * j;
    const row = (name, sub, val, extra = '') => `<div class="row"><span class="tx"><b>${name}</b><small>${sub}</small></span><span style="text-align:end;display:flex;flex-direction:column"><b class="num">${val}</b>${extra}</span></div>`;
    b.innerHTML = `<div class="lab">Gold (JD)</div><div class="group">${row('24K', 'per gram', n(g) + ' JD', ch(c['pax-gold'].usd_24h_change))}${row('21K', 'per gram', n(g * .875) + ' JD')}${row('18K', 'per gram', n(g * .75) + ' JD')}${row('Ounce', 'in US dollars', '$' + n(c['pax-gold'].usd))}</div>
      <div class="lab">Crypto</div><div class="group">${[['bitcoin', 'Bitcoin', 'BTC'], ['ethereum', 'Ethereum', 'ETH'], ['solana', 'Solana', 'SOL']].map(([k, nm, s]) => row(nm, s + ' · ' + n(c[k].usd * j) + ' JD', '$' + n(c[k].usd), ch(c[k].usd_24h_change))).join('')}</div>
      <div class="lab">1 Jordanian dinar</div><div class="group">${[['USD', 'US dollar'], ['EUR', 'Euro'], ['SAR', 'Saudi riyal'], ['AED', 'UAE dirham'], ['EGP', 'Egyptian pound'], ['TRY', 'Turkish lira'], ['GBP', 'British pound'], ['KWD', 'Kuwaiti dinar']].filter(([k]) => fx[k]).map(([k, nm]) => row(nm, k, n(fx[k] / j, 3) + ' ' + k)).join('')}</div>
      <div class="note">Gold follows the world price (PAXG); shops add making charges. Not financial advice.</div>`; } catch (e) { b.innerHTML = ''; b.append(errBox(e, () => draw(true))); } }; v.onShow = draw; draw(); } }); } });

// ---------- Ask (Claude, inside the Claude app) ----------
app({ id: 'ask', name: 'Ask', icon: 'spark', color: ['#f472b6', '#7c3aed'], group: 'Tools', desc: 'Ask Claude anything (works in the Claude app)', open(ctx) { ctx.push({ title: 'Ask', render(b) { const msgs = Store.get('askm', []);
  b.innerHTML = `<div class="am" style="display:flex;flex-direction:column;gap:10px;padding:0 16px 120px"></div><div style="position:absolute;left:0;right:0;bottom:22px;padding:8px 12px;background:var(--bg)"><div class="sbar" style="margin:0">${svg('spark')}<input placeholder="Ask anything" enterkeyhint="send"><button class="x" data-send>${svg('chev')}</button></div></div>`;
  const draw = () => { $('.am', b).innerHTML = msgs.length ? msgs.map(m => `<div dir="auto" style="align-self:${m.r === 'user' ? 'flex-end' : 'flex-start'};max-width:85%;padding:10px 14px;border-radius:18px;background:${m.r === 'user' ? 'var(--accent);color:var(--on-accent)' : 'var(--surface)'};box-shadow:var(--sh-1);white-space:pre-wrap;line-height:1.45">${esc(m.c)}</div>`).join('') : empty('spark', 'Ask anything', IN_CLAUDE ? 'Answers come from Claude.' : 'Ask works when QOS runs inside the Claude app.'); b.parentElement.scrollTop = 1e9; };
  const send = async () => { const i = $('input', b), q = i.value.trim(); if (!q) return; i.value = ''; msgs.push({ r: 'user', c: q }); draw(); const ai = window.claude && window.claude.use ? await window.claude.use('sample').catch(() => null) : null;
    const m = { r: 'assistant', c: '…' }; msgs.push(m); draw(); if (!ai) { m.c = 'Ask only works inside the Claude app. Search is in the Browser.'; draw(); return; }
    try { await ai(msgs.slice(-10).filter(x => x !== m).map(x => ({ role: x.r, content: x.c })), { modelTier: 'quick', onText: ({ text }) => { m.c = text; draw(); } }); Store.set('askm', msgs.slice(-40)); } catch (e) { m.c = e.code === 'rate_limited' ? 'Too many questions. Wait a moment.' : 'Couldn’t get an answer.'; draw(); } };
  $('input', b).onkeydown = e => { if (e.key === 'Enter') send(); }; $('[data-send]', b).onclick = send; draw(); } }); } });

// ---------- home widgets ----------
WIDGETS.push({ id: 'clock', render(el) { const t = () => { const d = new Date(); el.innerHTML = `<small>${d.toLocaleDateString('en-US', { weekday: 'long' })}</small><span class="big num">${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</span><span class="mid">${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span>`; }; t(); clearInterval(el._iv); el._iv = setInterval(() => { if (el.isConnected) t(); else clearInterval(el._iv); }, 10000); }, open: () => launch('clock') });
WIDGETS.push({ id: 'wx', render(el) { const c = Store.get('wxw', null); const paint = w => { if (!w) { el.innerHTML = `<small>${esc(LOC.get().name)}</small><span class="big">--°</span><span class="mid">Weather</span>`; return; } el.innerHTML = `<small>${esc(LOC.get().name)}</small><span class="big num">${w.t}°</span><span class="mid">${WXE(w.c)} ${WX(w.c)[0]}<br><small style="text-transform:none;letter-spacing:0">H ${w.hi}° L ${w.lo}°</small></span>`; };
  paint(c); if (!c || Date.now() - c.at > 15 * 60000) weather().then(w => { const x = { t: Math.round(w.current.temperature_2m), c: w.current.weather_code, hi: Math.round(w.daily.temperature_2m_max[0]), lo: Math.round(w.daily.temperature_2m_min[0]), at: Date.now() }; Store.set('wxw', x); if (el.isConnected) paint(x); }).catch(() => {}); }, open: () => launch('weather') });
WIDGETS.push({ id: 'top', render(el) { el.classList.add('wide'); const paint = d => { const n = d && d.news && (d.news.jordan || [])[0]; el.innerHTML = n ? `${iconHTML('news', 'sm')}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><small>Top story · ${ago(n.at)}</small><span class="mid" dir="auto" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(n.t)}</span></span>` : `${iconHTML('today', 'sm')}<span class="mid">Today: news, videos, scores</span>`; el.dataset.u = n ? n.u : ''; };
  paint(DAILY.now); DAILY.load().then(d => el.isConnected && paint(d)); }, open: el => el.dataset.u ? launch('web', el.dataset.u) : launch('today') });

// QOS 7 · everyday apps · © 2026 Zaid
// ---------- blob storage (photos, recordings) ----------
const DB = (() => { let db; const open = () => db ? Promise.resolve(db) : new Promise((res, rej) => { const r = indexedDB.open('qos6', 1); r.onupgradeneeded = () => { ['photos', 'rec'].forEach(s => r.result.createObjectStore(s, { keyPath: 'id' })); }; r.onsuccess = () => res(db = r.result); r.onerror = () => rej(r.error); });
  const tx = async (s, mode, f) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(s, mode), q = f(t.objectStore(s)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  return { all: s => tx(s, 'readonly', o => o.getAll()).then(l => (l || []).sort((a, b) => b.id - a.id)), put: (s, v) => tx(s, 'readwrite', o => o.put(v)), del: (s, id) => tx(s, 'readwrite', o => o.delete(id)) }; })();

// ---------- Notes ----------
app({ id: 'notes', name: 'Notes', icon: 'note', color: ['#fde047', '#eab308'], core: true, group: 'Tools', desc: 'Quick notes that save as you type', open(ctx, arg) { ctx.push(notesList(ctx)); if (arg && arg.id) ctx.push(noteEdit(ctx, arg.id)); }, reopen(ctx, arg) { if (arg && arg.id) ctx.push(noteEdit(ctx, arg.id)); } });
if (!Store.get('notes', null)) Store.set('notes', [{ id: 1, t: 'Welcome to QOS 7', b: 'Everything here saves as you type.\n\nTry: Search on the home screen finds your notes too.', at: Date.now(), pin: true }]);
function notesList(ctx) { return { title: 'Notes', actions: [{ icon: 'plus', fn: () => { const n = Store.get('notes', []), id = Date.now(); n.unshift({ id, t: '', b: '', at: id }); Store.set('notes', n); ctx.push(noteEdit(ctx, id)); } }], render(b, v) {
  const draw = () => { const q = ($('.sbar input', b) || { value: '' }).value.toLowerCase(), n = Store.get('notes', []).filter(x => (x.t + x.b).toLowerCase().includes(q)).sort((a, c) => (c.pin - a.pin) || (c.at - a.at));
    $('.nl', b).innerHTML = n.length ? `<div class="group">${n.map(x => `<button class="row" data-id="${x.id}"><span class="tx"><b>${x.pin ? '📌 ' : ''}${esc(x.t || (x.b || '').split('\n')[0] || 'New note')}</b><small>${new Date(x.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${esc((x.b || '').replace(/\n/g, ' ').slice(0, 70) || 'No text')}</small></span></button>`).join('')}</div><div class="note" style="text-align:center">${n.length} note${n.length === 1 ? '' : 's'}</div>` : empty('note', 'No notes', 'Tap + to write one.');
    $$('[data-id]', b).forEach(x => press(x, () => ctx.push(noteEdit(ctx, +x.dataset.id)), async () => { const all = Store.get('notes', []), k = all.findIndex(y => y.id === +x.dataset.id), r = await sheet(all[k].t || 'Note', [{ t: all[k].pin ? 'Unpin' : 'Pin', icon: 'star' }, { t: 'Share', icon: 'share' }, { t: 'Delete', icon: 'trash', danger: true }]); if (r === 0) all[k].pin = !all[k].pin; if (r === 1) navigator.share ? navigator.share({ text: all[k].t + '\n' + all[k].b }).catch(() => {}) : copy(all[k].b); if (r === 2) all.splice(k, 1); Store.set('notes', all); draw(); })); };
  b.innerHTML = `${field('Search notes')}<div class="nl"></div>`; bindField(b, { onInput: draw }); draw(); v.onShow = draw; } }; }
function noteEdit(ctx, id) { return { title: 'Note', large: false, actions: [{ icon: 'share', fn: () => { const n = Store.get('notes', []).find(x => x.id === id); navigator.share ? navigator.share({ text: n.t + '\n' + n.b }).catch(() => {}) : copy(n.b); } }, { icon: 'trash', fn: async () => { if (await ask('Delete this note?', '', { ok: 'Delete', danger: true })) { Store.set('notes', Store.get('notes', []).filter(x => x.id !== id)); ctx.pop(); } } }], render(b) {
  const n = Store.get('notes', []).find(x => x.id === id) || { t: '', b: '' };
  b.innerHTML = `<div style="padding:0 18px"><small style="color:var(--ink3)">${new Date(n.at || Date.now()).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small><input class="nt" dir="auto" placeholder="Title" value="${esc(n.t)}" style="width:100%;border:0;background:none;font-size:28px;font-weight:700;outline:none;padding:6px 0"><textarea class="nb" dir="auto" placeholder="Start writing" style="width:100%;min-height:60vh;border:0;background:none;font-size:17px;line-height:1.6;outline:none;resize:none">${esc(n.b)}</textarea></div>`;
  let tm; const save2 = () => { clearTimeout(tm); tm = setTimeout(() => { const all = Store.get('notes', []), k = all.findIndex(x => x.id === id); if (k < 0) return; all[k].t = $('.nt', b).value; all[k].b = $('.nb', b).value; all[k].at = Date.now(); Store.set('notes', all); }, 250); };
  $('.nt', b).oninput = save2; $('.nb', b).oninput = save2; if (!n.t && !n.b) setTimeout(() => $('.nt', b).focus(), 400); } }; }

// ---------- Files ----------
app({ id: 'files', name: 'Files', icon: 'folder', color: ['#60a5fa', '#1d4ed8'], core: true, group: 'Tools', desc: 'Your notes, photos, recordings and files', open(ctx) { ctx.push({ title: 'Files', render(b, v) { const draw = async () => { const [ph, rc] = await Promise.all([DB.all('photos').catch(() => []), DB.all('rec').catch(() => [])]), notes = Store.get('notes', []), docs = Store.get('docs', []);
  b.innerHTML = `${field('Search files')}<div class="lab">Places</div><div class="group">${[['photo', 'Photos', ph.length + (ph.length === 1 ? ' item' : ' items'), 'photos'], ['wave', 'Recordings', rc.length + (rc.length === 1 ? ' item' : ' items'), 'recorder'], ['note', 'Notes', notes.length + (notes.length === 1 ? ' item' : ' items'), 'notes'], ['folder', 'Documents', docs.length + (docs.length === 1 ? ' item' : ' items'), 'docs']].map(([ic, n, s, go]) => `<button class="row" data-go="${go}">${svg(ic, 'style="width:24px;height:24px;color:var(--accent)"')}<span class="tx"><b>${n}</b><small>${s}</small></span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>
    <div class="lab">Storage</div><div class="group"><div class="row"><span class="tx"><b>${(Store.bytes() / 1024).toFixed(0)} KB used</b><small>Plus photos and recordings in the phone’s database</small></span></div></div>`;
  bindField(b, { onSubmit: q => launch('search', q) }); $$('[data-go]', b).forEach(x => x.onclick = () => x.dataset.go === 'docs' ? ctx.push(docsView(ctx)) : launch(x.dataset.go)); }; draw(); v.onShow = draw; } }); } });
function docsView(ctx) { return { title: 'Documents', actions: [{ icon: 'plus', fn: async () => { const n = await dialog('New text file', '', { input: 'Untitled.txt', ok: 'Create', cancel: 'Cancel' }); if (n) { const d = Store.get('docs', []); d.unshift({ id: Date.now(), n, b: '' }); Store.set('docs', d); ctx.top().onShow(); } } }], render(b, v) { const draw = () => { const d = Store.get('docs', []);
  b.innerHTML = d.length ? `<div class="group">${d.map(x => `<button class="row" data-id="${x.id}">${svg('note', 'style="width:22px;height:22px;color:var(--ink2)"')}<span class="tx"><b>${esc(x.n)}</b><small>${x.b.length} characters</small></span></button>`).join('')}</div>` : empty('folder', 'No documents', 'Tap + to make a text file.');
  $$('[data-id]', b).forEach(x => press(x, () => ctx.push(docEdit(ctx, +x.dataset.id)), async () => { if (await ask('Delete file?', '', { ok: 'Delete', danger: true })) { Store.set('docs', Store.get('docs', []).filter(y => y.id !== +x.dataset.id)); draw(); } })); }; draw(); v.onShow = draw; } }; }
function docEdit(ctx, id) { const d0 = Store.get('docs', []).find(x => x.id === id); return { title: d0.n, large: false, render(b) { b.innerHTML = `<textarea class="field" style="margin:0 16px;width:calc(100% - 32px);min-height:70vh;font-family:var(--mono);font-size:14px" dir="auto">${esc(d0.b)}</textarea>`; $('textarea', b).oninput = e => { const d = Store.get('docs', []), k = d.findIndex(x => x.id === id); d[k].b = e.target.value; Store.set('docs', d); }; } }; }

// ---------- Calculator ----------
app({ id: 'calc', name: 'Calculator', icon: 'calc', color: ['#f97316', '#c2410c'], core: true, group: 'Tools', desc: 'Calculator with history', open(ctx) { ctx.push({ title: 'Calculator', large: false, render(b, v) { let e = '', last = null;
  const keys = ['AC', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '%', '0', '.', '='];
  b.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;justify-content:flex-end;padding:0 16px 10px;min-height:calc(100vh - 140px)"><div class="ch" style="color:var(--ink3);text-align:right;font-size:15px;max-height:120px;overflow:auto"></div><div class="ce num" style="text-align:right;color:var(--ink2);font-size:22px;min-height:30px;overflow-wrap:anywhere"></div><div class="cr num" style="text-align:right;font-size:64px;font-weight:300;letter-spacing:-.03em;min-height:80px;overflow-wrap:anywhere;line-height:1.15">0</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:10px">${keys.map(k => `<button data-k="${k}" style="height:74px;border-radius:37px;font-size:28px;font-weight:500;background:${/[÷×−+=]/.test(k) ? 'var(--accent);color:var(--on-accent)' : /AC|\(|\)|%/.test(k) ? 'var(--sunk)' : 'var(--surface);box-shadow:var(--sh-1)'}">${k}</button>`).join('')}</div></div>`;
  const calc = s => { const x = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)'); if (!/^[\d+\-*/().\s]*$/.test(x)) return null; try { const r = Function('"use strict";return(' + x + ')')(); return isFinite(r) ? +r.toPrecision(12) : null; } catch (er) { return null; } };
  const hist = () => { $('.ch', b).innerHTML = Store.get('calch', []).slice(0, 5).reverse().map(x => `<div>${esc(x)}</div>`).join(''); };
  const show = () => { $('.ce', b).textContent = e; const r = calc(e); $('.cr', b).textContent = last != null && !e ? last : (r != null && e ? r.toLocaleString('en-US', { maximumFractionDigits: 10 }) : e || '0'); };
  $$('[data-k]', b).forEach(x => press(x, () => { const k = x.dataset.k; if (k === 'AC') { e = ''; last = null; } else if (k === '=') { const r = calc(e); if (r != null) { const h2 = Store.get('calch', []); h2.unshift(e + ' = ' + r); Store.set('calch', h2.slice(0, 30)); hist(); last = r.toLocaleString('en-US', { maximumFractionDigits: 10 }); e = String(r); $('.cr', b).textContent = last; $('.ce', b).textContent = ''; return; } else HW.buzz(40); } else e += k; show(); }));
  hist(); } }); } });

// ---------- Camera ----------
const FILTERS = [['none', 'Normal'], ['mono', 'Mono'], ['bit', '1-bit'], ['warm', 'Warm'], ['vivid', 'Vivid']];
function applyFilter(c, f) { if (f === 'none') return; const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  if (f === 'bit') { const W = c.width, H = c.height, g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = p[i * 4] * .299 + p[i * 4 + 1] * .587 + p[i * 4 + 2] * .114; for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const i = y * W + xx, o = g[i], n = o < 128 ? 0 : 255, er = (o - n) / 8; g[i] = n; [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]].forEach(([a, bb]) => { const x2 = xx + a, y2 = y + bb; if (x2 >= 0 && x2 < W && y2 < H) g[y2 * W + x2] += er; }); } for (let i = 0; i < g.length; i++) { p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = g[i] > 127 ? 255 : 0; } }
  else for (let i = 0; i < p.length; i += 4) { const r = p[i], gg = p[i + 1], bb = p[i + 2]; if (f === 'mono') { const l = r * .299 + gg * .587 + bb * .114; p[i] = p[i + 1] = p[i + 2] = clamp((l - 128) * 1.15 + 128, 0, 255); } if (f === 'warm') { p[i] = clamp(r * 1.1 + 12, 0, 255); p[i + 2] = clamp(bb * .85, 0, 255); } if (f === 'vivid') { const l = (r + gg + bb) / 3; p[i] = clamp(l + (r - l) * 1.5, 0, 255); p[i + 1] = clamp(l + (gg - l) * 1.5, 0, 255); p[i + 2] = clamp(l + (bb - l) * 1.5, 0, 255); } }
  x.putImageData(d, 0, 0); }
app({ id: 'camera', name: 'Camera', icon: 'camera', color: ['#52525b', '#18181b'], core: true, group: 'Media', desc: 'Photos with live filters', open(ctx) { ctx.push({ title: 'Camera', large: false, render(b, v) { let stream = null, facing = 'environment', filt = 'none';
  v.vb.style.background = '#000'; b.innerHTML = `<div style="position:relative;background:#000;aspect-ratio:3/4;max-height:calc(100dvh - 280px);margin:0 auto;overflow:hidden"><video playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video><canvas class="pv" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none"></canvas><div class="cm" style="position:absolute;inset:0;display:none;place-items:center;color:#fff;text-align:center;padding:30px"></div></div>
    <div class="chips camchips" style="padding:14px 16px;justify-content:center">${FILTERS.map(([k, n]) => `<button class="chip ${k === filt ? 'on' : ''}" data-f="${k}" style="background:${k === filt ? '#fff' : 'rgba(255,255,255,.15)'};color:${k === filt ? '#000' : '#fff'}">${n}</button>`).join('')}</div>
    <div style="display:flex;align-items:center;justify-content:space-around;padding:6px 20px 30px"><button class="lastp" style="width:52px;height:52px;border-radius:12px;background:#222;overflow:hidden"></button><button class="shut" aria-label="Take photo" style="width:78px;height:78px;border-radius:50%;border:5px solid #fff;background:rgba(255,255,255,.25)"></button><button class="flip" aria-label="Switch camera" style="width:52px;height:52px;border-radius:50%;background:#222;color:#fff;display:grid;place-items:center">${svg('refresh')}</button></div><input type="file" accept="image/*" capture="environment" class="hide">`;
  const vid = $('video', b), pv = $('.pv', b), msg = $('.cm', b);
  const last = async () => { const ph = await DB.all('photos').catch(() => []); $('.lastp', b).innerHTML = ph[0] ? `<img src="${URL.createObjectURL(ph[0].blob)}" style="width:100%;height:100%;object-fit:cover">` : ''; };
  const start = async () => { stop(); try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1440 } }, audio: false }); vid.srcObject = stream; vid.style.transform = facing === 'user' ? 'scaleX(-1)' : ''; msg.style.display = 'none'; preview(); } catch (e) { msg.style.display = 'grid'; msg.innerHTML = `<div>${svg('camera', 'style="width:48px;height:48px"')}<p>Camera access is off.<br>Tap the shutter to take a photo with your phone’s camera instead.</p></div>`; } };
  const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  let raf; const preview = () => { cancelAnimationFrame(raf); if (filt === 'none' || !stream) { pv.style.display = 'none'; return; } pv.style.display = 'block'; const w = 240, hh = 320; pv.width = w; pv.height = hh; const x = pv.getContext('2d');
    const loop = () => { if (!stream || filt === 'none' || !b.isConnected) return; const vw = vid.videoWidth, vh = vid.videoHeight; if (vw) { const s = Math.max(w / vw, hh / vh); x.save(); if (facing === 'user') { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(vid, (w - vw * s) / 2, (hh - vh * s) / 2, vw * s, vh * s); x.restore(); applyFilter(pv, filt); } raf = requestAnimationFrame(loop); }; loop(); };
  const savePhoto = async c => { applyFilter(c, filt); c.toBlob(async blob => { await DB.put('photos', { id: Date.now(), blob, f: filt }); HW.tone(1200, .05, .05); toast('Saved to Photos'); last(); }, 'image/jpeg', .9); };
  $('.shut', b).onclick = () => { if (!stream) return $('input', b).click(); const vw = vid.videoWidth, vh = vid.videoHeight, c = document.createElement('canvas'), W = filt === 'bit' ? 480 : vw, H = filt === 'bit' ? Math.round(480 * vh / vw) : vh; c.width = W; c.height = H; const x = c.getContext('2d'); if (facing === 'user') { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(vid, 0, 0, W, H); b.animate([{ opacity: .2 }, { opacity: 1 }], 200); savePhoto(c); };
  $('input', b).onchange = e => { const f = e.target.files[0]; if (!f) return; const im = new Image(); im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); savePhoto(c); }; im.src = URL.createObjectURL(f); };
  $('.flip', b).onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; start(); }; $('.lastp', b).onclick = () => launch('photos');
  $$('[data-f]', b).forEach(x => x.onclick = () => { filt = x.dataset.f; $$('[data-f]', b).forEach(y => { const on = y === x; y.classList.toggle('on', on); y.style.background = on ? '#fff' : 'rgba(255,255,255,.15)'; y.style.color = on ? '#000' : '#fff'; }); preview(); });
  v.onLeave = stop; v.win.stopCam = stop; v.win.startCam = start; start(); last(); } }); }, hide(ctx) { ctx.win.stopCam && ctx.win.stopCam(); }, show(ctx) { ctx.win.startCam && ctx.win.startCam(); }, close(ctx) { ctx.win.stopCam && ctx.win.stopCam(); } });

// ---------- Photos ----------
app({ id: 'photos', name: 'Photos', icon: 'photo', color: ['#f472b6', '#f59e0b'], group: 'Media', desc: 'Your photos and drawings', open(ctx) { ctx.push({ title: 'Photos', render(b, v) { const draw = async () => { const ph = await DB.all('photos').catch(() => []);
  b.innerHTML = ph.length ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${ph.map((p, i) => `<button data-i="${i}" style="aspect-ratio:1;overflow:hidden;background:var(--sunk)"><img loading="lazy" src="${URL.createObjectURL(p.blob)}" style="width:100%;height:100%;object-fit:cover"></button>`).join('')}</div><div class="note" style="text-align:center;padding:16px">${ph.length} photos</div>` : empty('photo', 'No photos yet', 'Take some with Camera or draw in Paint.', 'Open Camera');
  const e = $('[data-empty]', b); if (e) e.onclick = () => launch('camera'); $$('[data-i]', b).forEach(x => x.onclick = () => ctx.push(photoView(ctx, ph, +x.dataset.i))); }; draw(); v.onShow = draw; } }); } });
function photoView(ctx, ph, i) { const p = ph[i], url = URL.createObjectURL(p.blob); return { title: new Date(p.id).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), large: false, actions: [{ icon: 'share', fn: async () => { const f = new File([p.blob], 'QOS-' + p.id + '.jpg', { type: p.blob.type }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); } } }, { icon: 'trash', fn: async () => { if (await ask('Delete photo?', '', { ok: 'Delete', danger: true })) { await DB.del('photos', p.id); ctx.pop(); } } }],
  render(b, v) { v.vb.style.background = '#000'; b.innerHTML = `<div style="min-height:calc(100vh - 150px);display:grid;place-items:center;touch-action:pan-y"><img src="${url}" style="max-width:100%;max-height:78vh;${p.f === 'bit' ? 'image-rendering:pixelated' : ''}"></div>`;
    let x0 = null; b.onpointerdown = e => x0 = e.clientX; b.onpointerup = e => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (d < -60 && i < ph.length - 1) ctx.replace(photoView(ctx, ph, i + 1)); if (d > 60 && i > 0) ctx.replace(photoView(ctx, ph, i - 1)); }; } }; }

// ---------- Clock ----------
const CITIES = [['Amman', 'Asia/Amman'], ['Dubai', 'Asia/Dubai'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['Tokyo', 'Asia/Tokyo']];
app({ id: 'clock', name: 'Clock', icon: 'clock', color: ['#27272a', '#09090b'], core: true, group: 'Tools', desc: 'World clock, alarms, timer, stopwatch', open(ctx) { ctx.push({ title: 'Clock', render(b, v) { let tab = 'world', iv;
  b.innerHTML = `<div class="seg">${[['world', 'World'], ['alarm', 'Alarms'], ['timer', 'Timer'], ['sw', 'Stopwatch']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="cb"></div>`;
  const box = $('.cb', b);
  const draw = () => { clearInterval(iv);
    if (tab === 'world') { const paint = () => { box.innerHTML = `<div style="text-align:center;padding:10px 0 18px"><div class="num" style="font-size:clamp(40px,15vw,72px);white-space:nowrap;font-weight:200;letter-spacing:-.04em">${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</div><small style="color:var(--ink2);font-weight:600">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · ${(() => { try { return new Date().toLocaleDateString('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } })()}</small></div><div class="group">${Store.get('cities', CITIES).map(([n, tz]) => `<div class="row"><span class="tx"><b>${n}</b><small>${new Date().toLocaleDateString('en-US', { timeZone: tz, weekday: 'short' })}</small></span><b class="num" style="font-size:26px;font-weight:400">${new Date().toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' })}</b></div>`).join('')}</div>`; }; paint(); iv = setInterval(paint, 1000); }
    if (tab === 'alarm') { const al = Store.get('alarms', []); box.innerHTML = `<div class="group">${al.map((a, i) => `<div class="row"><span class="tx"><b class="num" style="font-size:32px;font-weight:300">${a.t}</b><small>${esc(a.l || 'Alarm')}</small></span><button class="toggle ${a.on ? 'on' : ''}" data-i="${i}"></button></div>`).join('') || '<div class="row"><small style="color:var(--ink2)">No alarms</small></div>'}</div><div style="padding:14px 16px"><button class="btn blk pri" data-add>${svg('plus')} Add alarm</button></div><div class="note">Alarms ring while QOS is open.${NAT ? '' : ' On the web, keep the tab open.'}</div>`;
      $$('[data-i]', box).forEach(x => press(x, () => { al[x.dataset.i].on = !al[x.dataset.i].on; Store.set('alarms', al); draw(); }, async () => { if (await ask('Delete alarm?', '', { ok: 'Delete' })) { al.splice(x.dataset.i, 1); Store.set('alarms', al); draw(); } }));
      $('[data-add]', box).onclick = async () => { const t = await dialog('Alarm time', 'Like 07:30', { input: '07:00', ok: 'Next', cancel: 'Cancel' }); if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return; const l = await dialog('Label', '', { input: 'Alarm', ok: 'Save', cancel: 'Cancel' }); al.push({ t: t.padStart(5, '0'), l: l || 'Alarm', on: true }); Store.set('alarms', al); draw(); }; }
    if (tab === 'timer') { const T = WM.timer || (WM.timer = { end: 0, left: 300000, run: false }); const paint = () => { const ms = T.run ? Math.max(0, T.end - Date.now()) : T.left, s = Math.ceil(ms / 1000); box.innerHTML = `<div style="text-align:center;padding:30px 0"><div class="num" style="font-size:84px;font-weight:200">${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}</div></div><div class="chips" style="justify-content:center">${[1, 3, 5, 10, 15, 30].map(m => `<button class="chip" data-m="${m}">${m} min</button>`).join('')}</div><div style="display:flex;gap:12px;justify-content:center;padding:20px"><button class="btn" data-r>Reset</button><button class="btn pri" data-s style="min-width:120px">${T.run ? 'Pause' : 'Start'}</button></div>`;
        $$('[data-m]', box).forEach(x => x.onclick = () => { T.run = false; T.left = +x.dataset.m * 60000; paint(); }); $('[data-r]', box).onclick = () => { T.run = false; T.left = 300000; paint(); }; $('[data-s]', box).onclick = () => { if (T.run) { T.left = Math.max(0, T.end - Date.now()); T.run = false; } else { T.end = Date.now() + T.left; T.run = true; } paint(); }; }; paint(); iv = setInterval(() => { if (T.run) paint(); }, 250); }
    if (tab === 'sw') { const W = WM.sw || (WM.sw = { t0: 0, acc: 0, run: false, laps: [] }); const now = () => W.acc + (W.run ? Date.now() - W.t0 : 0), f = ms => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`;
      const paint = () => { box.innerHTML = `<div style="text-align:center;padding:30px 0"><div class="num" style="font-size:clamp(40px,15vw,72px);white-space:nowrap;font-weight:200">${f(now())}</div></div><div style="display:flex;gap:12px;justify-content:center;padding-bottom:16px"><button class="btn" data-l>${W.run ? 'Lap' : 'Reset'}</button><button class="btn pri" data-s style="min-width:120px">${W.run ? 'Stop' : 'Start'}</button></div><div class="group">${W.laps.map((l, i) => `<div class="row"><span class="tx">Lap ${W.laps.length - i}</span><span class="num">${f(l)}</span></div>`).join('')}</div>`;
        $('[data-s]', box).onclick = () => { if (W.run) { W.acc = now(); W.run = false; } else { W.t0 = Date.now(); W.run = true; } paint(); }; $('[data-l]', box).onclick = () => { if (W.run) W.laps.unshift(now()); else { W.acc = 0; W.laps = []; } paint(); }; }; paint(); iv = setInterval(() => { if (W.run) $('.num', box).textContent = f(now()); }, 50); } };
  $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); draw(); v.onLeave = () => clearInterval(iv); } }); } });
setInterval(() => { const d = new Date(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), key = d.toDateString() + t; Store.get('alarms', []).forEach(a => { if (a.on && a.t === t && WM.lastAlarm !== key) { WM.lastAlarm = key; notify({ app: 'clock', title: a.l || 'Alarm', body: t }); for (let i = 0; i < 6; i++) setTimeout(() => HW.tone(880, .25, .08, 'square'), i * 500); HW.buzz([400, 200, 400, 200, 400]); } });
  const T = WM.timer; if (T && T.run && Date.now() >= T.end) { T.run = false; T.left = 0; notify({ app: 'clock', title: 'Timer done', body: 'Time’s up.' }); for (let i = 0; i < 4; i++) setTimeout(() => HW.tone(1046, .2, .08, 'square'), i * 400); HW.buzz([300, 100, 300]); } }, 1000);

// ---------- Calendar ----------
app({ id: 'calendar', name: 'Calendar', icon: 'cal', color: ['#ef4444', '#b91c1c'], core: true, group: 'Tools', desc: 'Month view with events and Hijri dates', open(ctx) { ctx.push({ title: 'Calendar', actions: [{ icon: 'plus', fn: () => ctx.top().add() }], render(b, v) { let cur = new Date(); cur.setDate(1); let sel = new Date().toDateString();
  const key = d => d.toISOString().slice(0, 10), hij = d => { try { return d.toLocaleDateString('en-u-ca-islamic-umalqura', { day: 'numeric' }); } catch (e) { return ''; } };
  const draw = () => { const ev = Store.get('events', {}), y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), cells = [];
    for (let i = 0; i < first; i++) cells.push(''); for (let d = 1; d <= days; d++) cells.push(d);
    const sd = new Date(sel), list = ev[key(new Date(sd.getTime() - sd.getTimezoneOffset() * 6e4))] || [];
    b.innerHTML = `<div style="display:flex;align-items:center;padding:0 16px 10px"><b style="flex:1;font-size:20px">${cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b><button class="vbtn" data-p>${svg('back')}</button><button class="vbtn" data-t>Today</button><button class="vbtn" data-n>${svg('chev')}</button></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);padding:0 10px;text-align:center;gap:2px">${'SMTWTFS'.split('').map(x => `<small style="color:var(--ink3);font-weight:700;padding:4px 0">${x}</small>`).join('')}${cells.map(d => { if (!d) return '<span></span>'; const dt = new Date(y, m, d), k = key(new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4)), isT = dt.toDateString() === new Date().toDateString(), isS = dt.toDateString() === sel; return `<button data-d="${d}" style="aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;${isS ? 'background:var(--accent);color:var(--on-accent);' : isT ? 'color:var(--accent);font-weight:700;' : ''}"><span class="num" style="font-size:17px">${d}</span><small style="font-size:9px;opacity:.6">${hij(dt)}</small>${(ev[k] || []).length ? '<i style="width:5px;height:5px;border-radius:50%;background:currentColor;margin-top:1px"></i>' : ''}</button>`; }).join('')}</div>
      <div class="lab">${sd.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div><div class="group">${list.map((e, i) => `<div class="row" data-e="${i}"><span style="width:4px;align-self:stretch;border-radius:2px;background:var(--accent)"></span><span class="tx"><b>${esc(e.t)}</b><small>${esc(e.time || 'All day')}</small></span></div>`).join('') || '<div class="row"><small style="color:var(--ink2)">No events. Tap + to add one.</small></div>'}</div>`;
    $('[data-p]', b).onclick = () => { cur.setMonth(cur.getMonth() - 1); draw(); }; $('[data-n]', b).onclick = () => { cur.setMonth(cur.getMonth() + 1); draw(); }; $('[data-t]', b).onclick = () => { cur = new Date(); cur.setDate(1); sel = new Date().toDateString(); draw(); };
    $$('[data-d]', b).forEach(x => x.onclick = () => { sel = new Date(y, m, +x.dataset.d).toDateString(); draw(); });
    $$('[data-e]', b).forEach(x => press(x, () => {}, async () => { if (await ask('Delete event?', '', { ok: 'Delete' })) { const all = Store.get('events', {}), k = key(new Date(sd.getTime() - sd.getTimezoneOffset() * 6e4)); all[k].splice(+x.dataset.e, 1); Store.set('events', all); draw(); } })); };
  v.add = async () => { const t = await dialog('New event', new Date(sel).toDateString(), { input: '', ok: 'Next', cancel: 'Cancel', placeholder: 'Title' }); if (!t) return; const tm = await dialog('Time (optional)', '', { input: '', ok: 'Save', cancel: 'Skip', placeholder: '18:00' }); const all = Store.get('events', {}), sd = new Date(sel), k = key(new Date(sd.getTime() - sd.getTimezoneOffset() * 6e4)); (all[k] = all[k] || []).push({ t, time: tm || '' }); Store.set('events', all); draw(); };
  draw(); } }); } });

// ---------- Phone ----------
const callOut = (kind, n) => { const c = n.replace(/[^\d+*#]/g, ''), l = Store.get('calls', []); l.unshift({ k: kind, n: c, t: Date.now() }); Store.set('calls', l.slice(0, 50)); openOutside(kind === 'call' ? 'tel:' + c : kind === 'sms' ? 'sms:' + c : 'https://wa.me/' + c.replace(/^\+/, '').replace(/^0/, '962')); };
if (!Store.get('contacts', null)) { const o = Store.old('contacts', null); if (o) Store.set('contacts', o); }
app({ id: 'phone', name: 'Phone', icon: 'phone', color: ['#4ade80', '#16a34a'], group: 'Tools', desc: 'Keypad and contacts; calls go through your phone', open(ctx) { ctx.push({ title: 'Phone', render(b, v) { let tab = 'keys', num = '';
  b.innerHTML = `<div class="seg"><button data-t="keys" class="on">Keypad</button><button data-t="ppl">Contacts</button><button data-t="rec">Recents</button></div><div class="pb"></div>`;
  const box = $('.pb', b); const name = n => (Store.get('contacts', []).find(c => c.n.replace(/\D/g, '').slice(-8) === n.replace(/\D/g, '').slice(-8)) || {}).name;
  const draw = () => {
    if (tab === 'keys') { box.innerHTML = `<div style="text-align:center;padding:10px 0"><div class="num" style="font-size:38px;min-height:52px;font-weight:300;overflow-wrap:anywhere;padding:0 20px">${esc(num) || '&nbsp;'}</div><small style="color:var(--accent);font-weight:600;min-height:20px;display:block">${esc(num.length > 5 && name(num) || '')}</small></div><div style="display:grid;grid-template-columns:repeat(3,78px);gap:14px;justify-content:center">${'123456789*0#'.split('').map((k, i) => `<button data-k="${k}" style="height:78px;border-radius:50%;background:var(--surface);box-shadow:var(--sh-1);font-size:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1">${k}<small style="font-size:9px;color:var(--ink3);letter-spacing:.15em">${['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', '', '+', ''][i]}</small></button>`).join('')}</div>
      <div style="display:flex;justify-content:center;align-items:center;gap:24px;padding:20px"><button class="btn sm" data-a="sms">${svg('note')}</button><button data-a="call" style="width:78px;height:78px;border-radius:50%;background:var(--good);color:#fff;display:grid;place-items:center">${svg('phone', 'style="width:32px;height:32px"')}</button><button class="btn sm" data-a="del">⌫</button></div><div style="text-align:center"><button class="btn sm" data-a="wa">WhatsApp this number</button></div>`;
      $$('[data-k]', box).forEach(x => press(x, () => { HW.tone(700 + '123456789*0#'.indexOf(x.dataset.k) * 40, .06, .05); num += x.dataset.k; draw(); }, x.dataset.k === '0' ? () => { num += '+'; draw(); } : null));
      $$('[data-a]', box).forEach(x => press(x, () => { const a = x.dataset.a; if (a === 'del') { num = num.slice(0, -1); return draw(); } if (!num) return HW.buzz(); callOut(a, num); })); }
    if (tab === 'ppl') { const cs = Store.get('contacts', []).sort((a, c) => a.name.localeCompare(c.name)); box.innerHTML = `<div style="padding:0 16px 12px"><button class="btn blk pri" data-new>${svg('plus')} New contact</button></div>${cs.length ? `<div class="group">${cs.map((c, i) => `<button class="row" data-i="${i}"><span style="width:40px;height:40px;border-radius:50%;background:var(--sunk);display:grid;place-items:center;font-weight:700;flex:none">${esc(c.name[0] || '?')}</span><span class="tx"><b>${esc(c.name)}</b><small class="num">${esc(c.n)}</small></span></button>`).join('')}</div>` : empty('person', 'No contacts', 'They stay on this phone only.')}`;
      $('[data-new]', box).onclick = async () => { const n = await dialog('Name', '', { input: '', ok: 'Next', cancel: 'Cancel' }); if (!n) return; const p = await dialog('Phone number', '', { input: '+962 7', ok: 'Save', cancel: 'Cancel' }); if (!p) return; const all = Store.get('contacts', []); all.push({ name: n.trim(), n: p.trim() }); Store.set('contacts', all); draw(); };
      $$('[data-i]', box).forEach(x => x.onclick = async () => { const c = cs[x.dataset.i], r = await sheet(c.name, [{ t: 'Call', icon: 'phone' }, { t: 'Message', icon: 'note' }, { t: 'WhatsApp', icon: 'link' }, { t: 'Edit number', icon: 'edit' }, { t: 'Delete', icon: 'trash', danger: true }], c.n); const all = Store.get('contacts', []), k = all.findIndex(y => y.name === c.name && y.n === c.n);
        if (r === 0) callOut('call', c.n); if (r === 1) callOut('sms', c.n); if (r === 2) callOut('wa', c.n); if (r === 3) { const p = await dialog('Phone number', '', { input: c.n, ok: 'Save', cancel: 'Cancel' }); if (p) { all[k].n = p; Store.set('contacts', all); draw(); } } if (r === 4 && await ask('Delete ' + c.name + '?', '', { ok: 'Delete', danger: true })) { all.splice(k, 1); Store.set('contacts', all); draw(); } }); }
    if (tab === 'rec') { const l = Store.get('calls', []); box.innerHTML = l.length ? `<div class="group">${l.map((c, i) => `<button class="row" data-i="${i}">${svg(c.k === 'call' ? 'phone' : c.k === 'sms' ? 'note' : 'link', 'style="width:20px;height:20px;color:var(--ink2)"')}<span class="tx"><b>${esc(name(c.n) || c.n)}</b><small>${c.k === 'call' ? 'Call' : c.k === 'sms' ? 'Message' : 'WhatsApp'}</small></span><small style="color:var(--ink3)">${ago(c.t)}</small></button>`).join('')}</div>` : empty('phone', 'No recent calls', 'Calls you start from QOS show here.');
      $$('[data-i]', box).forEach(x => x.onclick = () => { const c = l[x.dataset.i]; callOut(c.k, c.n); }); } };
  $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); }); draw(); } }); } });

// ---------- Recorder ----------
app({ id: 'recorder', name: 'Recorder', icon: 'wave', color: ['#fb7185', '#be123c'], group: 'Tools', desc: 'Voice memos saved on your phone', open(ctx) { ctx.push({ title: 'Recorder', render(b, v) { let mr = null, t0 = 0, iv, an, au;
  const draw = async () => { const l = await DB.all('rec').catch(() => []); b.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;padding:10px 0 20px;gap:14px"><canvas class="wv" width="320" height="80" style="width:320px;height:80px"></canvas><div class="num rt" style="font-size:48px;font-weight:200">${mr ? '00:00' : 'Ready'}</div><button class="rb" aria-label="${mr ? 'Stop' : 'Record'}" style="width:84px;height:84px;border-radius:50%;border:4px solid var(--ink3);display:grid;place-items:center"><i style="display:block;width:${mr ? 32 : 62}px;height:${mr ? 32 : 62}px;border-radius:${mr ? 8 : 50}%;background:var(--bad);transition:all .25s var(--ease)"></i></button></div>
    <div class="group">${l.map(r => `<div class="row"><button class="vbtn" data-p="${r.id}">${svg('play')}</button><span class="tx"><b>${esc(r.name)}</b><small>${Math.round(r.d / 1000)} s · ${new Date(r.id).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></span><button class="vbtn" data-x="${r.id}" style="color:var(--ink3)">${svg('trash')}</button></div>`).join('') || '<div class="row"><small style="color:var(--ink2)">No recordings yet</small></div>'}</div>`;
    $('.rb', b).onclick = () => mr ? mr.stop() : rec(); $$('[data-p]', b).forEach(x => x.onclick = () => { const r = l.find(y => y.id == x.dataset.p); if (au) au.pause(); au = new Audio(URL.createObjectURL(r.blob)); au.play(); });
    $$('[data-x]', b).forEach(x => x.onclick = async () => { if (await ask('Delete recording?', '', { ok: 'Delete', danger: true })) { await DB.del('rec', +x.dataset.x); draw(); } }); };
  const rec = async () => { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = []; mr = new MediaRecorder(st); t0 = Date.now(); mr.ondataavailable = e => ch.push(e.data);
    mr.onstop = async () => { st.getTracks().forEach(t => t.stop()); clearInterval(iv); const blob = new Blob(ch, { type: mr.mimeType }); await DB.put('rec', { id: t0, d: Date.now() - t0, blob, name: 'Memo ' + new Date(t0).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }); mr = null; HW.tone(880, .08, .06); draw(); };
    mr.start(); HW.tone(660, .08, .06); await draw(); const ac = new AudioContext(), src = ac.createMediaStreamSource(st); an = ac.createAnalyser(); an.fftSize = 256; src.connect(an); const data = new Uint8Array(an.frequencyBinCount);
    iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000), el = $('.rt', b); if (el) el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); const c = $('.wv', b); if (!c) return; const x = c.getContext('2d'); an.getByteTimeDomainData(data); x.clearRect(0, 0, 320, 80); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bad'); for (let i = 0; i < 64; i++) { const vv = Math.abs(data[i * 2] - 128) / 128 * 70 + 2; x.fillRect(i * 5, 40 - vv / 2, 3, vv); } }, 60);
  } catch (e) { alertBox('Microphone is off', 'Allow the microphone for QOS in your browser or phone settings.'); } };
  draw(); v.onLeave = () => { if (mr) mr.stop(); }; } }); } });

// ---------- Paint ----------
app({ id: 'paint', name: 'Paint', icon: 'brush', color: ['#c084fc', '#db2777'], group: 'Media', desc: 'Draw and save to Photos', open(ctx) { ctx.push({ title: 'Paint', large: false, actions: [{ icon: 'trash', fn: () => ctx.top().clear() }, { label: 'Save', solid: true, fn: () => ctx.top().save() }], render(b, v) { let col = '#111111', size = 6; const hist = [];
  b.innerHTML = `<div style="padding:0 12px"><canvas class="pc" style="width:100%;aspect-ratio:3/4;background:#fff;border-radius:var(--r-lg);box-shadow:var(--sh-1);touch-action:none;display:block"></canvas></div><div class="chips" style="padding:14px 12px 6px">${['#111111', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'].map(c => `<button data-c="${c}" style="flex:none;width:34px;height:34px;border-radius:50%;background:${c};box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)${c === col ? ',0 0 0 3px var(--bg),0 0 0 5px ' + c : ''}"></button>`).join('')}</div><div style="display:flex;align-items:center;gap:12px;padding:4px 18px"><small>Size</small><input type="range" min="2" max="40" value="${size}" style="flex:1"><button class="btn sm" data-u>Undo</button></div>`;
  const c = $('.pc', b), x = c.getContext('2d'); const fit = () => { const r = c.getBoundingClientRect(); if (!r.width) return; const img = c.width ? c.toDataURL() : null; c.width = r.width * 2; c.height = r.height * 2; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); if (img) { const im = new Image(); im.onload = () => x.drawImage(im, 0, 0, c.width, c.height); im.src = img; } }; requestAnimationFrame(fit);
  let last = null; const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); hist.push(x.getImageData(0, 0, c.width, c.height)); if (hist.length > 20) hist.shift(); last = pos(e); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = size * 2; x.beginPath(); x.moveTo(...last); x.lineTo(...last); x.stroke(); };
  c.onpointermove = e => { if (!last) return; const p = pos(e); x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); last = p; }; c.onpointerup = () => last = null;
  $$('[data-c]', b).forEach(k => k.onclick = () => { col = k.dataset.c; $$('[data-c]', b).forEach(y => y.style.boxShadow = 'inset 0 0 0 1px rgba(0,0,0,.2)' + (y === k ? `,0 0 0 3px var(--bg),0 0 0 5px ${col}` : '')); });
  $('input[type=range]', b).oninput = e => size = +e.target.value; $('[data-u]', b).onclick = () => { const s = hist.pop(); if (s) x.putImageData(s, 0, 0); };
  v.clear = async () => { if (await ask('Clear the drawing?', '', { ok: 'Clear' })) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } };
  v.save = () => c.toBlob(async blob => { await DB.put('photos', { id: Date.now(), blob }); toast('Saved to Photos'); }, 'image/png'); } }); } });

// ---------- Music (built-in chiptune player) ----------
const SONGS = [['Desert Drive', 120, 'C4 E4 G4 E4 A4 G4 E4 D4 C4 E4 G4 C5 B4 G4 E4 D4'], ['Amman Nights', 96, 'A3 C4 E4 A4 G4 E4 C4 D4 F4 A4 G4 E4 D4 C4 B3 A3'], ['Petra Sunrise', 110, 'D4 F#4 A4 D5 C#5 A4 F#4 E4 G4 B4 A4 F#4 E4 D4 E4 F#4'], ['Rain on Glass', 84, 'E4 G4 B4 E5 D5 B4 G4 A4 C5 B4 A4 G4 F#4 E4 D#4 E4'], ['Arcade Hero', 140, 'C5 C5 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 C5']];
const MUS = { ctx: null, i: -1, play: false, tm: null, step: 0 };
const noteF = n => { const m = n.match(/([A-G])(#?)(\d)/); const k = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12; return 440 * Math.pow(2, k / 12); };
function musTick() { if (!MUS.play) return; const [, bpm, seq] = SONGS[MUS.i], notes = seq.split(' '), n = notes[MUS.step % notes.length], c = MUS.ctx, t = c.currentTime, d = 60 / bpm / 2;
  const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = noteF(n); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d * .95); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d);
  if (MUS.step % 4 === 0) { const b2 = c.createOscillator(), g2 = c.createGain(); b2.type = 'triangle'; b2.frequency.value = noteF(n) / 4; g2.gain.setValueAtTime(.08, t); g2.gain.exponentialRampToValueAtTime(.001, t + d * 3.5); b2.connect(g2).connect(c.destination); b2.start(t); b2.stop(t + d * 4); }
  MUS.step++; MUS.tm = setTimeout(musTick, d * 1000); }
window.MusicNow = () => MUS.i >= 0 ? { title: SONGS[MUS.i][0], sub: 'QOS Music', playing: MUS.play } : null;
window.MusicToggle = () => { if (MUS.i < 0) return; MUS.play = !MUS.play; clearTimeout(MUS.tm); if (MUS.play) musTick(); };
app({ id: 'music', name: 'Music', icon: 'music', color: ['#fb7185', '#e11d48'], core: true, group: 'Media', desc: 'Built-in chiptune tracks', open(ctx) { ctx.push({ title: 'Music', render(b, v) { const draw = () => {
  b.innerHTML = `<div class="hero-card" style="aspect-ratio:1;max-width:280px;margin:0 auto 18px;display:grid;place-items:center;background:linear-gradient(135deg,#fb7185,#7c3aed);color:#fff">${svg('music', 'style="width:90px;height:90px"')}</div><div style="text-align:center"><b style="font-size:22px">${MUS.i >= 0 ? esc(SONGS[MUS.i][0]) : 'Pick a track'}</b><br><small style="color:var(--ink2)">QOS Chip · ${MUS.i >= 0 ? SONGS[MUS.i][1] + ' BPM' : ''}</small></div>
    <div style="display:flex;justify-content:center;align-items:center;gap:26px;padding:18px"><button class="vbtn" data-pr style="color:var(--ink)">${svg('back')}</button><button data-pp style="width:72px;height:72px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center">${svg(MUS.play ? 'pause' : 'play', 'style="width:30px;height:30px"')}</button><button class="vbtn" data-nx style="color:var(--ink)">${svg('chev')}</button></div>
    <div class="group">${SONGS.map((s, i) => `<button class="row" data-i="${i}"><b class="num" style="width:20px;color:${i === MUS.i ? 'var(--accent)' : 'var(--ink3)'}">${i + 1}</b><span class="tx"><b style="${i === MUS.i ? 'color:var(--accent)' : ''}">${s[0]}</b><small>${s[1]} BPM</small></span></button>`).join('')}</div><div class="note">For real music, try Radio or YouTube.</div>`;
  const pick = i => { MUS.ctx = MUS.ctx || new (window.AudioContext || window.webkitAudioContext)(); MUS.i = (i + SONGS.length) % SONGS.length; MUS.step = 0; clearTimeout(MUS.tm); MUS.play = true; musTick(); draw(); };
  $$('[data-i]', b).forEach(x => x.onclick = () => pick(+x.dataset.i)); $('[data-pp]', b).onclick = () => { if (MUS.i < 0) return pick(0); MusicToggle(); draw(); }; $('[data-pr]', b).onclick = () => pick(MUS.i - 1); $('[data-nx]', b).onclick = () => pick(MUS.i + 1); }; draw(); v.onShow = draw; } }); } });

// ---------- Terminal ----------
app({ id: 'terminal', name: 'Terminal', icon: 'term', color: ['#3f3f46', '#000'], group: 'Tools', desc: 'Command line for QOS', open(ctx) { ctx.push({ title: 'Terminal', large: false, render(b, v) { v.vb.style.background = '#0b0b0c';
  b.innerHTML = `<div class="tout" style="font-family:var(--mono);font-size:13.5px;color:#d4d4d8;padding:8px 14px;white-space:pre-wrap;line-height:1.5"></div><div style="display:flex;gap:6px;padding:0 14px 20px;font-family:var(--mono);color:#4ade80"><span>${esc((S.user || 'user').toLowerCase())}@qos ~ $</span><input class="tin" autocapitalize="off" autocomplete="off" spellcheck="false" style="flex:1;background:none;border:0;outline:none;color:#fff;font-family:var(--mono);font-size:13.5px"></div>`;
  const out = $('.tout', b), inp = $('.tin', b); const say = t => { out.textContent += t + '\n'; v.vb.scrollTop = 1e9; };
  const cmds = { help: () => 'help, apps, open <app>, search <words>, yt <words>, weather, date, calc <sum>, echo, whoami, theme <light|dark|1bit>, neofetch, clear', apps: () => ORDER.filter(id => installed(id) && !APPS[id].hidden).join('  '), date: () => new Date().toString(), whoami: () => S.user || 'user',
    echo: a => a, calc: a => { try { return String(Function('"use strict";return(' + a.replace(/[^\d+\-*/().%\s]/g, '') + ')')()); } catch (e) { return 'error'; } }, clear: () => { out.textContent = ''; return null; },
    open: a => { if (!APPS[a]) return 'no app: ' + a; launch(a); return 'opening ' + a; }, search: a => { launch('search', a); return 'searching…'; }, yt: a => { launch('youtube', { q: a }); return 'opening YouTube…'; },
    theme: a => { S.theme = { light: 'paper', dark: 'night', '1bit': 'bit' }[a] || 'auto'; save(); applyTheme(); buildHome(); return 'theme: ' + S.theme; },
    weather: async () => { try { const w = await weather(); return `${LOC.get().name}: ${Math.round(w.current.temperature_2m)}°C, ${WX(w.current.weather_code)[0]}`; } catch (e) { return NET.why(e); } },
    neofetch: () => `   ▄▄▄▄   QOS 7\n  █    █  ${S.user || 'user'}@qos\n  █  ▄ █  shell: qsh\n   ▀▀▀█▄  apps: ${ORDER.filter(installed).length}\n          © 2026 Zaid` };
  say('QOS 7 terminal. Type help.'); inp.onkeydown = async e => { if (e.key !== 'Enter') return; const line = inp.value.trim(); inp.value = ''; if (!line) return; say('$ ' + line); const [c, ...rest] = line.split(' '), f = cmds[c]; const r = f ? await f(rest.join(' ')) : 'command not found: ' + c; if (r != null) say(r); };
  setTimeout(() => inp.focus(), 400); b.onclick = () => inp.focus(); } }); } });

// ---------- Compass ----------
app({ id: 'compass', name: 'Compass', icon: 'compass', color: ['#3f3f46', '#18181b'], group: 'Tools', desc: 'Compass and Qibla direction', open(ctx) { ctx.push({ title: 'Compass', render(b, v) { const l = LOC.get(), qib = (() => { const φ = l.lat * Math.PI / 180, λ = l.lon * Math.PI / 180, φk = 21.4225 * Math.PI / 180, λk = 39.8262 * Math.PI / 180; return (Math.atan2(Math.sin(λk - λ), Math.cos(φ) * Math.tan(φk) - Math.sin(φ) * Math.cos(λk - λ)) * 180 / Math.PI + 360) % 360; })();
  b.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:20px;padding:20px 0"><div class="num hd" style="font-size:56px;font-weight:200">--°</div><div class="dial" style="width:280px;height:280px;border-radius:50%;background:var(--surface);box-shadow:var(--sh-2);position:relative;transition:transform .2s linear">${['N', 'E', 'S', 'W'].map((d, i) => `<b style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(${i * 90}deg) translateY(-118px) rotate(${-i * 90}deg);font-size:20px;color:${d === 'N' ? 'var(--bad)' : 'var(--ink)'}">${d}</b>`).join('')}<span style="position:absolute;left:50%;top:50%;width:4px;height:100px;background:var(--accent);transform-origin:50% 100%;transform:translate(-50%,-100%) rotate(${qib}deg);border-radius:2px"></span><span style="position:absolute;left:50%;top:50%;width:14px;height:14px;border-radius:50%;background:var(--ink);transform:translate(-50%,-50%)"></span></div><small style="color:var(--ink2)">Orange line: Qibla (${Math.round(qib)}° from north)</small><button class="btn pri" data-go>Start compass</button></div>`;
  const on = e => { const hd = e.webkitCompassHeading != null ? e.webkitCompassHeading : e.alpha != null ? 360 - e.alpha : null; if (hd == null) return; $('.hd', b).textContent = Math.round(hd) + '°'; $('.dial', b).style.transform = `rotate(${-hd}deg)`; };
  $('[data-go]', b).onclick = async () => { try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {} addEventListener('deviceorientationabsolute', on); addEventListener('deviceorientation', on); $('[data-go]', b).remove(); setTimeout(() => { if ($('.hd', b).textContent === '--°') $('.hd', b).insertAdjacentHTML('afterend', '<small style="color:var(--ink2)">No compass sensor found on this device.</small>'); }, 2500); };
  v.onLeave = () => { removeEventListener('deviceorientationabsolute', on); removeEventListener('deviceorientation', on); }; } }); } });

// ---------- Converter ----------
const UNITS = { Length: { m: 1, km: 1000, cm: .01, mm: .001, mi: 1609.344, ft: .3048, in: .0254, yd: .9144 }, Weight: { kg: 1, g: .001, lb: .45359237, oz: .028349523, t: 1000 }, Area: { 'm²': 1, 'km²': 1e6, dunam: 1000, acre: 4046.86, 'ft²': .092903 }, Speed: { 'km/h': 1, 'mph': 1.609344, 'm/s': 3.6, knot: 1.852 } };
app({ id: 'convert', name: 'Converter', icon: 'swap', color: ['#06b6d4', '#0e7490'], group: 'Tools', desc: 'Units and live currency', open(ctx) { ctx.push({ title: 'Converter', render(b) { let kind = 'Currency';
  const draw = async () => { const kinds = ['Currency', ...Object.keys(UNITS), 'Temperature']; let units;
    if (kind === 'Currency') { try { const r = await NET.json('https://open.er-api.com/v6/latest/USD', { native: false, ttl: 36e5 }); units = {}; ['JOD', 'USD', 'EUR', 'SAR', 'AED', 'EGP', 'GBP', 'TRY', 'KWD', 'QAR'].forEach(k => units[k] = 1 / r.rates[k]); } catch (e) { const d = DAILY.now; if (d && d.fx) { units = { USD: 1 }; Object.entries(d.fx).forEach(([k, v]) => units[k] = 1 / v); } else units = { JOD: 1.41, USD: 1 }; } }
    else if (kind === 'Temperature') units = { '°C': 1, '°F': 1, K: 1 }; else units = UNITS[kind];
    const ks = Object.keys(units); b.innerHTML = `<div class="chips">${kinds.map(k => `<button class="chip ${k === kind ? 'on' : ''}" data-k="${k}">${k}</button>`).join('')}</div><div class="card" style="margin:0 16px;padding:16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:8px"><input class="field num" id="va" type="number" value="1" inputmode="decimal" style="flex:1;font-size:24px"><select class="field" id="ua" style="width:110px">${ks.map((k, i) => `<option ${i === 0 ? 'selected' : ''}>${k}</option>`).join('')}</select></div><button class="btn sm" id="sw" style="align-self:center">${svg('swap')}</button><div style="display:flex;gap:8px"><div class="field num" id="vb" style="flex:1;font-size:24px;display:flex;align-items:center;font-weight:600">-</div><select class="field" id="ub" style="width:110px">${ks.map((k, i) => `<option ${i === 1 ? 'selected' : ''}>${k}</option>`).join('')}</select></div></div>`;
    const calc = () => { const v = parseFloat($('#va', b).value) || 0, a = $('#ua', b).value, c = $('#ub', b).value; let r; if (kind === 'Temperature') { const C = a === '°C' ? v : a === '°F' ? (v - 32) * 5 / 9 : v - 273.15; r = c === '°C' ? C : c === '°F' ? C * 9 / 5 + 32 : C + 273.15; } else r = v * units[a] / units[c]; $('#vb', b).textContent = Number(r.toPrecision(8)).toLocaleString('en-US', { maximumFractionDigits: 6 }); };
    ['#va', '#ua', '#ub'].forEach(s => $(s, b).oninput = calc); $('#sw', b).onclick = () => { const a = $('#ua', b).value; $('#ua', b).value = $('#ub', b).value; $('#ub', b).value = a; calc(); }; $$('[data-k]', b).forEach(x => x.onclick = () => { kind = x.dataset.k; draw(); }); calc(); };
  draw(); } }); } });

// ---------- Prayer times (calculated on the phone) ----------
const PRAY = (() => { const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, fix = (a, b) => ((a % b) + b) % b;
  return (date, lat, lon) => { const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate(), tz = -date.getTimezoneOffset() / 60;
    const jd = 367 * y - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4) + Math.floor(275 * m / 9) + d + 1721013.5 - lon / 360 + .5, D = jd - 2451545;
    const g = fix(357.529 + .98560028 * D, 360), q = fix(280.459 + .98564736 * D, 360), L = fix(q + 1.915 * Math.sin(rad(g)) + .02 * Math.sin(rad(2 * g)), 360), e = 23.439 - .00000036 * D;
    const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))); let eqt = q / 15 - fix(RA, 24); if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
    const noon = 12 + tz - lon / 15 - eqt, T = a => deg(Math.acos((-Math.sin(rad(a)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat))))) / 15;
    const asr = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl)))))), t = { Fajr: noon - T(18), Sunrise: noon - T(.833), Dhuhr: noon + 1 / 60, Asr: noon + T(asr), Maghrib: noon + T(.833), Isha: noon + T(18) };
    const out = {}; for (const k in t) { const dt = new Date(date); dt.setHours(0, 0, 0, 0); dt.setMinutes(Math.round(fix(t[k], 24) * 60)); out[k] = dt; } return out; }; })();
const nextPrayer = () => { const l = LOC.get(), now = new Date(), t = PRAY(now, l.lat, l.lon); let n = Object.entries(t).find(([k, v]) => k !== 'Sunrise' && v > now); if (!n) { const tm = new Date(now); tm.setDate(tm.getDate() + 1); n = ['Fajr', PRAY(tm, l.lat, l.lon).Fajr]; } return n; };
app({ id: 'prayer', name: 'Prayer', icon: 'crescent', color: ['#14b8a6', '#115e59'], group: 'Faith', desc: 'Prayer times for where you are, works offline', open(ctx) { ctx.push({ title: 'Prayer', actions: [{ icon: 'pin', fn: async () => { await LOC.here(); ctx.top().onShow(); } }], render(b, v) { let iv; const draw = () => { const l = LOC.get(), now = new Date(), t = PRAY(now, l.lat, l.lon), [nk, nv] = nextPrayer(), mins = Math.round((nv - now) / 60000);
  b.innerHTML = `<div class="hero-card" style="padding:22px;text-align:center;background:linear-gradient(160deg,#14b8a6,#115e59);color:#fff"><small style="font-weight:700;opacity:.85">NEXT PRAYER · ${esc(l.name)}</small><div style="font-size:44px;font-weight:700;letter-spacing:-.02em">${nk}</div><div class="num" style="font-size:22px;font-weight:600">${fmtTime(nv)} · in ${mins >= 60 ? Math.floor(mins / 60) + ' h ' : ''}${mins % 60} min</div><small style="opacity:.85">${(() => { try { return now.toLocaleDateString('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } })()}</small></div>
    <div class="group" style="margin-top:14px">${Object.entries(t).map(([k, v2]) => `<div class="row" style="${k === nk ? 'background:color-mix(in srgb,var(--accent) 12%,var(--surface))' : ''}"><span class="tx"><b>${k}</b></span><b class="num" style="font-size:20px">${fmtTime(v2)}</b></div>`).join('')}</div><div class="note">Calculated on this phone (Fajr and Isha 18°, Asr standard). It may differ from your mosque by a minute or two. Tap the pin to use your current location.</div>`; };
  draw(); iv = setInterval(draw, 30000); v.onShow = draw; v.onLeave = () => clearInterval(iv); } }); } });

// ---------- Quran ----------
app({ id: 'quran', name: 'Quran', icon: 'quran', color: ['#059669', '#064e3b'], group: 'Faith', net: true, desc: 'Read and listen to all 114 surahs', open(ctx) { ctx.push({ title: 'Quran', render(b, v) { const draw = async () => { b.innerHTML = skel(8, 54);
  try { const list = Store.get('qlist', null) || (await NET.json('https://api.alquran.cloud/v1/surah', { native: false })).data; Store.set('qlist', list); const last = Store.get('qlast', 0);
    b.innerHTML = `${field('Search surahs')}${last ? `<div style="padding:0 16px 12px"><button class="btn blk pri" data-s="${last}">Continue: ${esc(list[last - 1].englishName)}</button></div>` : ''}<div class="group ql"></div>`;
    const paint = q => { $('.ql', b).innerHTML = list.filter(s => !q || (s.englishName + s.name + s.number + s.englishNameTranslation).toLowerCase().includes(q.toLowerCase())).map(s => `<button class="row" data-s="${s.number}"><b class="num" style="width:30px;color:var(--ink3)">${s.number}</b><span class="tx"><b>${esc(s.englishName)}</b><small>${esc(s.englishNameTranslation)} · ${s.numberOfAyahs} ayahs</small></span><span dir="rtl" style="font-size:20px">${esc(s.name)}</span></button>`).join(''); };
    bindField(b, { onInput: paint }); paint(''); b.onclick = e => { const s = e.target.closest('[data-s]'); if (s) ctx.push(surahView(ctx, +s.dataset.s)); };
  } catch (e) { b.innerHTML = ''; b.append(errBox(e, draw)); } }; draw(); } }); }, close(ctx) { if (ctx.win.au) ctx.win.au.pause(); } });
function surahView(ctx, n) { Store.set('qlast', n); return { title: 'Surah ' + n, large: false, render(b, v) { b.innerHTML = skel(6, 80); NET.json(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.sahih`, { native: false, ttl: 864e5 }).then(r => { const [ar, en] = r.data; v.setTitle(ar.englishName);
  b.innerHTML = `<div style="text-align:center;padding:4px 16px 14px"><div dir="rtl" style="font-size:34px">${esc(ar.name)}</div><small style="color:var(--ink2)">${esc(ar.englishNameTranslation)} · ${ar.numberOfAyahs} ayahs · ${esc(ar.revelationType)}</small><div style="padding-top:12px"><button class="btn pri" data-play>${svg('play')} Listen</button></div></div><div class="group">${ar.ayahs.map((a, i) => `<div class="row qa" data-i="${i}" style="flex-direction:column;align-items:stretch;gap:8px;padding:16px"><p dir="rtl" style="margin:0;font-size:25px;line-height:2;text-align:right">${esc(a.text)} <span style="color:var(--accent)">﴿${a.numberInSurah}﴾</span></p><small style="font-size:14.5px;line-height:1.45;color:var(--ink2)">${esc(en.ayahs[i].text)}</small></div>`).join('')}</div>`;
  let k = 0; const play = () => { const w = ctx.win; if (w.au) w.au.pause(); const a = ar.ayahs[k]; if (!a) return; $$('.qa', b).forEach((x, j) => x.style.background = j === k ? 'color-mix(in srgb,var(--accent) 12%,var(--surface))' : ''); const el = $(`.qa[data-i="${k}"]`, b); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); w.au = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`); w.au.onended = () => { k++; play(); }; w.au.play().catch(() => toast('Audio didn’t start')); $('[data-play]', b).innerHTML = `${svg('pause')} Pause`; };
  $('[data-play]', b).onclick = () => { const w = ctx.win; if (w.au && !w.au.paused) { w.au.pause(); $('[data-play]', b).innerHTML = `${svg('play')} Listen`; } else play(); }; $$('.qa', b).forEach(x => x.onclick = () => { k = +x.dataset.i; play(); });
  v.onLeave = () => { if (ctx.win.au) ctx.win.au.pause(); }; }, e => { b.innerHTML = ''; b.append(errBox(e)); }); } }; }
WIDGETS.push({ id: 'prayer', render(el) { if (!installed('prayer')) { el.remove(); return; } el.classList.add('wide'); const [nk, nv] = nextPrayer(), m = Math.round((nv - Date.now()) / 60000); el.innerHTML = `${iconHTML('prayer', 'sm')}<span style="flex:1"><small>Next prayer</small><span class="mid" style="display:block">${nk} · ${fmtTime(nv)}</span></span><b class="num">${m >= 60 ? Math.floor(m / 60) + 'h ' : ''}${m % 60}m</b>`; }, open: () => launch('prayer') });

// QOS 6 · games · © 2026 Zaid
// Game logic from QOS 5, running inside the QOS 6 window system through a small adapter.
const APPG = {};
HW.beep = (f, d, v) => HW.tone(f, d, v, 'square'); HW.click = () => HW.tap();
// ---------- tiny 1-bit canvas engine ----------
const best = (id, v) => { const k = 'best:' + id, b = Store.get(k, 0); if (v != null && v > b) { Store.set(k, v); return v; } return b; };
function gameBox(w, id, W, H, ctlHTML = '') {
  w.body.classList.add('game'); w.body.innerHTML = `<div class="gtop"><b class="mono" data-sc>0</b><small>BEST <b class="mono" data-best>${best(id)}</b></small></div><div class="gwrap"><canvas width="${W}" height="${H}"></canvas></div><div class="gctl">${ctlHTML}</div>`;
  const c = $('canvas', w.body), x = c.getContext('2d'), wrap = $('.gwrap', w.body);
  const fit = () => { const r = wrap.getBoundingClientRect(), k = Math.max(1, Math.min((r.width - 22) / W, (r.height - 22) / H)); c.style.width = Math.floor(W * k) + 'px'; c.style.height = Math.floor(H * k) + 'px'; }; new ResizeObserver(fit).observe(wrap); requestAnimationFrame(fit); x.imageSmoothingEnabled = false; x.font = '10px VT323, monospace'; x.textBaseline = 'top';
  const G = { c, x, W, H, sc: 0, score(v) { G.sc = v; $('[data-sc]', w.body).textContent = v; }, over() { const b = best(id, G.sc); $('[data-best]', w.body).textContent = b; HW.buzz([60, 40, 60]); },
    cls() { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000'; }, R: (a, b, ww, hh) => x.fillRect(Math.round(a), Math.round(b), ww, hh),
    text(t, a, b, size = 10, center) { x.font = size + 'px VT323, monospace'; x.textAlign = center ? 'center' : 'left'; x.fillText(t, a, b); },
    dither(a, b, ww, hh) { for (let yy = 0; yy < hh; yy++) for (let xx = (yy % 2); xx < ww; xx += 2) x.fillRect(a + xx, b + yy, 1, 1); },
    pos(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; } };
  let raf = 0, last = 0; G.loop = fn => { cancelAnimationFrame(raf); const step = t => { if (!w.el.isConnected) return; if (WM.cur === id && !w.el.hidden) { const dt = Math.min(50, t - (last || t)); fn(dt / 16.67); } last = t; raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  G.stop = () => cancelAnimationFrame(raf); w.stopGame = G.stop; return G; }
const banner = (G, a, b) => { G.x.fillStyle = '#fff'; G.R(G.W / 2 - 56, G.H / 2 - 18, 112, 36); G.x.fillStyle = '#000'; G.x.strokeStyle = '#000'; G.x.lineWidth = 2; G.x.strokeRect(G.W / 2 - 56, G.H / 2 - 18, 112, 36); G.text(a, G.W / 2, G.H / 2 - 14, 14, true); G.text(b, G.W / 2, G.H / 2 + 2, 10, true); };
const gameClose = { close(w) { w.stopGame && w.stopGame(); } };

// ---------- Blocks ----------
const PIECES = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
APPG.blocks = Object.assign({ open(w) { this.start(w); },
  start(w) { const G = gameBox(w, 'blocks', 120, 168, `<button data-k="L">◀</button><button data-k="T">⟳</button><button data-k="R">▶</button><button data-k="D">▼</button><button data-k="X">⤓</button>`);
    const B = Array.from({ length: 21 }, () => Array(10).fill(0)); let cur, nx = PIECES[Math.floor(Math.random() * 7)], px, py, t = 0, lines = 0, dead = false;
    const rot = p => p[0].map((_, i) => p.map(r => r[i]).reverse()), fits = (p, a, b) => p.every((r, i) => r.every((v, j) => !v || (b + i < 21 && a + j >= 0 && a + j < 10 && (b + i < 0 || !B[b + i][a + j]))));
    const spawn = () => { cur = nx; nx = PIECES[Math.floor(Math.random() * 7)]; px = 5 - Math.ceil(cur[0].length / 2); py = -1; if (!fits(cur, px, py + 1)) { dead = true; G.over(); } };
    const lock = () => { cur.forEach((r, i) => r.forEach((v, j) => { if (v && py + i >= 0) B[py + i][px + j] = 1; })); let n = 0; for (let y = 20; y >= 0; y--) if (B[y].every(Boolean)) { B.splice(y, 1); B.unshift(Array(10).fill(0)); n++; y++; }
      if (n) { lines += n; G.score(G.sc + [0, 100, 300, 500, 800][n] * (1 + Math.floor(lines / 10))); HW.beep(520 + n * 120, .08, .1); } else HW.click(); spawn(); };
    const act = k => { if (dead) { if (k === 'T' || k === 'X') this.start(w); return; } if (k === 'L' && fits(cur, px - 1, py)) px--; if (k === 'R' && fits(cur, px + 1, py)) px++;
      if (k === 'T') { const r = rot(cur); for (const dx of [0, -1, 1, -2, 2]) if (fits(r, px + dx, py)) { cur = r; px += dx; break; } }
      if (k === 'D') { if (fits(cur, px, py + 1)) { py++; G.score(G.sc + 1); } else lock(); } if (k === 'X') { while (fits(cur, px, py + 1)) { py++; G.score(G.sc + 2); } lock(); } };
    $$('.gctl [data-k]', w.body).forEach(b => press(b, () => act(b.dataset.k)));
    let s0 = null; G.c.onpointerdown = e => s0 = [e.clientX, e.clientY, Date.now()]; G.c.onpointerup = e => { if (!s0) return; const dx = e.clientX - s0[0], dy = e.clientY - s0[1]; s0 = null; if (Math.abs(dx) < 15 && Math.abs(dy) < 15) act('T'); else if (Math.abs(dx) > Math.abs(dy)) for (let i = 0; i < Math.min(5, Math.round(Math.abs(dx) / 24) || 1); i++) act(dx > 0 ? 'R' : 'L'); else if (dy > 0) act('X'); };
    w.key = e => { const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'T', ArrowDown: 'D', ' ': 'X' }[e.key]; if (k) { e.preventDefault(); act(k); } };
    spawn(); G.score(0);
    G.loop(dt => { if (!dead) { t += dt; if (t > Math.max(6, 40 - Math.floor(lines / 10) * 4)) { t = 0; if (fits(cur, px, py + 1)) py++; else lock(); } }
      G.cls(); G.R(80, 0, 1, 168); for (let y = 1; y < 21; y++) for (let x = 0; x < 10; x++) if (B[y][x]) { G.R(x * 8, (y - 1) * 8, 7, 7); }
      if (cur && !dead) { let gy = py; while (fits(cur, px, gy + 1)) gy++; cur.forEach((r, i) => r.forEach((v, j) => { if (v && gy + i > 0) G.dither(( px + j) * 8, (gy + i - 1) * 8, 7, 7); if (v && py + i > 0) G.R((px + j) * 8, (py + i - 1) * 8, 7, 7); })); }
      G.text('NEXT', 86, 2, 10); nx.forEach((r, i) => r.forEach((v, j) => v && G.R(88 + j * 6, 16 + i * 6, 5, 5)));
      G.text('LINES', 86, 44, 10); G.text(String(lines), 86, 54, 14); G.text('LEVEL', 86, 76, 10); G.text(String(1 + Math.floor(lines / 10)), 86, 86, 14);
      if (dead) banner(G, 'GAME OVER', 'tap ⟳ to restart'); }); } }, gameClose);

// ---------- Flappy ----------
APPG.flappy = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'flappy', 144, 220);
  let y = 100, v = 0, pipes = [], t = 0, state = 'ready';
  const flap = () => { if (state === 'dead') { if (Date.now() - G.deadAt > 500) this.start(w); return; } if (state === 'ready') state = 'play'; v = -3.4; HW.beep(700, .04, .05); };
  G.c.onpointerdown = e => { e.preventDefault(); flap(); }; w.key = e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } }; G.score(0);
  G.loop(dt => { G.cls(); if (state === 'play') { v += .2 * dt; y += v * dt; t += dt; if (t > 85) { t = 0; pipes.push({ x: 144, g: 40 + Math.random() * 110, s: false }); }
      pipes.forEach(p => { p.x -= 1.3 * dt; if (!p.s && p.x < 30) { p.s = true; G.score(G.sc + 1); HW.beep(900, .05, .06); } }); pipes = pipes.filter(p => p.x > -24);
      if (y > 206 || y < 0 || pipes.some(p => p.x < 38 && p.x + 22 > 28 && (y < p.g - 26 || y + 8 > p.g + 26))) { state = 'dead'; G.deadAt = Date.now(); G.over(); } }
    else if (state === 'ready') y = 100 + Math.sin(Date.now() / 200) * 4;
    pipes.forEach(p => { G.R(p.x, 0, 22, p.g - 26); G.R(p.x - 2, p.g - 32, 26, 6); G.R(p.x, p.g + 26, 22, 220); G.R(p.x - 2, p.g + 26, 26, 6); });
    G.dither(0, 210, 144, 10); G.R(0, 210, 144, 1);
    G.R(28, y, 10, 8); G.x.fillStyle = '#fff'; G.R(34, y + 1, 2, 2); G.R(29, y + (v < 0 ? 3 : 5), 4, 2); G.x.fillStyle = '#000'; G.R(38, y + 4, 3, 2);
    G.text(String(G.sc), 72, 10, 20, true); if (state === 'ready') banner(G, 'FLAPPY', 'tap to fly'); if (state === 'dead') banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Bricks ----------
APPG.bricks = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'bricks', 160, 220);
  let px = 60, bx = 80, by = 180, vx = 1.4, vy = -1.8, lives = 3, br = [], stuck = true, lvl = 1;
  const build = () => { br = []; for (let r = 0; r < 5 + Math.min(lvl, 3); r++) for (let c = 0; c < 8; c++) br.push({ x: c * 20 + 1, y: 20 + r * 8, a: 1 }); }; build();
  const mv = e => { px = Math.max(0, Math.min(124, G.pos(e)[0] - 18)); if (stuck) bx = px + 18; };
  G.c.onpointermove = mv; G.c.onpointerdown = e => { mv(e); if (stuck) { stuck = false; } if (lives <= 0) this.start(w); }; G.score(0);
  w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 10); if (e.key === 'ArrowRight') px = Math.min(124, px + 10); if (e.key === ' ') stuck = false; };
  G.loop(dt => { G.cls(); if (lives > 0) { if (stuck) { bx = px + 18; by = 200; } else { bx += vx * dt; by += vy * dt;
      if (bx < 2 || bx > 156) { vx = -vx; bx = Math.max(2, Math.min(156, bx)); HW.click(); } if (by < 2) { vy = Math.abs(vy); HW.click(); }
      if (by > 202 && by < 208 && bx > px - 2 && bx < px + 38) { vy = -Math.abs(vy); vx = (bx - px - 18) / 9; HW.beep(440, .03, .05); }
      if (by > 222) { lives--; stuck = true; vx = 1.4; vy = -1.8 - lvl * .2; HW.buzz(120); if (lives <= 0) G.over(); }
      for (const b of br) if (b.a && bx > b.x && bx < b.x + 18 && by > b.y && by < b.y + 6) { b.a = 0; vy = -vy; G.score(G.sc + 10); HW.beep(660 + (b.y % 40) * 5, .03, .05); break; }
      if (br.every(b => !b.a)) { lvl++; build(); stuck = true; } } }
    br.forEach((b, i) => { if (b.a) (Math.floor(i / 8) % 2 ? G.dither(b.x, b.y, 18, 6) : G.R(b.x, b.y, 18, 6)); });
    G.R(px, 206, 36, 4); G.R(bx - 2, by - 2, 4, 4); for (let i = 0; i < lives; i++) G.R(150 - i * 8, 4, 5, 5); G.text('L' + lvl, 4, 2, 10);
    if (stuck && lives > 0) G.text('tap to launch', 80, 150, 10, true); if (lives <= 0) banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Pong ----------
APPG.pong = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'pong', 160, 220);
  let px = 60, cx = 60, bx = 80, by = 110, vx = 1.2, vy = 1.8, me = 0, cpu = 0, wait = 60;
  G.c.onpointermove = e => px = Math.max(0, Math.min(124, G.pos(e)[0] - 18)); G.c.onpointerdown = e => { G.c.onpointermove(e); if (me >= 7 || cpu >= 7) this.start(w); };
  w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 12); if (e.key === 'ArrowRight') px = Math.min(124, px + 12); };
  const serve = d => { bx = 80; by = 110; vx = (Math.random() - .5) * 2.4; vy = d * (1.8 + (me + cpu) * .08); wait = 50; };
  G.loop(dt => { G.cls(); for (let x = 0; x < 160; x += 8) G.R(x, 110, 4, 1);
    if (me < 7 && cpu < 7) { cx += Math.sign(bx - 18 - cx) * Math.min(Math.abs(bx - 18 - cx), 1.35 * dt);
      if (wait > 0) wait -= dt; else { bx += vx * dt; by += vy * dt; if (bx < 2 || bx > 158) { vx = -vx; HW.click(); }
        if (vy > 0 && by > 202 && by < 210 && bx > px - 2 && bx < px + 38) { vy = -Math.abs(vy) * 1.04; vx = (bx - px - 18) / 8; HW.beep(500, .03, .05); }
        if (vy < 0 && by < 18 && by > 10 && bx > cx - 2 && bx < cx + 38) { vy = Math.abs(vy) * 1.04; vx = (bx - cx - 18) / 8; HW.beep(380, .03, .05); }
        if (by > 224) { cpu++; HW.buzz(80); serve(-1); } if (by < -4) { me++; G.score(me); HW.beep(880, .08, .08); serve(1); } } }
    G.R(px, 206, 36, 4); G.R(cx, 10, 36, 4); G.R(bx - 2, by - 2, 4, 4); G.text(String(cpu), 6, 92, 16); G.text(String(me), 6, 114, 16);
    if (me >= 7 || cpu >= 7) { if (!G.done) { G.done = 1; G.sc = me; G.over(); } banner(G, me >= 7 ? 'YOU WIN' : 'CPU WINS', 'tap to play again'); } }); } }, gameClose);

// ---------- Runner ----------
APPG.runner = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'runner', 220, 110);
  let y = 0, v = 0, obs = [], t = 0, sp = 2.2, dist = 0, state = 'ready', duck = false;
  const jump = () => { if (state === 'dead') { if (Date.now() - G.deadAt > 400) this.start(w); return; } state = 'play'; if (y === 0) { v = 4.4; HW.beep(620, .04, .05); } };
  G.c.onpointerdown = e => { e.preventDefault(); const [, py] = G.pos(e); if (py > 80 && state === 'play') duck = true; else jump(); }; G.c.onpointerup = () => duck = false;
  w.key = e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } if (e.key === 'ArrowDown') duck = e.type === 'keydown'; };
  G.loop(dt => { G.cls(); if (state === 'play') { v -= .25 * dt; y = Math.max(0, y + v * dt); if (y === 0) v = 0; dist += sp * dt; sp = 2.2 + dist / 1500; G.score(Math.floor(dist / 10));
      t -= sp * dt; if (t <= 0) { const bird = dist > 800 && Math.random() < .3; obs.push({ x: 230, b: bird, h: bird ? 0 : 10 + Math.random() * 10, w: bird ? 12 : 6 + Math.random() * 8 }); t = 90 + Math.random() * 120; }
      obs.forEach(o => o.x -= sp * dt); obs = obs.filter(o => o.x > -20);
      const dh = duck && y === 0 ? 8 : 16; if (obs.some(o => o.x < 34 && o.x + o.w > 22 && (o.b ? (y + dh > 18 && y < 30) : y < o.h))) { state = 'dead'; G.deadAt = Date.now(); G.over(); } }
    G.R(0, 96, 220, 1); for (let i = 0; i < 220; i += 9) G.R((i - dist) % 220 + (((i - dist) % 220) < 0 ? 220 : 0), 99 + (i % 3), 2, 1);
    obs.forEach(o => { if (o.b) { G.R(o.x, 96 - 26, o.w, 4); G.R(o.x + 2, 96 - 30 + (Math.floor(dist / 20) % 2) * 6, 6, 3); } else { G.R(o.x, 96 - o.h, o.w, o.h); G.R(o.x - 2, 96 - o.h + 4, 2, 4); G.R(o.x + o.w, 96 - o.h + 2, 2, 4); } });
    const dk = duck && y === 0, py = 96 - y - (dk ? 8 : 16); G.R(22, py, dk ? 16 : 10, dk ? 8 : 12); G.R(dk ? 34 : 28, py - (dk ? 0 : 4), 6, 5); const leg = Math.floor(dist / 8) % 2; if (y === 0) { G.R(24 + leg * 4, 96 - 4, 2, 4); } else G.R(24, py + (dk ? 8 : 12), 2, 3);
    G.x.fillStyle = '#fff'; G.R(dk ? 37 : 31, py - (dk ? -1 : 3), 1, 1); G.x.fillStyle = '#000';
    if (state === 'ready') banner(G, 'RUNNER', 'tap to jump · tap low to duck'); if (state === 'dead') banner(G, 'GAME OVER', 'tap to run again'); }); } }, gameClose);

// ---------- Invaders ----------
APPG.invaders = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'invaders', 160, 220, '<button data-k="F" style="flex:1">FIRE</button>');
  let px = 74, shots = [], bombs = [], al = [], dir = 1, t = 0, lives = 3, wave = 1, cool = 0;
  const build = () => { al = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) al.push({ x: 14 + c * 16, y: 24 + r * 14, a: 1 }); }; build();
  const fire = () => { if (lives <= 0) return this.start(w); if (cool <= 0) { shots.push({ x: px + 6, y: 196 }); cool = 14; HW.beep(980, .03, .04); } };
  G.c.onpointermove = e => px = Math.max(0, Math.min(147, G.pos(e)[0] - 6)); G.c.onpointerdown = e => { G.c.onpointermove(e); fire(); };
  press($('[data-k="F"]', w.body), fire); w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 8); if (e.key === 'ArrowRight') px = Math.min(147, px + 8); if (e.key === ' ') { e.preventDefault(); fire(); } };
  G.loop(dt => { G.cls(); if (lives > 0) { cool -= dt; t += dt; const live = al.filter(a => a.a), speed = Math.max(4, 30 - (32 - live.length) - wave * 3);
      if (t > speed) { t = 0; const edge = live.some(a => (dir > 0 && a.x > 146) || (dir < 0 && a.x < 4)); live.forEach(a => { if (edge) a.y += 6; else a.x += dir * 3; }); if (edge) dir = -dir; HW.beep(120, .02, .03);
        if (live.length && Math.random() < .5 + wave * .1) { const s = live[Math.floor(Math.random() * live.length)]; bombs.push({ x: s.x + 5, y: s.y + 8 }); } }
      shots.forEach(s => s.y -= 4 * dt); bombs.forEach(b => b.y += 1.8 * dt);
      shots = shots.filter(s => { if (s.y < 0) return false; const h = al.find(a => a.a && s.x > a.x - 1 && s.x < a.x + 12 && s.y > a.y && s.y < a.y + 9); if (h) { h.a = 0; G.score(G.sc + 10 * wave); HW.beep(300, .05, .06); return false; } return true; });
      bombs = bombs.filter(b => { if (b.y > 220) return false; if (b.y > 200 && b.y < 210 && b.x > px && b.x < px + 13) { lives--; HW.buzz(150); if (lives <= 0) G.over(); return false; } return true; });
      if (al.some(a => a.a && a.y > 186)) { lives = 0; G.over(); } if (!al.some(a => a.a)) { wave++; build(); } }
    const fr = Math.floor(Date.now() / 400) % 2; al.forEach(a => { if (!a.a) return; G.R(a.x + 2, a.y, 8, 2); G.R(a.x, a.y + 2, 12, 4); G.R(a.x + (fr ? 0 : 2), a.y + 6, 2, 2); G.R(a.x + (fr ? 10 : 8), a.y + 6, 2, 2); G.x.fillStyle = '#fff'; G.R(a.x + 3, a.y + 3, 2, 1); G.R(a.x + 7, a.y + 3, 2, 1); G.x.fillStyle = '#000'; });
    shots.forEach(s => G.R(s.x, s.y, 1, 4)); bombs.forEach(b => { G.R(b.x, b.y, 2, 2); G.R(b.x + 1, b.y + 2, 1, 2); });
    G.R(px, 204, 13, 4); G.R(px + 5, 201, 3, 3); G.R(0, 212, 160, 1); for (let i = 0; i < lives; i++) G.R(4 + i * 10, 215, 7, 3); G.text('W' + wave, 140, 2, 10);
    if (lives <= 0) banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Sudoku ----------
APPG.sudoku = { open(w) { const s = Store.get('sudoku', null); if (s && !s.done) { Object.assign(w, s); this.draw(w); } else this.pick(w); },
  async pick(w) { const r = await sheet('New Sudoku', ['Easy', 'Medium', 'Hard']); if (r == null || r < 0) { if (!w.p) return closeApp('sudoku'); return; } this.gen(w, [40, 32, 26][r]); this.draw(w); },
  gen(w, givens) { const g = Array(81).fill(0), ok = (i, n) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) if (g[r * 9 + k] === n || g[k * 9 + c] === n || g[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === n) return false; return true; };
    const fill = i => { if (i === 81) return true; const ns = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - .5); for (const n of ns) if (ok(i, n)) { g[i] = n; if (fill(i + 1)) return true; g[i] = 0; } return false; }; fill(0);
    const sol = g.slice(), keep = new Set(); const idx = [...Array(81).keys()].sort(() => Math.random() - .5); idx.slice(0, givens).forEach(i => keep.add(i));
    Object.assign(w, { sol, p: g.map((v, i) => keep.has(i) ? v : 0), giv: g.map((v, i) => keep.has(i)), sel: -1, err: 0, done: false, t0: Date.now() }); this.save(w); },
  save(w) { Store.set('sudoku', { sol: w.sol, p: w.p, giv: w.giv, err: w.err, done: w.done, t0: w.t0 }); },
  draw(w) { w.action('New', () => this.pick(w));
    w.body.innerHTML = `<div class="pad" style="align-items:center;gap:8px"><small>Mistakes ${w.err}/3</small><div class="sgrid">${w.p.map((v, i) => { const r = Math.floor(i / 9), c = i % 9, sameN = w.sel >= 0 && v && v === w.p[w.sel];
      return `<button data-i="${i}" class="${w.giv[i] ? 'g' : ''} ${i === w.sel ? 'sel' : ''} ${sameN ? 'same' : ''} ${c % 3 === 2 && c < 8 ? 'br' : ''} ${r % 3 === 2 && r < 8 ? 'bb' : ''} ${v && !w.giv[i] && v !== w.sol[i] ? 'bad' : ''}">${v || ''}</button>`; }).join('')}</div>
      <div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}<small>${9 - w.p.filter(v => v === n).length || ''}</small></button>`).join('')}<button data-n="0">⌫</button></div></div>`;
    $$('.sgrid [data-i]', w.body).forEach(b => b.onclick = () => { w.sel = +b.dataset.i; HW.click(); this.draw(w); });
    $$('.npad [data-n]', w.body).forEach(b => press(b, () => { const i = w.sel, n = +b.dataset.n; if (i < 0 || w.giv[i] || w.done) return; w.p[i] = n; HW.click();
      if (n && n !== w.sol[i]) { w.err++; HW.buzz(80); if (w.err >= 3) { w.done = true; this.save(w); this.draw(w); return alertBox('Too many mistakes', 'Tap New for another puzzle.'); } }
      this.save(w); this.draw(w); if (w.p.every((v, k) => v === w.sol[k])) { w.done = true; this.save(w); const s = Math.round((Date.now() - w.t0) / 1000); HW.chime && HW.chime(); alertBox('Solved!', `Done in ${Math.floor(s / 60)} min ${s % 60} s.`); } })); } };

// ---------- Tic-tac-toe ----------
APPG.ttt = { open(w) { w.mode = 'cpu'; w.score = { x: 0, o: 0, d: 0 }; this.reset(w); },
  reset(w) { w.b = Array(9).fill(''); w.turn = 'X'; w.over = false; this.draw(w); },
  win(b) { for (const [a, c, d] of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) if (b[a] && b[a] === b[c] && b[a] === b[d]) return [b[a], [a, c, d]]; return b.every(Boolean) ? ['D', []] : null; },
  mm(b, me) { const r = this.win(b); if (r) return { s: r[0] === 'O' ? 1 : r[0] === 'X' ? -1 : 0 }; let bestM = { s: me === 'O' ? -2 : 2 };
    b.forEach((v, i) => { if (v) return; b[i] = me; const s = this.mm(b, me === 'O' ? 'X' : 'O').s; b[i] = ''; if (me === 'O' ? s > bestM.s : s < bestM.s) bestM = { s, i }; }); return bestM; },
  move(w, i) { if (w.over || w.b[i]) return; w.b[i] = w.turn; HW.click(); const r = this.win(w.b);
    if (r) return this.end(w, r); w.turn = w.turn === 'X' ? 'O' : 'X'; this.draw(w);
    if (w.mode === 'cpu' && w.turn === 'O') setTimeout(() => { const free = w.b.map((v, k) => v ? -1 : k).filter(k => k >= 0); const pick = Math.random() < .15 ? free[Math.floor(Math.random() * free.length)] : this.mm(w.b.slice(), 'O').i; this.move(w, pick); }, 350); },
  end(w, r) { w.over = true; w.line = r[1]; w.score[r[0] === 'D' ? 'd' : r[0].toLowerCase()]++; HW.beep(r[0] === 'X' ? 880 : 300, .1, .1); this.draw(w); },
  draw(w) { const r = this.win(w.b); w.body.innerHTML = `<div class="pad" style="align-items:center;gap:10px"><div class="tabs" style="align-self:stretch"><button data-m="cpu" class="${w.mode === 'cpu' ? 'on' : ''}">vs Computer</button><button data-m="2p" class="${w.mode === '2p' ? 'on' : ''}">2 players</button></div>
      <b class="mono" style="font-size:22px">X ${w.score.x} · O ${w.score.o} · Draw ${w.score.d}</b><div class="tttb">${w.b.map((v, i) => `<button data-i="${i}" class="${r && r[1].includes(i) ? 'win' : ''}">${v}</button>`).join('')}</div>
      <b>${r ? (r[0] === 'D' ? 'Draw!' : r[0] + ' wins!') : w.turn + '’s turn'}</b>${w.over ? '<button class="btn def" data-again>Play again</button>' : ''}</div>`;
    $$('[data-i]', w.body).forEach(b => b.onclick = () => { if (w.mode === 'cpu' && w.turn === 'O') return; this.move(w, +b.dataset.i); });
    $$('[data-m]', w.body).forEach(b => b.onclick = () => { w.mode = b.dataset.m; this.reset(w); }); const a = $('[data-again]', w.body); if (a) a.onclick = () => this.reset(w); } };

// ---------- Memory ----------
APPG.memory = { open(w) { this.reset(w); }, reset(w) { const pics = ['blocks', 'bird', 'run', 'alien', 'cloud', 'music', 'camera', 'clock'];
    w.cards = [...pics, ...pics].sort(() => Math.random() - .5).map(p => ({ p, up: false, done: false })); w.flips = 0; w.pick = []; w.t0 = Date.now(); this.draw(w); },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center;gap:10px"><b class="mono" style="font-size:22px">Moves ${w.flips} · Best ${best('memory') ? 99 - best('memory') : '–'}</b><div class="memb">${w.cards.map((c, i) => `<button data-i="${i}" class="${c.up || c.done ? 'up' : ''} ${c.done ? 'done' : ''}">${c.up || c.done ? svg(c.p) : ''}</button>`).join('')}</div><button class="btn" data-n>New game</button></div>`;
    $('[data-n]', w.body).onclick = () => this.reset(w);
    $$('[data-i]', w.body).forEach(b => b.onclick = () => { const c = w.cards[b.dataset.i]; if (c.up || c.done || w.pick.length === 2) return; c.up = true; w.pick.push(c); HW.click(); this.draw(w);
      if (w.pick.length === 2) { w.flips++; const [a, d] = w.pick; setTimeout(() => { if (a.p === d.p) { a.done = d.done = true; HW.beep(880, .06, .08); } a.up = d.up = false; w.pick = []; this.draw(w);
        if (w.cards.every(x => x.done)) { best('memory', 99 - w.flips); alertBox('All pairs found!', `${w.flips} moves.`); } }, a.p === d.p ? 250 : 700); } }); } };

// ---------- Word ----------
const WORDS = 'about above actor adapt admit adult after again agent agree ahead alarm album alert alive allow alone along alter amber angel anger angle angry apart apple apply arena argue arise armor array arrow aside asset audio audit avoid award aware badge baker basic beach beard beast begin being below bench berry birth black blade blame blank blast blend bless blind block blood bloom board boost bound brain brand brave bread break brick bride brief bring broad brown brush build bunch burst buyer cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill civil claim class clean clear clerk click cliff climb clock close cloud coach coast color couch could count court cover craft crane crash cream crime crisp cross crowd crown crush curve cycle daily dance dealt death debut delay depth diary dirty doubt dough draft drain drama dream dress drink drive eager eagle early earth eight elbow elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fancy feast fence fever field fifth fight final flame flash fleet flesh float flood floor flour fluid focus force forge forth found frame fresh front frost fruit funny ghost giant given glass globe glory glove grace grade grain grand grant grape graph grass great green greet grief group guard guess guest guide habit happy harsh heart heavy hello hobby honey honor horse hotel house human humor ideal image index inner input issue jelly jewel joint judge juice knife knock known label large laser later laugh layer learn lemon level light limit linen lions local logic loose lucky lunch magic major maker march match maybe mayor medal media melon metal meter might minor model money month moral motor mount mouse mouth movie music nerve never night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other ought outer owner paint panel paper party pasta patch peace peach pearl phase phone photo piano piece pilot pitch pixel pizza place plain plane plant plate point polar pound power press price pride prime print prize proof proud queen quick quiet quite radio raise rally range rapid ratio reach ready realm relax reply rider ridge right river roast robot rocky round route royal rural salad sauce scale scene scope score scout sense serve seven shade shake shape share shark sharp sheep shelf shell shift shine shirt shock shore short shout sight skill skirt sleep slice smart smile smoke snake solar solid solve sound south space spare spark speak speed spend spice spine sport staff stage stamp stand start state steam steel stick still stone store storm story strip study style sugar suite sunny super sweet swift sword table taste teach thank theme thick thing think third throw tiger title toast today topic total touch tough tower track trade train treat trend trial tribe truck trust truth twice uncle under union unity upper urban usual valid value video virus visit vital vivid vocal voice waste watch water whale wheat wheel where white whole woman world worry worth would write wrong yield young youth zebra'.split(' ');
APPG.word = { open(w) { const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), s = Store.get('word', null);
    if (s && s.day === day) Object.assign(w, s); else Object.assign(w, { day, ans: WORDS[(day * 7919) % WORDS.length], rows: [], cur: '', done: false, practice: false }); this.draw(w);
    w.key = e => { if (e.ctrlKey || e.metaKey) return; if (/^[a-z]$/i.test(e.key)) this.k(w, e.key.toLowerCase()); if (e.key === 'Backspace') this.k(w, '⌫'); if (e.key === 'Enter') this.k(w, '↵'); }; },
  save(w) { if (!w.practice) Store.set('word', { day: w.day, ans: w.ans, rows: w.rows, cur: '', done: w.done }); },
  marks(g, a) { const r = Array(5).fill('x'), left = a.split(''); g.split('').forEach((c, i) => { if (c === a[i]) { r[i] = 'g'; left[i] = null; } }); g.split('').forEach((c, i) => { if (r[i] === 'g') return; const j = left.indexOf(c); if (j >= 0) { r[i] = 'y'; left[j] = null; } }); return r; },
  k(w, c) { if (w.done) return; HW.click(); if (c === '⌫') w.cur = w.cur.slice(0, -1); else if (c === '↵') { if (w.cur.length < 5) return HW.buzz(40); w.rows.push(w.cur); const won = w.cur === w.ans; w.cur = '';
      if (won || w.rows.length === 6) { w.done = true; setTimeout(() => alertBox(won ? 'You got it!' : 'Out of tries', won ? `In ${w.rows.length} of 6.${w.practice ? '' : ' New word tomorrow.'}` : `The word was ${w.ans.toUpperCase()}.`), 400); if (won) best('word', (best('word') || 0) + 1); } this.save(w); }
    else if (w.cur.length < 5) w.cur += c; this.draw(w); },
  draw(w) { w.action(w.practice ? 'Daily' : 'Practice', () => { if (w.practice) { w.key = null; this.open(w); } else { Object.assign(w, { practice: true, ans: WORDS[Math.floor(Math.random() * WORDS.length)], rows: [], cur: '', done: false }); this.draw(w); } });
    const st = {}; w.rows.forEach(g => this.marks(g, w.ans).forEach((m, i) => { const c = g[i]; if (st[c] !== 'g') st[c] = m === 'g' ? 'g' : (st[c] === 'y' ? 'y' : m); }));
    const rows = [...w.rows.map(g => [g, this.marks(g, w.ans)]), ...(w.done ? [] : [[w.cur.padEnd(5), null]])]; while (rows.length < 6) rows.push(['     ', null]);
    w.body.innerHTML = `<div class="pad" style="align-items:center;gap:8px;padding-top:6px"><small>${w.practice ? 'PRACTICE' : 'WORD OF THE DAY'} · wins ${best('word')}</small><div class="wgrid">${rows.map(([g, m]) => g.split('').map((c, i) => `<span class="${m ? m[i] : (c.trim() ? 'on' : '')}">${c.trim().toUpperCase()}</span>`).join('')).join('')}</div>
      <div class="kb">${['qwertyuiop', 'asdfghjkl', '↵zxcvbnm⌫'].map(r => `<div>${[...r].map(c => `<button data-c="${c}" class="${st[c] || ''} ${c.length > 0 && '↵⌫'.includes(c) ? 'wide' : ''}">${c.toUpperCase()}</button>`).join('')}</div>`).join('')}</div>
      <small>■ right place · ▧ in the word · □ not in it</small></div>`;
    $$('[data-c]', w.body).forEach(b => press(b, () => this.k(w, b.dataset.c))); } };

// ---------- Simon ----------
APPG.simon = { open(w) { w.seq = []; w.i = 0; w.busy = false; this.draw(w); },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center;gap:12px"><b class="mono" style="font-size:24px" data-s>Score ${Math.max(0, w.seq.length - 1)} · Best ${best('simon')}</b><div class="simon">${[0, 1, 2, 3].map(i => `<button data-p="${i}" aria-label="Pad ${i + 1}"></button>`).join('')}</div><button class="btn def" data-start>${w.seq.length ? 'Restart' : 'Start'}</button></div>`;
    $('[data-start]', w.body).onclick = () => { w.seq = []; this.next(w); };
    $$('[data-p]', w.body).forEach(b => b.onpointerdown = e => { e.preventDefault(); if (w.busy || !w.seq.length) return; const p = +b.dataset.p; this.flash(w, p);
      if (p !== w.seq[w.i]) { HW.buzz([100, 50, 200]); best('simon', w.seq.length - 1); $('[data-s]', w.body).textContent = 'Wrong! Score ' + (w.seq.length - 1); w.seq = []; return; }
      if (++w.i === w.seq.length) { w.busy = true; setTimeout(() => this.next(w), 700); } }); },
  flash(w, p) { const b = $(`[data-p="${p}"]`, w.body); if (!b) return; b.classList.add('lit'); HW.beep([330, 440, 554, 659][p], .25, .12); setTimeout(() => b.classList.remove('lit'), 260); },
  async next(w) { w.seq.push(Math.floor(Math.random() * 4)); w.i = 0; w.busy = true; const s = $('[data-s]', w.body); if (s) s.textContent = `Score ${w.seq.length - 1} · Best ${best('simon')}`;
    await sleep(500); for (const p of w.seq) { this.flash(w, p); await sleep(Math.max(220, 520 - w.seq.length * 20)); } w.busy = false; } };

// ---------- 2048 ----------
APPG.g2048 = { open(w) { w.action('New', () => this.reset(w)); const s = Store.get('g2048', null); if (s) Object.assign(w, s); else this.reset(w, true); this.draw(w); this.keys(w); },
  reset(w, quiet) { w.b = Array(16).fill(0); w.sc = 0; this.add(w); this.add(w); if (!quiet) this.draw(w); },
  add(w) { const e = w.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) w.b[e[Math.floor(Math.random() * e.length)]] = Math.random() < .9 ? 2 : 4; },
  move(w, d) { const b = w.b, old = b.join(); let gain = 0;
    for (let r = 0; r < 4; r++) { const idx = [0, 1, 2, 3].map(c => d === 'L' ? r * 4 + c : d === 'R' ? r * 4 + 3 - c : d === 'U' ? c * 4 + r : (3 - c) * 4 + r);
      let line = idx.map(i => b[i]).filter(Boolean); for (let i = 0; i < line.length - 1; i++) if (line[i] === line[i + 1]) { line[i] *= 2; gain += line[i]; line.splice(i + 1, 1); }
      idx.forEach((i, k) => b[i] = line[k] || 0); }
    if (b.join() === old) return HW.buzz(20); w.sc += gain; w.best = Math.max(w.best || 0, w.sc); this.add(w); HW.click(); Store.set('g2048', { b, sc: w.sc, best: w.best }); this.draw(w);
    const over = !b.includes(0) && ![0, 1, 2, 3].some(r => [0, 1, 2].some(c => b[r * 4 + c] === b[r * 4 + c + 1] || b[c * 4 + r] === b[(c + 1) * 4 + r]));
    if (over) setTimeout(() => alertBox('Game over', 'Score ' + w.sc + '. Tap New to play again.'), 200); if (b.includes(2048) && !w.won) { w.won = true; alertBox('2048!', 'You did it. Keep going?'); } },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center"><div style="display:flex;gap:10px"><div class="hero" style="display:block;text-align:center;min-width:110px"><small>SCORE</small><div class="mono" style="font-size:28px">${w.sc}</div></div><div class="hero" style="display:block;text-align:center;min-width:110px"><small>BEST</small><div class="mono" style="font-size:28px">${w.best || 0}</div></div></div><div class="b2048">${w.b.map(v => `<div class="t v${v}">${v || ''}</div>`).join('')}</div><small>Swipe to slide the tiles.</small></div>`;
    const bd = $('.b2048', w.body); let s = null; bd.onpointerdown = e => { s = [e.clientX, e.clientY]; bd.setPointerCapture(e.pointerId); }; bd.onpointerup = e => { if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; s = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; this.move(w, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }; },
  keys(w) { addEventListener('keydown', e => { if (WM.cur !== 'g2048') return; const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m) { e.preventDefault(); this.move(w, m); } }); } };

// ---------- Mines ----------
APPG.mines = { open(w) { w.action('New', () => this.reset(w)); this.reset(w); },
  reset(w) { w.n = 9; w.m = 10; w.g = null; w.flag = false; w.over = false; w.t0 = 0; this.draw(w); },
  gen(w, safe) { const N = w.n * w.n, g = Array.from({ length: N }, () => ({ b: 0, o: 0, f: 0, c: 0 })); let k = 0; while (k < w.m) { const i = Math.floor(Math.random() * N); if (i === safe || g[i].b || this.nb(w, safe).includes(i)) continue; g[i].b = 1; k++; }
    g.forEach((c, i) => c.c = this.nb(w, i).filter(j => g[j].b).length); w.g = g; w.t0 = Date.now(); },
  nb(w, i) { const n = w.n, r = Math.floor(i / n), c = i % n, o = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = r + a, cc = c + b; if ((a || b) && rr >= 0 && cc >= 0 && rr < n && cc < n) o.push(rr * n + cc); } return o; },
  open1(w, i) { const c = w.g[i]; if (c.o || c.f) return; c.o = 1; if (!c.c && !c.b) this.nb(w, i).forEach(j => this.open1(w, j)); },
  tap(w, i, long) { if (w.over) return; if (!w.g) this.gen(w, i); const c = w.g[i];
    if (long || w.flag) { if (!c.o) { c.f = !c.f; HW.buzz(20); } return this.draw(w); }
    if (c.f) return; if (c.b) { w.over = true; w.g.forEach(x => { if (x.b) x.o = 1; }); HW.buzz([100, 50, 100]); this.draw(w); return setTimeout(() => alertBox('Boom', 'You hit a mine. Tap New to try again.'), 300); }
    this.open1(w, i); HW.click();
    if (w.g.every(x => x.b || x.o)) { w.over = true; const s = Math.round((Date.now() - w.t0) / 1000), best = Store.get('minesBest', 0); if (!best || s < best) Store.set('minesBest', s); this.draw(w); return setTimeout(() => alertBox('You win!', `Cleared in ${s} s.${!best || s < best ? ' New best!' : ''}`), 200); }
    this.draw(w); },
  draw(w) { const g = w.g || Array.from({ length: w.n * w.n }, () => ({ o: 0, f: 0 })), left = w.m - g.filter(x => x.f).length;
    w.body.innerHTML = `<div class="pad" style="align-items:center"><div style="display:flex;gap:10px;align-items:center"><b class="mono" style="font-size:26px">✸ ${left}</b><button class="btn ${w.flag ? 'def' : ''}" data-flag>⚑ Flag mode</button><small>Best ${Store.get('minesBest', 0) || '–'} s</small></div><div class="mgrid" style="grid-template-columns:repeat(${w.n},1fr)">${g.map((c, i) => `<button data-i="${i}" class="${c.o ? 'o' : ''} ${c.o && c.b ? 'b' : ''}">${c.f && !c.o ? '⚑' : c.o ? (c.b ? '✸' : c.c || '') : ''}</button>`).join('')}</div><small>Tap to open. Hold (or Flag mode) to flag a mine.</small></div>`;
    $('[data-flag]', w.body).onclick = () => { w.flag = !w.flag; this.draw(w); };
    $$('.mgrid button', w.body).forEach(b => press(b, () => this.tap(w, +b.dataset.i), () => this.tap(w, +b.dataset.i, true))); } };


// QOS 6 · games registry + adapter · © 2026 Zaid
// ---------- Snake (new) ----------
APPG.snake = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'snake', 160, 200, `<button data-k="L">◀</button><button data-k="U">▲</button><button data-k="D">▼</button><button data-k="R">▶</button>`);
  let s = [[10, 12], [9, 12], [8, 12]], d = [1, 0], nd = [1, 0], food = [15, 8], t = 0, dead = false, sp = 9;
  const place = () => { do food = [Math.floor(Math.random() * 20), Math.floor(Math.random() * 25)]; while (s.some(p => p[0] === food[0] && p[1] === food[1])); };
  const turn = k => { if (dead) return this.start(w); const m = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[k]; if (m && (m[0] !== -d[0] || m[1] !== -d[1])) nd = m; };
  $$('.gctl [data-k]', w.body).forEach(b => press(b, () => turn(b.dataset.k))); w.key = e => { const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (k) { e.preventDefault(); turn(k); } };
  let sx = null; G.c.onpointerdown = e => sx = [e.clientX, e.clientY]; G.c.onpointerup = e => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return dead && this.start(w); turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); };
  G.score(0); G.loop(dt => { if (!dead) { t += dt; if (t > sp) { t = 0; d = nd; const h0 = [s[0][0] + d[0], s[0][1] + d[1]];
      if (h0[0] < 0 || h0[1] < 0 || h0[0] >= 20 || h0[1] >= 25 || s.some(p => p[0] === h0[0] && p[1] === h0[1])) { dead = true; G.over(); } else { s.unshift(h0); if (h0[0] === food[0] && h0[1] === food[1]) { G.score(G.sc + 1); sp = Math.max(4, 9 - G.sc / 5); HW.beep(880, .04, .05); place(); } else s.pop(); } } }
    G.cls(); G.dither(food[0] * 8 + 1, food[1] * 8 + 1, 6, 6); G.R(food[0] * 8 + 2, food[1] * 8 + 2, 4, 4); s.forEach((p, i) => G.R(p[0] * 8 + (i ? 1 : 0), p[1] * 8 + (i ? 1 : 0), i ? 6 : 8, i ? 6 : 8));
    if (dead) banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);
// ---------- Dice (new) ----------
APPG.dice = { open(w) { const roll = () => { const n = Store.get('dicen', 2), v = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)); HW.buzz(20); HW.beep(300, .04, .05);
    w.body.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:20px;padding:30px 16px"><div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">${v.map(x => `<div class="die" style="width:96px;height:96px;border-radius:22px;background:var(--surface);box-shadow:var(--sh-2);display:grid;grid-template-columns:repeat(3,1fr);padding:14px;gap:4px;animation:pop .35s var(--ease)">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i style="border-radius:50%;background:${({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] })[x].includes(i) ? 'var(--ink)' : 'transparent'}"></i>`).join('')}</div>`).join('')}</div><b class="num" style="font-size:40px">${v.reduce((a, b) => a + b, 0)}</b><div class="seg" style="width:220px;margin:0">${[1, 2, 3].map(k => `<button data-n="${k}" class="${k === n ? 'on' : ''}">${k} ${k > 1 ? 'dice' : 'die'}</button>`).join('')}</div><button class="btn pri" data-r style="min-width:160px">Roll</button></div>`;
    $('[data-r]', w.body).onclick = roll; $$('[data-n]', w.body).forEach(b => b.onclick = () => { Store.set('dicen', +b.dataset.n); roll(); }); }; roll(); } };

// ---------- adapter: run a QOS 5 game inside a QOS 6 view ----------
const GAMES = [['snake', 'Snake', 'snake', ['#4ade80', '#166534'], 'Classic snake, swipe to turn'], ['g2048', '2048', 'n2048', ['#fbbf24', '#d97706'], 'Slide and merge to 2048'], ['blocks', 'Blocks', 'blocks', ['#818cf8', '#4338ca'], 'Falling blocks: clear lines, chase the high score'],
  ['flappy', 'Flappy', 'bird', ['#38bdf8', '#0369a1'], 'Tap to fly between the pipes'], ['bricks', 'Bricks', 'brick', ['#f87171', '#b91c1c'], 'Break every brick with the ball'], ['pong', 'Pong', 'pong', ['#94a3b8', '#334155'], 'Beat the computer to 7'],
  ['runner', 'Runner', 'run', ['#fb923c', '#c2410c'], 'Jump the cacti, duck the birds'], ['invaders', 'Invaders', 'alien', ['#a3e635', '#3f6212'], 'Defend Earth from pixel aliens'], ['sudoku', 'Sudoku', 'sudoku', ['#60a5fa', '#1e40af'], 'Easy to hard, a new puzzle every time'],
  ['ttt', 'Tic-tac-toe', 'ttt', ['#f472b6', '#9d174d'], 'Play a friend or the computer'], ['memory', 'Memory', 'cards', ['#c084fc', '#6b21a8'], 'Find the pairs'], ['word', 'Word', 'word', ['#34d399', '#047857'], 'Guess the 5-letter word in 6 tries'],
  ['simon', 'Simon', 'simon', ['#facc15', '#a16207'], 'Repeat the pattern of lights and sounds'], ['mines', 'Mines', 'mine', ['#71717a', '#27272a'], 'Classic minesweeper'], ['dice', 'Dice', 'dice', ['#e879f9', '#a21caf'], 'Roll 1 to 3 dice']];
GAMES.forEach(([id, name, icon, color, desc]) => app({ id, name, icon, color, desc, group: 'Games', size: '8 KB', open(ctx) { ctx.push({ title: name, large: false, render(b, v) {
  v.vb.style.paddingBottom = '0'; b.style.cssText = 'height:100%;display:flex;flex-direction:column'; const winEl = v.win.el;
  const w = { body: b, el: { get isConnected() { return winEl.isConnected; }, get hidden() { return winEl.classList.contains('hide'); } }, title: t => v.setTitle(t), action: (label, fn) => v.setActions([{ label, fn }]) };
  ctx.win.g = w; APPG[id].open(w); } }); }, close(ctx) { const w = ctx.win.g; if (w && w.stopGame) w.stopGame(); if (w && APPG[ctx.id].close) APPG[ctx.id].close(w); } }));
addEventListener('keydown', e => { const w = WM.cur && WM.wins[WM.cur] && WM.wins[WM.cur].g; if (w && w.key && !/input|textarea/i.test(document.activeElement.tagName)) w.key(e); });
addEventListener('keyup', e => { const w = WM.cur === 'runner' && WM.wins.runner && WM.wins.runner.g; if (w && w.key && e.key === 'ArrowDown') w.key(e); });

// QOS 7 · realistic system layer · © 2026 Zaid
// Springs + gestures, setup assistant with real consent, internet gating, Claude-powered web in the Claude app.
const QOS_V = '7.4', TERMS_V = '2026.11';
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
<h3>2. Your information stays on this device</h3><p>Your name, birthday, photo, contacts, notes, recordings and settings are saved only in this browser or phone. QOS has no account system and no servers that collect them. Erasing QOS (Settings → Storage → Reset) deletes them.</p>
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
  function hello(s) { const words = ['Hello', 'مرحبا', 'Bonjour', 'Hola', 'Ciao', 'Merhaba', 'Hallo']; s.style.justifyContent = 'center'; s.innerHTML = `<div style="flex:1"></div><div class="hello">Hello</div><p class="sub">Welcome to QOS 7</p><div style="flex:1"></div><div class="foot"><button class="btn pri blk" data-go>Get started</button><small style="color:var(--ink3);text-align:center">© 2026 Zaid</small></div>`;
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

const WP_CREDITS = ["Petra \u00b7 Diego Delso, CC BY-SA 3.0", "Wadi Rum \u00b7 Jorge L\u00e1scar, CC BY 2.0", "Aqaba \u00b7 Arian Zwegers, CC BY 2.0", "Amman \u00b7 Freedom's Falcon, public domain", "Wadi Rum dunes \u00b7 John Romano D'Orazio, CC BY-SA 4.0", "Wadi Rum rocks \u00b7 Daniel Case, CC BY-SA 3.0"];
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

// QOS 7 · app icons · original pictorial designs · © 2026 Zaid
// The icon glyph box is 56% of the squircle; with overflow visible a 24-unit glyph can paint the whole
// squircle from -10..34, so full-bleed icons draw their own background.
(() => {
  const css = document.createElement('style'); css.id = 'icons-css';
  css.textContent = '.ic>svg{overflow:visible}.ic{isolation:isolate}';
  document.head.append(css);
  const BG = f => `<rect x="-10" y="-10" width="44" height="44" fill="${f}"/>`;
  const LG = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const RG = (id, a, b) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const SHEEN = '<rect x="-10" y="-10" width="44" height="22" fill="url(#qsheen)" />';
  const T = (x, y, s, txt, fill, w = 800, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" font-family="Inter,-apple-system,system-ui,sans-serif" ${extra}>${txt}</text>`;
  const gear = (cx, cy, r, teeth, fill) => { let s = ''; for (let i = 0; i < teeth; i++) s += `<rect x="${cx - 1.6}" y="${cy - r - 2.6}" width="3.2" height="5" rx="1" fill="${fill}" transform="rotate(${i * 360 / teeth} ${cx} ${cy})"/>`; return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`; };
  const px = (rows, x0, y0, s, fill) => rows.map((r, y) => [...r].map((c, x) => c === '#' ? `<rect x="${x0 + x * s}" y="${y0 + y * s}" width="${s + .05}" height="${s + .05}" fill="${fill}"/>` : '').join('')).join('');
  const D = {};
  D.store = `<defs>${LG('st1', ['#1fb2ff', '#0a63e8'])}${LG('qsheen', ['rgba(255,255,255,.28)', 'rgba(255,255,255,0)'])}</defs>${BG('url(#st1)')}${SHEEN}
    <path d="M3.2 8.2h17.6l-1.2 13.2a2 2 0 0 1-2 1.8H6.4a2 2 0 0 1-2-1.8z" fill="#fff"/><path d="M7.6 9.6V6.4a4.4 4.4 0 0 1 8.8 0v3.2" fill="none" stroke="#fff" stroke-width="2.2"/>
    <path d="M8 14.2c1 2.6 2.4 3.6 4 3.6s3-1 4-3.6" fill="none" stroke="#0a63e8" stroke-width="2"/>`;
  D.settings = `<defs>${LG('se1', ['#b4b4b9', '#7c7c81'])}${LG('se2', ['#e5e5ea', '#a1a1a6'])}${LG('se3', ['#55555a', '#2c2c2e'])}</defs>${BG('url(#se1)')}
    ${gear(12, 12, 11.4, 26, '#48484a')}<circle cx="12" cy="12" r="10" fill="url(#se3)"/><circle cx="12" cy="12" r="8.2" fill="url(#se2)"/>${Array.from({ length: 6 }, (_, i) => `<rect x="11.2" y="5" width="1.6" height="7" rx=".8" fill="#6e6e73" transform="rotate(${i * 60} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="3.4" fill="#48484a"/><circle cx="12" cy="12" r="1.6" fill="#d1d1d6"/>`;
  D.web = `<defs>${LG('wb1', ['#ffffff', '#e8eaef'])}${LG('wb2', ['#2fc4ff', '#0a6cf2'])}</defs>${BG('url(#wb1)')}
    <circle cx="12" cy="12" r="13" fill="url(#wb2)"/>${Array.from({ length: 36 }, (_, i) => `<rect x="11.8" y="-.4" width=".4" height="${i % 3 ? 1.6 : 2.6}" fill="#fff" opacity=".85" transform="rotate(${i * 10} 12 12)"/>`).join('')}
    <g transform="rotate(45 12 12)"><path d="M12 2.4l2.4 9.6h-4.8z" fill="#ff3b30"/><path d="M12 21.6l2.4-9.6h-4.8z" fill="#fff"/></g><circle cx="12" cy="12" r="1" fill="#0a6cf2"/>`;
  D.youtube = `${BG('#fff')}<rect x="-1.5" y="3.5" width="27" height="17" rx="5.5" fill="#ff1a1a"/><path d="M9.6 8v8l7-4z" fill="#fff"/>`;
  D.news = `<defs>${LG('nw1', ['#ff5a6e', '#e8203f'])}</defs>${BG('url(#nw1)')}
    <path d="M2 2.5h14.5v19H4.5A2.5 2.5 0 0 1 2 19z" fill="#fff"/><path d="M16.5 7H22v12a2.5 2.5 0 0 1-5 0z" fill="#ffd7dc"/>
    <rect x="4.4" y="5" width="9.6" height="4" rx=".6" fill="#e8203f"/><rect x="4.4" y="11" width="9.6" height="1.4" rx=".7" fill="#c7c7cc"/><rect x="4.4" y="14" width="9.6" height="1.4" rx=".7" fill="#c7c7cc"/><rect x="4.4" y="17" width="6.4" height="1.4" rx=".7" fill="#c7c7cc"/>`;
  D.today = `<defs>${LG('td1', ['#ffae3d', '#ff5e1a'])}</defs>${BG('url(#td1)')}
    <rect x="3" y="5.5" width="18" height="16.5" rx="3.2" fill="#fff" opacity=".55"/><rect x="1" y="2" width="22" height="17.5" rx="3.4" fill="#fff"/>
    <circle cx="7.4" cy="8.4" r="3" fill="#ffb020"/><rect x="12" y="6.2" width="8.4" height="1.6" rx=".8" fill="#1c1c1e"/><rect x="12" y="9.2" width="6" height="1.4" rx=".7" fill="#aeaeb2"/>
    <rect x="3.6" y="13.2" width="16.8" height="1.4" rx=".7" fill="#d1d1d6"/><rect x="3.6" y="16" width="11" height="1.4" rx=".7" fill="#d1d1d6"/>`;
  const pg = (cx, cy, r, rot = 0) => `<path d="${Array.from({ length: 5 }, (_, i) => { const t = (rot + i * 72 - 90) * Math.PI / 180; return (i ? 'L' : 'M') + (cx + r * Math.cos(t)).toFixed(2) + ' ' + (cy + r * Math.sin(t)).toFixed(2); }).join('')}z" fill="#1c1c1e"/>`;
  D.sports = `<defs>${LG('sp1', ['#3ccf6e', '#169247'])}${RG('sp2', '#ffffff', '#d6d6db')}<clipPath id="spc"><circle cx="12" cy="12" r="10.4"/></clipPath></defs>${BG('url(#sp1)')}
    <path d="M-10 25h44" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/><circle cx="12" cy="12" r="10.4" fill="url(#sp2)"/>
    <g clip-path="url(#spc)">${pg(12, 12, 3.6)}${[0, 72, 144, 216, 288].map(a => { const t = (a - 90) * Math.PI / 180; return pg(12 + 10.6 * Math.cos(t), 12 + 10.6 * Math.sin(t), 3.6, 36) + `<path d="M${(12 + 3.6 * Math.cos(t)).toFixed(2)} ${(12 + 3.6 * Math.sin(t)).toFixed(2)}L${(12 + 7.6 * Math.cos(t)).toFixed(2)} ${(12 + 7.6 * Math.sin(t)).toFixed(2)}" stroke="#1c1c1e" stroke-width=".8"/>`; }).join('')}</g>
    <circle cx="12" cy="12" r="10.4" fill="none" stroke="#1c1c1e" stroke-opacity=".25" stroke-width=".5"/>`;
  D.weather = `<defs>${LG('wx1', ['#3d9bff', '#7cc6ff'])}${RG('wx2', '#ffe46b', '#ffb300')}${LG('wx3', ['#ffffff', '#dfe9f5'])}</defs>${BG('url(#wx1)')}
    <circle cx="15.5" cy="7" r="6" fill="url(#wx2)"/><path d="M5.2 21.5a4.7 4.7 0 0 1-.6-9.4 6.2 6.2 0 0 1 11.6-1.7 4.6 4.6 0 0 1 3.9 8.6 3.8 3.8 0 0 1-2.4 2.5z" fill="url(#wx3)"/>`;
  D.maps = `${BG('#e7efd8')}<path d="M-10 6l20-16h24v10L6 34h-16z" fill="#cfe6b4"/><path d="M14 34L34 10v24z" fill="#bfe0f5"/>
    <path d="M-10 15C2 13 10 18 34 2" stroke="#fff" stroke-width="3.4" fill="none"/><path d="M4 -10C6 4 14 14 16 34" stroke="#ffcc33" stroke-width="2.6" fill="none"/><path d="M-10 15C2 13 10 18 34 2" stroke="#9cc2ff" stroke-width=".8" fill="none"/>
    <path d="M12 21s-6.2-6.4-6.2-10.6a6.2 6.2 0 0 1 12.4 0C18.2 14.6 12 21 12 21z" fill="#ff3b30"/><circle cx="12" cy="10.4" r="2.4" fill="#fff"/>`;
  D.radio = `<defs>${LG('rd1', ['#b46cff', '#6a1fe0'])}</defs>${BG('url(#rd1)')}
    <circle cx="12" cy="12" r="2.8" fill="#fff"/><path d="M7.4 16.6a6.5 6.5 0 0 1 0-9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2" stroke="#fff" stroke-width="2.2" fill="none"/>
    <path d="M4 20a11.3 11.3 0 0 1 0-16M20 4a11.3 11.3 0 0 1 0 16" stroke="#fff" stroke-width="2.2" fill="none" opacity=".7"/>`;
  D.translate = `<defs>${LG('tr1', ['#1e88ff', '#0450c9'])}</defs>${BG('url(#tr1)')}
    <path d="M-.5 2.5h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H5l-3.8 3v-3h-1.7A2.5 2.5 0 0 1-3 13V5a2.5 2.5 0 0 1 2.5-2.5z" fill="#fff"/>${T(5.5, 12.6, 9, 'A', '#0450c9')}
    <path d="M24.5 8.5h-10a2.5 2.5 0 0 0-2.5 2.5v8a2.5 2.5 0 0 0 2.5 2.5h6.5l3.8 3v-3h-.3a2.5 2.5 0 0 0 2.5-2.5v-8a2.5 2.5 0 0 0-2.5-2.5z" fill="#1c1c1e"/>${T(19.6, 18.6, 8.5, 'ع', '#fff', 700)}`;
  D.dict = `<defs>${LG('dc1', ['#c0392b', '#7d1d14'])}</defs>${BG('url(#dc1)')}
    <path d="M12 5.4C9.6 3.6 6 3 1.4 3.4v15.4c4.6-.4 8.2.2 10.6 2z" fill="#fff"/><path d="M12 5.4c2.4-1.8 6-2.4 10.6-2v15.4c-4.6-.4-8.2.2-10.6 2z" fill="#f4ece0"/>
    <path d="M3.6 7.4c2.2-.1 4.4.2 6.2 1M3.6 10.4c2.2-.1 4.4.2 6.2 1M3.6 13.4c2.2-.1 4.4.2 6.2 1M14.2 8.4c1.8-.8 4-1.1 6.2-1M14.2 11.4c1.8-.8 4-1.1 6.2-1" stroke="#c7b9a6" stroke-width=".9" fill="none"/>${T(17.4, 17.6, 6, 'Aa', '#7d1d14')}`;
  D.markets = `${BG('#000')}<path d="M-10 6h44M-10 12h44M-10 18h44" stroke="#2c2c2e" stroke-width=".5"/>
    <defs>${LG('mk1', ['rgba(48,209,88,.55)', 'rgba(48,209,88,0)'])}</defs><path d="M-2 19l4.5-4.5 4 2.5 5-7 3.5 3 5.5-8.5 4 2v20H-2z" fill="url(#mk1)"/>
    <path d="M-2 19l4.5-4.5 4 2.5 5-7 3.5 3 5.5-8.5 4 2" stroke="#30d158" stroke-width="2" fill="none"/>`;
  D.ask = `<defs>${LG('ak1', ['#ff7ab8', '#7b3dff'], 1, 1)}</defs>${BG('url(#ak1)')}
    <path d="M12 1.5c.7 5.4 3.6 8.3 9 9-5.4.7-8.3 3.6-9 9-.7-5.4-3.6-8.3-9-9 5.4-.7 8.3-3.6 9-9z" fill="#fff"/><path d="M19.5 15.5c.3 2.2 1.3 3.2 3.5 3.5-2.2.3-3.2 1.3-3.5 3.5-.3-2.2-1.3-3.2-3.5-3.5 2.2-.3 3.2-1.3 3.5-3.5z" fill="#fff" opacity=".85"/>`;
  D.notes = `${BG('#fff')}<rect x="-10" y="-10" width="44" height="13.5" fill="#ffd60a"/><rect x="-10" y="3.5" width="44" height="1" fill="#e6b800"/>
    ${[9, 14, 19, 24, 29].map(y => `<rect x="-10" y="${y}" width="44" height=".55" fill="#d1d1d6"/>`).join('')}<path d="M-1 -10v44" stroke="#e5e5ea" stroke-width=".6"/>`;
  D.files = `${BG('#fff')}<path d="M0 5.5A2.5 2.5 0 0 1 2.5 3h5.6l2.4 2.6h11A2.5 2.5 0 0 1 24 8.1V19a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 0 19z" fill="#1a8cff"/>
    <defs>${LG('fl1', ['#6fc2ff', '#2a9bff'])}</defs><path d="M0 9.6A2.5 2.5 0 0 1 2.5 7.1h19A2.5 2.5 0 0 1 24 9.6V19a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 0 19z" fill="url(#fl1)"/>`;
  D.calc = `${BG('#1c1c1e')}${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<circle cx="${-2.6 + c * 8.8}" cy="${-2.6 + r * 8.8}" r="3.4" fill="${c === 3 ? '#ff9f0a' : r === 0 ? '#a5a5a5' : '#505050'}"/>`).join('')).join('')}`;
  D.camera = `<defs>${LG('cm1', ['#f2f2f7', '#a1a1a8'])}${RG('cm2', '#5a6b8c', '#0b0f1a')}</defs>${BG('url(#cm1)')}
    <path d="M1 8.2A2.6 2.6 0 0 1 3.6 5.6h3l1.6-2.4h7.6l1.6 2.4h3A2.6 2.6 0 0 1 23 8.2v10.4a2.6 2.6 0 0 1-2.6 2.6H3.6A2.6 2.6 0 0 1 1 18.6z" fill="#2c2c2e"/>
    <circle cx="12" cy="13.2" r="5.6" fill="#48484a"/><circle cx="12" cy="13.2" r="4.3" fill="url(#cm2)"/><circle cx="10.6" cy="11.8" r="1.1" fill="#fff" opacity=".6"/><circle cx="19.4" cy="8.4" r=".9" fill="#ffd60a"/>`;
  D.photos = `<defs>${LG('ph1', ['#79c7ff', '#ffd1e8'])}</defs>${BG('#fff')}
    <rect x="-1" y="3" width="26" height="18" rx="3" fill="url(#ph1)"/><circle cx="17.5" cy="8.4" r="2.6" fill="#ffe14d"/>
    <path d="M-1 18.4l7.2-7.6 5 5.2 3.2-3 10.6 8.6V21H-1z" fill="#34c759"/><path d="M-1 21v-2.6l7.2-7.6 5 5.2 3.2-3 10.6 8.6" fill="none" stroke="#248a3d" stroke-width=".8"/>
    <rect x="-1" y="3" width="26" height="18" rx="3" fill="none" stroke="#e5e5ea" stroke-width=".8"/>`;
  D.clock = `${BG('#1c1c1e')}<circle cx="12" cy="12" r="14" fill="#fff"/>${Array.from({ length: 12 }, (_, i) => `<rect x="11.6" y="-1.2" width=".8" height="${i % 3 ? 1.6 : 2.6}" fill="#1c1c1e" transform="rotate(${i * 30} 12 12)"/>`).join('')}
    <path d="M12 12L7.6 5.6" stroke="#1c1c1e" stroke-width="1.8"/><path d="M12 12l7.4 3.2" stroke="#1c1c1e" stroke-width="1.4"/><path d="M12 12L6.2 18.4" stroke="#ff9500" stroke-width=".7"/><circle cx="12" cy="12" r="1.2" fill="#ff9500"/>`;
  D.phone = `<defs>${LG('pn1', ['#5df27c', '#20b53f'])}</defs>${BG('url(#pn1)')}
    <path d="M7.6 2.4c.8-.5 1.8-.2 2.3.6l2 3.4c.4.7.3 1.6-.3 2.2l-1.6 1.5c.9 2 2.3 3.6 4.2 4.6l1.6-1.5c.6-.6 1.5-.7 2.2-.3l3.3 2.1c.8.5 1.1 1.5.6 2.3l-1.1 1.9c-.8 1.4-2.5 2.1-4.1 1.6C10.4 19.4 4.9 13.9 3.5 7.6c-.4-1.6.3-3.3 1.7-4.1z" fill="#fff"/>`;
  D.recorder = `${BG('#1c1c1e')}${[3, 6, 10, 7, 13, 9, 15, 8, 11, 5, 8, 3].map((hh, i) => `<rect x="${-3.6 + i * 2.6}" y="${12 - hh / 2 - 1}" width="1.5" height="${hh + 2}" rx=".75" fill="#ff375f"/>`).join('')}`;
  D.paint = `<defs>${LG('pt1', ['#c86bff', '#ff4f9a'], 1, 1)}</defs>${BG('url(#pt1)')}
    <path d="M12 1.6C5.6 1.6 1 6 1 11.6c0 5 3.6 9.4 8.6 9.4 1.6 0 2.2-1 2.2-2 0-1.4-1.2-1.6-1.2-3 0-1.2 1-2 2.4-2h3.6c3.6 0 6.4-2.2 6.4-5.6 0-4-4.6-6.8-11-6.8z" fill="#f6ecd9"/>
    <circle cx="6" cy="10.6" r="1.8" fill="#ff3b30"/><circle cx="8.6" cy="6" r="1.8" fill="#ffcc00"/><circle cx="13.6" cy="4.8" r="1.8" fill="#34c759"/><circle cx="18.4" cy="7.4" r="1.8" fill="#0a84ff"/><circle cx="5.6" cy="15.6" r="1.6" fill="#af52de"/>`;
  D.music = `<defs>${LG('mu1', ['#ff6b84', '#fa233b'])}</defs>${BG('url(#mu1)')}
    <path d="M9 17.4V5.2l11-2.4v12.2" stroke="#fff" stroke-width="2" fill="none"/><path d="M9 7.6l11-2.4V2.8L9 5.2z" fill="#fff"/><ellipse cx="6.4" cy="17.6" rx="3.2" ry="2.6" fill="#fff"/><ellipse cx="17.4" cy="15.2" rx="3.2" ry="2.6" fill="#fff"/>`;
  D.terminal = `${BG('#0d0d0f')}<rect x="-10" y="-10" width="44" height="5" fill="#2c2c2e"/><circle cx="-5.5" cy="-7.5" r=".9" fill="#ff5f57"/><circle cx="-2.5" cy="-7.5" r=".9" fill="#febc2e"/><circle cx=".5" cy="-7.5" r=".9" fill="#28c840"/>
    <path d="M1 6.5l5 4.5-5 4.5" stroke="#30d158" stroke-width="2.4" fill="none"/><rect x="9" y="15" width="9" height="2.4" rx=".6" fill="#30d158"/>`;
  D.compass = `${BG('#000')}<circle cx="12" cy="12" r="13.5" fill="none" stroke="#3a3a3c" stroke-width=".8"/>${Array.from({ length: 48 }, (_, i) => `<rect x="11.82" y="-1.6" width=".36" height="${i % 4 ? 1.3 : 2.4}" fill="#fff" opacity="${i % 4 ? .5 : 1}" transform="rotate(${i * 7.5} 12 12)"/>`).join('')}
    ${T(12, 5.2, 3.6, 'N', '#fff', 700)}<path d="M12 4.6l2 7.4h-4z" fill="#ff3b30"/><path d="M12 19.4l2-7.4h-4z" fill="#e5e5ea"/><circle cx="12" cy="12" r="1" fill="#000"/>`;
  D.convert = `<defs>${LG('cv1', ['#29d3e8', '#0a84a8'])}</defs>${BG('url(#cv1)')}
    <path d="M2 8.2h17M14.4 3.4l4.8 4.8-4.8 4.8" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M22 15.8H5M9.6 11l-4.8 4.8 4.8 4.8" stroke="#fff" stroke-width="2.6" fill="none" opacity=".75"/>`;
  D.prayer = `<defs>${LG('pr1', ['#0f6b5f', '#05332e'])}${LG('pr2', ['#ffe7a3', '#d4a73a'])}</defs>${BG('url(#pr1)')}
    <path d="M14.6 1.6a9.6 9.6 0 1 0 6.6 15.2A8 8 0 1 1 14.6 1.6z" fill="url(#pr2)"/><path d="M19 3.4l.9 2.2 2.3.2-1.8 1.5.6 2.3-2-1.3-2 1.3.6-2.3-1.8-1.5 2.3-.2z" fill="url(#pr2)"/>
    <path d="M-10 26h44v8h-44z" fill="#03241f"/><path d="M4 26v-3.6a3 3 0 0 1 6 0V26M14 26v-3.6a3 3 0 0 1 6 0V26" fill="#03241f"/>`;
  D.quran = `<defs>${LG('qr1', ['#0b7a4b', '#033d25'])}${LG('qr2', ['#ffe7a3', '#c99a2e'])}</defs>${BG('url(#qr1)')}
    <rect x="3" y="1.4" width="18" height="21.2" rx="2" fill="#0d5c3a" stroke="url(#qr2)" stroke-width="1.2"/>
    <g transform="translate(12 12)"><rect x="-5" y="-5" width="10" height="10" fill="url(#qr2)"/><rect x="-5" y="-5" width="10" height="10" fill="url(#qr2)" transform="rotate(45)"/><circle r="2.8" fill="#0d5c3a"/><circle r="1.4" fill="url(#qr2)"/></g>`;
  // games
  D.snake = `<defs>${LG('sn1', ['#1f4d2b', '#0e2416'])}</defs>${BG('url(#sn1)')}
    <path d="M-2 18h10a3 3 0 0 0 0-6H4a3 3 0 0 1 0-6h12" stroke="#7ef29a" stroke-width="4.4" fill="none"/><circle cx="17" cy="6" r="2.9" fill="#7ef29a"/><circle cx="18" cy="5.2" r=".8" fill="#0e2416"/>
    <circle cx="19" cy="17" r="2.6" fill="#ff453a"/><path d="M19 14.4c.2-1 .8-1.6 1.6-1.8" stroke="#34c759" stroke-width=".9" fill="none"/>`;
  D.g2048 = `${BG('#edc22e')}<rect x="-10" y="-10" width="44" height="44" fill="url(#qsheen)" opacity=".6"/>${T(12, 15.6, 10.4, '2048', '#fff', 800, 'middle', 'letter-spacing="-.6"')}`;
  D.blocks = `${BG('#121a3a')}${[['#ff453a', [[0, 4], [1, 4], [1, 3], [2, 3]]], ['#0a84ff', [[3, 4], [4, 4], [5, 4], [5, 3]]], ['#ffd60a', [[2, 1], [3, 1], [2, 2], [3, 2]]], ['#30d158', [[0, 2], [0, 3], [1, 2], [0, 1]]], ['#bf5af2', [[4, 1], [4, 2], [5, 2], [4, 0]]]]
    .map(([c, cells]) => cells.map(([x, y]) => `<rect x="${-3 + x * 5}" y="${-1 + y * 5}" width="4.6" height="4.6" rx="1" fill="${c}"/><rect x="${-2.4 + x * 5}" y="${-.4 + y * 5}" width="3.4" height="1" rx=".5" fill="#fff" opacity=".35"/>`).join('')).join('')}`;
  D.flappy = `<defs>${LG('fp1', ['#4fc3ff', '#b8ecff'])}</defs>${BG('url(#fp1)')}<rect x="-10" y="27" width="44" height="7" fill="#ded895"/>
    <rect x="17" y="-10" width="7" height="12" fill="#5ec639"/><rect x="16" y="1" width="9" height="3" rx=".6" fill="#4caf2f"/><rect x="17" y="18" width="7" height="16" fill="#5ec639"/><rect x="16" y="17" width="9" height="3" rx=".6" fill="#4caf2f"/>
    <ellipse cx="6" cy="11" rx="6" ry="5" fill="#ffd60a"/><ellipse cx="3.6" cy="12.2" rx="2.8" ry="1.8" fill="#fff3b0"/><circle cx="8.4" cy="9.2" r="1.7" fill="#fff"/><circle cx="9" cy="9.2" r=".8" fill="#000"/><path d="M10.6 11.4h3.4l-1.2 1.6h-2.6z" fill="#ff6a00"/>`;
  D.bricks = `${BG('#16161a')}${[['#ff453a', 0], ['#ff9f0a', 1], ['#ffd60a', 2], ['#30d158', 3]].map(([c, r]) => [0, 1, 2, 3, 4].map(k => `<rect x="${-6 + k * 7.4 - (r % 2) * 3.7}" y="${-3 + r * 3.4}" width="6.8" height="2.8" rx=".7" fill="${c}"/>`).join('')).join('')}
    <circle cx="14" cy="17" r="1.6" fill="#fff"/><rect x="5" y="23.4" width="10" height="2" rx="1" fill="#fff"/>`;
  D.pong = `${BG('#0a0a0c')}<path d="M12 -10v44" stroke="#fff" stroke-width="1" stroke-dasharray="2 2" opacity=".5"/><rect x="-3" y="4" width="2.4" height="9" rx="1" fill="#fff"/><rect x="24.6" y="11" width="2.4" height="9" rx="1" fill="#fff"/><rect x="15" y="7" width="2.6" height="2.6" fill="#fff"/>`;
  D.runner = `<defs>${LG('rn1', ['#ff9f5a', '#ffd27a'])}</defs>${BG('url(#rn1)')}<circle cx="18" cy="4" r="4" fill="#fff6d8" opacity=".9"/><rect x="-10" y="21" width="44" height="13" fill="#5a3a1e"/>
    ${px(['  ## ', '  ## ', ' ####', '# ## #', '  ## ', ' #  #', '#    #'], 1, 6.4, 2.1, '#1c1c1e')}<path d="M18 21v-8m0 3h-2.4v-3M18 15h2.4v-3" stroke="#2e7d32" stroke-width="2" fill="none"/>`;
  D.invaders = `${BG('#000')}${px(['  #     #  ', '   #   #   ', '  #######  ', ' ## ### ## ', '###########', '# ####### #', '# #     # #', '   ## ##   '], .5, 5, 2.1, '#30d158')}${[-6, 0, 6, 12, 18, 24, 30].map((x, i) => `<rect x="${x}" y="${-6 + (i * 7) % 5}" width=".7" height=".7" fill="#fff" opacity=".6"/>`).join('')}`;
  D.sudoku = `${BG('#fff')}<rect x="-1" y="-1" width="26" height="26" fill="none" stroke="#1c1c1e" stroke-width="1.4"/><path d="M7.67 -1v26M16.33 -1v26M-1 7.67h26M-1 16.33h26" stroke="#1c1c1e" stroke-width=".9"/>
    ${[[0, 0, 5], [1, 1, 3], [2, 0, 8], [0, 2, 1], [2, 2, 7], [1, 0, 4]].map(([c, r, n]) => T(3.33 + c * 8.67, 6.4 + r * 8.67, 5.6, n, n === 7 ? '#0a84ff' : '#1c1c1e', 600)).join('')}`;
  D.ttt = `<defs>${LG('tt1', ['#2a7bff', '#1846c9'])}</defs>${BG('url(#tt1)')}<path d="M5 -2v28M19 -2v28M-2 5h28M-2 19h28" stroke="#fff" stroke-width="1.6" opacity=".9"/>
    <path d="M-1 -1l4 4m0-4l-4 4M10 10l4 4m0-4l-4 4" stroke="#ff453a" stroke-width="2"/><circle cx="12" cy="1" r="2.2" fill="none" stroke="#ffd60a" stroke-width="1.8"/><circle cx="23" cy="23" r="2.2" fill="none" stroke="#ffd60a" stroke-width="1.8"/>`;
  D.memory = `<defs>${LG('me1', ['#7f5cff', '#4524c2'])}</defs>${BG('url(#me1)')}
    <rect x="1" y="3" width="11" height="16" rx="2" fill="#fff" transform="rotate(-12 6.5 11)"/><rect x="11" y="4" width="11" height="16" rx="2" fill="#ffd60a" transform="rotate(10 16.5 12)"/>
    <path d="M6.4 14.6s-3.2-2-3.2-4a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2-3.2 4-3.2 4z" fill="#ff375f" transform="rotate(-12 6.5 11)"/><path d="M16.5 8.6l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#4524c2" transform="rotate(10 16.5 12)"/>`;
  D.word = `${BG('#1c1c1e')}${[['W', '#538d4e'], ['O', '#b59f3b'], ['R', '#538d4e'], ['D', '#3a3a3c']].map(([l, c], i) => `<rect x="${(i % 2) * 12.5 - .5}" y="${Math.floor(i / 2) * 12.5 - .5}" width="11" height="11" rx="1.4" fill="${c}"/>${T((i % 2) * 12.5 + 5, Math.floor(i / 2) * 12.5 + 8.2, 7.4, l, '#fff')}`).join('')}`;
  D.simon = `${BG('#141416')}<path d="M12 12V-.5A12.5 12.5 0 0 0-.5 12z" fill="#30d158"/><path d="M12 12V-.5A12.5 12.5 0 0 1 24.5 12z" fill="#ff453a"/><path d="M12 12H-.5A12.5 12.5 0 0 0 12 24.5z" fill="#ffd60a"/><path d="M12 12h12.5A12.5 12.5 0 0 1 12 24.5z" fill="#0a84ff"/>
    <path d="M12 -1v26M-1 12h26" stroke="#141416" stroke-width="1.6"/><circle cx="12" cy="12" r="4.6" fill="#141416"/>`;
  D.mines = `<defs>${LG('mn1', ['#c7c7cc', '#8e8e93'])}</defs>${BG('url(#mn1)')}<circle cx="10" cy="13" r="6.4" fill="#1c1c1e"/>${[0, 45, 90, 135].map(a => `<rect x="9.2" y="4" width="1.6" height="18" rx=".8" fill="#1c1c1e" transform="rotate(${a} 10 13)"/>`).join('')}<circle cx="8" cy="11" r="1.6" fill="#fff" opacity=".8"/>
    <path d="M19 1v9" stroke="#1c1c1e" stroke-width="1.2"/><path d="M19.4 1.2l5 2.4-5 2.4z" fill="#ff3b30"/>`;
  D.dice = `<defs>${LG('di1', ['#ff5a4f', '#c8102e'])}</defs>${BG('url(#di1)')}
    <rect x="-1" y="5" width="14" height="14" rx="3" fill="#fff" transform="rotate(-14 6 12)"/><rect x="11" y="3" width="13" height="13" rx="3" fill="#f2f2f7" transform="rotate(12 17.5 9.5)"/>
    <g transform="rotate(-14 6 12)" fill="#c8102e"><circle cx="2.6" cy="8.6" r="1.2"/><circle cx="6" cy="12" r="1.2"/><circle cx="9.4" cy="15.4" r="1.2"/></g>
    <g transform="rotate(12 17.5 9.5)" fill="#1c1c1e"><circle cx="14.4" cy="6.4" r="1.1"/><circle cx="20.6" cy="6.4" r="1.1"/><circle cx="14.4" cy="12.6" r="1.1"/><circle cx="20.6" cy="12.6" r="1.1"/></g>`;
  const sheen = `<defs>${LG('qsheen', ['rgba(255,255,255,.28)', 'rgba(255,255,255,0)'])}</defs>`;
  for (const [id, body] of Object.entries(D)) { if (!APPS[id]) continue; const key = 'app_' + id; G[key] = `<g stroke="none">${sheen}${body}</g>`; APPS[id].icon = key; }
  // calendar shows today's date, live
  if (APPS.calendar) { Object.defineProperty(G, 'app_calendar', { configurable: true, get() { const d = new Date();
    return `<g stroke="none">${BG('#fff')}${T(12, 3.4, 5.2, d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), '#ff3b30', 700)}${T(12, 23.6, 19, d.getDate(), '#1c1c1e', 400, 'middle', 'letter-spacing="-1"')}</g>`; } }); APPS.calendar.icon = 'app_calendar'; }
})();

// QOS · Liquid Glass helpers · © 2026 Zaid
(() => {
  // refraction filter (used by Chromium via backdrop-filter:url(#qos-glass))
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true'); defs.style.position = 'absolute';
  defs.innerHTML = `<defs><filter id="qos-glass" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/>
    <feGaussianBlur in="n" stdDeviation="2.5" result="nb"/>
    <feDisplacementMap in="SourceGraphic" in2="nb" scale="38" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs>`;
  document.body.prepend(defs);
  const chromium = !!window.chrome && /Chrom(e|ium)\//.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent) || /; wv\)/.test(navigator.userAgent);
  if (chromium && !matchMedia('(prefers-reduced-transparency: reduce)').matches) document.documentElement.classList.add('lg-refract');

  // segmented controls: one glass thumb that slides to the selected segment
  const place = (seg, instant) => { const on = seg.querySelector(':scope > button.on'); let th = seg.querySelector(':scope > .lg-thumb');
    if (!on) { if (th) th.style.opacity = 0; return; }
    if (!th) { th = document.createElement('i'); th.className = 'lg-thumb'; seg.prepend(th); instant = true; }
    if (!on.offsetWidth) return;
    if (instant) th.style.transition = 'none';
    th.style.opacity = 1; th.style.width = on.offsetWidth + 'px'; th.style.transform = `translateX(${on.offsetLeft}px)`;
    if (instant) { void th.offsetWidth; th.style.transition = ''; }
    seg.classList.add('lg-on'); };
  const scan = root => { (root.querySelectorAll ? root : document).querySelectorAll('.seg').forEach(s => place(s, !s.classList.contains('lg-on'))); };
  let raf = 0; const queue = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; document.querySelectorAll('.seg').forEach(s => place(s, !s.classList.contains('lg-on'))); }); };
  new MutationObserver(queue)
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', queue); scan(document);
})();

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

// QOS on a real phone: hide the pretend status bar (the phone has a real one), respect safe areas
(() => { const d = document.documentElement, ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const real = !NAT && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (ios) d.classList.add('ios'); if (real) d.classList.add('realphone'); if (standalone) d.classList.add('standalone');
  // iOS: no Vibration API; keep taps silent rather than erroring
  if (ios && !navigator.vibrate) navigator.vibrate = () => false;
  // no double-tap zoom on the OS (touch-action in ios.css)
})();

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

// QOS 7.4 · new apps: Code (runs Java, Python, C, C++, JavaScript, HTML), Reminders, Books, Podcasts, Magnifier, Level, more web apps · © 2026 Zaid
(() => {
  const css = document.createElement('style'); css.id = 'apps10-css';
  css.textContent = `
.cd-top{display:flex;gap:8px;align-items:center;padding:0 16px 8px;flex-wrap:wrap}
.cd-chip{font-size:13px;font-weight:700;padding:5px 11px;border-radius:999px;background:var(--sunk);color:var(--ink2)}
.cd-wrap{margin:0 12px;border-radius:18px;background:#16161a;display:flex;overflow:hidden;height:46vh;min-height:220px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.cd-gut{flex:none;width:40px;padding:12px 6px 12px 0;text-align:right;color:#5b5b66;font:13px/22px var(--mono);overflow:hidden;user-select:none;background:#121215;white-space:pre}
.cd-ta{flex:1;min-width:0;border:0;outline:none;resize:none;background:none;color:#e7e7ea;font:14px/22px var(--mono)!important;padding:12px 12px 40px;white-space:pre;overflow:auto;tab-size:4;caret-color:#0a84ff;-webkit-user-select:text;user-select:text}
html.ios .cd-ta{font-size:16px!important}
.cd-keys{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none}.cd-keys::-webkit-scrollbar{display:none}
.cd-keys button{flex:none;min-width:38px;height:36px;padding:0 10px;border-radius:10px;background:var(--surface);box-shadow:var(--sh-1);font:600 15px var(--mono);color:var(--ink)}
.cd-out{margin:4px 12px 20px;border-radius:18px;background:#0c0c0e;color:#d4d4d8;font:13px/1.5 var(--mono);padding:12px 14px;white-space:pre-wrap;word-break:break-word;min-height:90px;max-height:40vh;overflow:auto;-webkit-user-select:text;user-select:text}
.cd-out .err{color:#ff6b6b}.cd-out .ok{color:#5ee08a}.cd-out .dim{color:#77777f}
.cd-stdin{margin:0 12px 6px;width:calc(100% - 24px);border-radius:12px;border:0;background:var(--surface);box-shadow:var(--sh-1);padding:10px 12px;font:14px var(--mono);color:var(--ink);resize:vertical;min-height:40px}
.cd-prev{margin:4px 12px 20px;border-radius:18px;overflow:hidden;height:46vh;background:#fff;box-shadow:var(--sh-1)}
.rm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 16px 6px}
.rm-card{background:var(--surface);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--sh-1);text-align:left}
.rm-card .top{display:flex;justify-content:space-between;align-items:center}.rm-card .dot{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff}.rm-card .dot svg{width:18px;height:18px}
.rm-card b{font-size:28px;font-weight:700}.rm-card span{font-weight:600;color:var(--ink2)}
.rm-chk{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--ink3);display:grid;place-items:center}
.rm-chk.on{background:var(--c,#0a84ff);border-color:var(--c,#0a84ff)}.rm-chk.on:after{content:"";width:8px;height:8px;border-radius:50%;background:#fff}
.rm-row.done .tx b{color:var(--ink3);text-decoration:line-through}
.rm-due{color:var(--bad)!important}
.bk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;padding:0 16px}
.bk{display:flex;flex-direction:column;gap:6px;text-align:left;min-width:0}.bk .cv{aspect-ratio:2/3;border-radius:8px;background:var(--sunk) center/cover;box-shadow:0 6px 16px rgba(0,0,0,.18);display:grid;place-items:center;padding:6px;font-size:12px;font-weight:700;color:var(--ink2);text-align:center;overflow:hidden}
.bk b{font-size:13px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bk small{color:var(--ink2);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-read{padding:4px 22px 60px;font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;line-height:1.6;color:var(--ink)}
.bk-read p{margin:0 0 1em;text-indent:1.4em}.bk-read h3{text-align:center;margin:1.6em 0 .8em;font-family:var(--font)}
.pd-art{width:100%;aspect-ratio:1;border-radius:22px;background:var(--sunk) center/cover;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.pd-ctl{display:flex;justify-content:center;align-items:center;gap:34px;margin:8px 0}.pd-ctl button svg{width:30px;height:30px}.pd-ctl .big{width:70px;height:70px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center}.pd-ctl .big svg{width:32px;height:32px}
.pd-mini{position:sticky;bottom:96px;margin:10px 12px 0;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:18px;background:var(--glass);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);box-shadow:var(--sh-2);z-index:5}
.pd-mini img{width:44px;height:44px;border-radius:10px;object-fit:cover}.pd-mini .tx{flex:1;min-width:0}.pd-mini b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
.mg-v{position:absolute;inset:0;background:#000;overflow:hidden}.mg-v video{width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}
.mg-bar{position:absolute;left:16px;right:16px;bottom:110px;display:flex;gap:12px;align-items:center;padding:12px 16px;border-radius:24px;background:rgba(30,30,32,.55);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);color:#fff}
.mg-bar input{flex:1;accent-color:#fff}.mg-bar button{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;color:#fff}.mg-bar button.on{background:#fff;color:#000}
.lv{position:absolute;inset:0;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px}
.lv .ring{width:260px;height:260px;border-radius:50%;border:2px solid rgba(255,255,255,.35);position:relative}
.lv .ring:before{content:"";position:absolute;inset:110px;border-radius:50%;border:2px solid rgba(255,255,255,.6)}
.lv .bub{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#fff;transition:transform .08s linear;mix-blend-mode:difference}
.lv b{font-size:64px;font-weight:300;font-variant-numeric:tabular-nums}.lv.flat{background:#30d158}`;
  document.head.append(css);

  // ---------- icons (iOS-style, full bleed) ----------
  const BG = (id, a, b2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs><rect x="-10" y="-10" width="44" height="44" fill="url(#${id})"/>`;
  G.app_code = BG('g10code', '#2b2d42', '#0d0e17') + '<path d="M8 7l-5 5 5 5" stroke="#5eead4" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 7l5 5-5 5" stroke="#a78bfa" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 4.5l-3.2 15" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
  G.app_reminders = BG('g10rem', '#ffffff', '#ececf0') + '<circle cx="4.5" cy="5" r="2.6" fill="#0a84ff" stroke="none"/><circle cx="4.5" cy="12" r="2.6" fill="#ff3b30" stroke="none"/><circle cx="4.5" cy="19" r="2.6" fill="#ff9f0a" stroke="none"/><path d="M9.5 5h12M9.5 12h12M9.5 19h12" stroke="#c7c7cc" stroke-width="2" stroke-linecap="round"/>';
  G.app_books = BG('g10bk', '#ff9f0a', '#f2700f') + '<path d="M3 5.5c3-1.5 6-1.5 9 .5v14c-3-2-6-2-9-.5z" fill="#fff" stroke="none"/><path d="M21 5.5c-3-1.5-6-1.5-9 .5v14c3-2 6-2 9-.5z" fill="#fff5e6" stroke="none"/><path d="M12 6v14" stroke="#f2700f" stroke-width="1.2"/>';
  G.app_podcasts = BG('g10pd', '#c77dff', '#7b2cbf') + '<circle cx="12" cy="10" r="3.2" fill="#fff" stroke="none"/><path d="M10.4 14.6h3.2l-.6 7h-2z" fill="#fff" stroke="none"/><path d="M6.6 15.6a7.5 7.5 0 1 1 10.8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M3.6 18a11 11 0 1 1 16.8 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>';
  G.app_magnifier = BG('g10mg', '#3a3a3c', '#1c1c1e') + '<circle cx="10.5" cy="10.5" r="6.5" stroke="#fff" stroke-width="2.6" fill="rgba(255,255,255,.12)"/><path d="M15.5 15.5l5.5 5.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 10.5h5M10.5 8v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
  G.app_level = BG('g10lv', '#1c1c1e', '#000') + '<rect x="1.5" y="9" width="21" height="6" rx="3" fill="#30d158" stroke="none"/><circle cx="12" cy="12" r="2.2" fill="#fff" stroke="none"/><path d="M8.5 9v6M15.5 9v6" stroke="#000" stroke-width="1.2" opacity=".5"/>';
  G.list = G.list || '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/>';
  G.calendar = G.calendar || '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';
  G.text = G.text || '<path d="M4 7V5h12v2M10 5v14M7 19h6"/><path d="M15 13v-1.5h6V13M18 11.5V19M16.5 19h3"/>';
  G.podcast = G.podcast || '<circle cx="12" cy="10" r="2.5"/><path d="M11 14h2l-.5 6h-1z" fill="currentColor"/><path d="M7.5 15a6 6 0 1 1 9 0"/>';
  G.play10 = '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>';
  G.pause10 = '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>';
  G.back15 = '<path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none"/><path d="M4 4v4h4"/><text x="12" y="15.5" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter,system-ui">15</text>';
  G.fwd30 = '<path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none"/><path d="M20 4v4h-4"/><text x="12" y="15.5" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter,system-ui">30</text>';

  // =====================================================================
  // CODE — real compilers via Wandbox (Java, Python, C, C++), JavaScript + HTML run here
  // =====================================================================
  const LANGS = {
    java: { n: 'Java', ext: 'java', tpl: `import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from QOS!");\n        int sum = 0;\n        for (int i = 1; i <= 10; i++) sum += i;\n        System.out.println("1 + 2 + ... + 10 = " + sum);\n    }\n}\n` },
    python: { n: 'Python', ext: 'py', tpl: `name = "QOS"\nprint(f"Hello from {name}!")\n\nsquares = [n * n for n in range(1, 8)]\nprint("Squares:", squares)\n` },
    c: { n: 'C', ext: 'c', tpl: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello from QOS!\\n");\n    for (int i = 1; i <= 5; i++) printf("%d x 7 = %d\\n", i, i * 7);\n    return 0;\n}\n` },
    cpp: { n: 'C++', ext: 'cpp', tpl: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<string> apps = {"Code", "Books", "Podcasts"};\n    for (auto &a : apps) cout << "QOS app: " << a << "\\n";\n    return 0;\n}\n` },
    js: { n: 'JavaScript', ext: 'js', tpl: `// Runs right here in QOS\nconst greet = name => \`Hello, \${name}!\`;\nconsole.log(greet('QOS'));\nconsole.log([3, 1, 2].sort(), Math.max(4, 9, 2));\n` },
    html: { n: 'HTML', ext: 'html', tpl: `<!DOCTYPE html>\n<html>\n<body style="font-family:system-ui;padding:20px">\n  <h1>Hello from QOS</h1>\n  <button onclick="this.textContent='Clicked!'">Tap me</button>\n</body>\n</html>\n` }
  };
  const WB_DEF = { java: 'openjdk-jdk-21+35', python: 'cpython-3.12.7', c: 'gcc-13.2.0-c', cpp: 'gcc-13.2.0' };
  let wbList = null;
  async function compilers() { if (wbList) return wbList; const c = Store.get('wb_list', null); if (c && Date.now() - c.at < 864e5) return (wbList = c.m);
    const m = { ...WB_DEF }; try { const r = await fetch('https://wandbox.org/api/list.json'); const l = (await r.json()).map(x => x.name).filter(n => !/head/.test(n));
      const ver = n => (n.match(/\d+(\.\d+)*/) || ['0'])[0].split('.').map(Number); const best = arr => arr.sort((a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < 4; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0); } return 0; })[0];
      const j = best(l.filter(n => /^openjdk-jdk-/.test(n))), p = best(l.filter(n => /^cpython-3\./.test(n))), c2 = best(l.filter(n => /^gcc-\d.*-c$/.test(n))), cp = best(l.filter(n => /^gcc-\d[\d.]*$/.test(n)));
      if (j) m.java = j; if (p) m.python = p; if (c2) m.c = c2; if (cp) m.cpp = cp; Store.set('wb_list', { at: Date.now(), m }); } catch (e) {} return (wbList = m); }
  async function runRemote(lang, code, stdin) { if (lang === 'java') code = code.replace(/public\s+((?:final\s+)?class\s)/g, '$1');
    const m = await compilers(); const t0 = performance.now();
    try { const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 30000);
      const r = await fetch('https://wandbox.org/api/compile.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ compiler: m[lang], code, stdin: stdin || '', 'compiler-option-raw': lang === 'cpp' ? '-std=c++17' : '' }) });
      clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json();
      return { out: d.program_output || '', err: [d.compiler_error, d.program_error].filter(Boolean).join('\n'), status: d.status, signal: d.signal, ms: performance.now() - t0, via: m[lang] }; }
    catch (e) { // backup runner
      const pl = { java: 'java', python: 'python', c: 'c', cpp: 'c++' }[lang];
      const r = await fetch('https://emkc.org/api/v2/piston/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: pl, version: '*', files: [{ name: lang === 'java' ? 'Main.java' : 'main', content: code }], stdin: stdin || '' }) });
      if (!r.ok) throw new Error(e.name === 'AbortError' ? 'The compiler took too long' : 'Couldn’t reach the compiler (' + (e.message || 'network') + ')');
      const d = await r.json(); return { out: (d.run && d.run.stdout) || '', err: [(d.compile && d.compile.stderr), (d.run && d.run.stderr)].filter(Boolean).join('\n'), status: d.run ? String(d.run.code) : '1', ms: performance.now() - t0, via: 'piston ' + pl }; } }
  function runJS(code, stdin) { return new Promise(res => { const t0 = performance.now(), id = 'r' + Math.random().toString(36).slice(2), lines = []; let errs = [];
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.display = 'none';
    const fin = () => { removeEventListener('message', on); f.remove(); clearTimeout(to); res({ out: lines.join('\n'), err: errs.join('\n'), status: errs.length ? '1' : '0', ms: performance.now() - t0, via: 'QOS JavaScript' }); };
    const on = e => { if (!e.data || e.data.id !== id) return; if (e.data.k === 'log') lines.push(e.data.v); else if (e.data.k === 'err') errs.push(e.data.v); else if (e.data.k === 'end') fin(); };
    addEventListener('message', on); const to = setTimeout(() => { errs.push('Stopped: the program ran for more than 5 seconds'); fin(); }, 5000);
    const src = `<script>const id=${JSON.stringify(id)};const P=(k,v)=>parent.postMessage({id,k,v},'*');const F=a=>a.map(x=>typeof x==='string'?x:(()=>{try{return JSON.stringify(x)}catch(e){return String(x)}})()).join(' ');console.log=console.info=(...a)=>P('log',F(a));console.warn=console.error=(...a)=>P('err',F(a));const __in=${JSON.stringify(stdin || '')}.split('\\n');let __i=0;window.prompt=()=>__in[__i++]||'';window.onerror=(m,s,l)=>{P('err',m+(l?' (line '+(l-0)+')':''));P('end')};<\/script><script>try{${code.replace(/<\/script/gi, '<\\/script')}\n}catch(e){P('err',e.name+': '+e.message)}P('end')<\/script>`;
    f.srcdoc = src; document.body.append(f); }); }
  const files = () => Store.get('code_files', null) || (() => { const s = ['java', 'python', 'c', 'js'].map((l, i) => ({ id: Date.now() + i, name: (l === 'java' ? 'Main' : 'hello') + '.' + LANGS[l].ext, lang: l, code: LANGS[l].tpl, at: Date.now() - i })); Store.set('code_files', s); return s; })();
  const saveFile = f => { const a = files(), k = a.findIndex(x => x.id === f.id); if (k >= 0) a[k] = f; else a.unshift(f); Store.set('code_files', a); };
  async function newFile(ctx) { const keys = Object.keys(LANGS); const r = await sheet('New file', keys.map(k => ({ t: LANGS[k].n }))); if (r == null || r < 0) return; const l = keys[r];
    const n = await dialog('File name', '', { input: (l === 'java' ? 'Main' : 'untitled') + '.' + LANGS[l].ext, ok: 'Create', cancel: 'Cancel' }); if (!n) return;
    const f = { id: Date.now(), name: n.trim(), lang: l, code: LANGS[l].tpl, at: Date.now() }; saveFile(f); ctx.push(codeEditor(ctx, f.id)); }
  function codeList(ctx) { return { title: 'Code', actions: [{ icon: 'plus', fn: () => newFile(ctx) }], render(b, v) {
    const draw = () => { const a = files().sort((x, y) => y.at - x.at);
      b.innerHTML = `<div class="netoff" style="margin-bottom:10px"><b>Write and run real code</b><p>Java, Python, C and C++ compile on free Wandbox servers. JavaScript and HTML run right here.</p></div>
        <div class="lab">Files</div><div class="group">${a.map(f => `<button class="row" data-f="${f.id}"><span class="cd-chip" style="min-width:58px;text-align:center">${LANGS[f.lang].n}</span><span class="tx"><b>${esc(f.name)}</b><small>${new Date(f.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${f.code.split('\n').length} lines</small></span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>
        <div style="padding:14px 16px"><button class="btn pri blk" data-new>${svg('plus')} New file</button></div>`;
      $('[data-new]', b).onclick = () => newFile(ctx);
      $$('[data-f]', b).forEach(x => press(x, () => ctx.push(codeEditor(ctx, +x.dataset.f)), async () => { const f = files().find(y => y.id === +x.dataset.f); const r = await sheet(f.name, [{ t: 'Rename', icon: 'edit' }, { t: 'Duplicate', icon: 'plus' }, { t: 'Delete', icon: 'trash', danger: true }]);
        if (r === 0) { const n = await dialog('Rename', '', { input: f.name, ok: 'Save', cancel: 'Cancel' }); if (n) { f.name = n.trim(); saveFile(f); } }
        if (r === 1) saveFile({ ...f, id: Date.now(), name: f.name.replace(/(\.\w+)?$/, ' copy$1'), at: Date.now() });
        if (r === 2 && await ask('Delete ' + f.name + '?', '', { ok: 'Delete', danger: true })) Store.set('code_files', files().filter(y => y.id !== f.id)); draw(); })); };
    draw(); v.onShow = draw; } }; }
  function codeEditor(ctx, id) { const f = files().find(x => x.id === id); let running = false;
    const v = { title: f.name, large: false, actions: [{ icon: 'play10', label: 'Run', fn: () => run() }, { icon: 'more', fn: async () => { const r = await sheet(f.name, [{ t: 'Reset to example', icon: 'refresh' }, { t: 'Copy code', icon: 'link' }, { t: 'Share', icon: 'share' }, { t: 'Rename', icon: 'edit' }]);
        if (r === 0 && await ask('Replace with the example?', 'Your code in this file will be replaced.', { ok: 'Replace', danger: true })) { $('.cd-ta', v.b).value = LANGS[f.lang].tpl; sync(); }
        if (r === 1) { copy($('.cd-ta', v.b).value); toast('Copied'); } if (r === 2) navigator.share ? navigator.share({ title: f.name, text: $('.cd-ta', v.b).value }).catch(() => {}) : copy($('.cd-ta', v.b).value);
        if (r === 3) { const n = await dialog('Rename', '', { input: f.name, ok: 'Save', cancel: 'Cancel' }); if (n) { f.name = n.trim(); saveFile(f); v.setTitle && v.setTitle(f.name); } } } }],
      render(b, vv) { v.b = b; const L = LANGS[f.lang], remote = !/^(js|html)$/.test(f.lang);
        b.innerHTML = `<div class="cd-top"><span class="cd-chip">${L.n}</span><span class="cd-chip" data-via style="background:none;padding-left:0">${remote ? 'Compiles on Wandbox' : 'Runs on this phone'}</span><span style="flex:1"></span><button class="btn sm pri" data-run>${svg('play10')} Run</button></div>
          <div class="cd-wrap"><div class="cd-gut"></div><textarea class="cd-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code editor"></textarea></div>
          <div class="cd-keys">${['⇥', '{', '}', '(', ')', '[', ']', ';', '"', "'", '=', '<', '>', '+', '-', '*', '/', '%', '&', '|', '!', ':', '.', ','].map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
          ${f.lang === 'html' ? '<div class="cd-prev"></div>' : `${remote || f.lang === 'js' ? `<textarea class="cd-stdin" placeholder="Input (stdin) — optional" rows="1"></textarea>` : ''}<div class="cd-out"><span class="dim">Tap Run to see the output.</span></div>`}`;
        const ta = $('.cd-ta', b), gut = $('.cd-gut', b); ta.value = f.code;
        const lines = () => { const n = ta.value.split('\n').length; gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
        let tm; const sync0 = () => { lines(); clearTimeout(tm); tm = setTimeout(() => { f.code = ta.value; f.at = Date.now(); saveFile(f); }, 300); }; v.sync = sync0;
        ta.addEventListener('input', sync0); ta.addEventListener('scroll', () => { gut.scrollTop = ta.scrollTop; }); lines();
        const ins = (txt, back = 0) => { const s = ta.selectionStart, e = ta.selectionEnd; ta.setRangeText(txt, s, e, 'end'); if (back) ta.selectionStart = ta.selectionEnd = ta.selectionEnd - back; sync0(); };
        const PAIR = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
        ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ins('    '); return; }
          if (e.key === 'Enter') { e.preventDefault(); const s = ta.selectionStart, before = ta.value.slice(0, s), line = before.split('\n').pop(), ind = (line.match(/^\s*/) || [''])[0], last = before.trimEnd().slice(-1), next = ta.value[s];
            const extra = /[{([:]/.test(last) ? '    ' : ''; if (extra && '})]'.includes(next || '')) { ins('\n' + ind + extra + '\n' + ind, ind.length + 1); } else ins('\n' + ind + extra); return; }
          if (PAIR[e.key] && ta.selectionStart === ta.selectionEnd && !(e.key === "'" && f.lang === 'java')) { e.preventDefault(); ins(e.key + PAIR[e.key], 1); return; }
          if ('})]'.includes(e.key) && ta.value[ta.selectionStart] === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = ta.selectionStart + 1; } });
        $$('[data-k]', b).forEach(k => k.addEventListener('pointerdown', e => { e.preventDefault(); HW.tap(); const c = k.dataset.k; ta.focus(); if (c === '⇥') ins('    '); else if (PAIR[c]) ins(c + PAIR[c], 1); else ins(c); }));
        $('[data-run]', b).onclick = () => run(); vv.onLeave = () => { f.code = ta.value; saveFile(f); }; if (f.lang === 'html') run(); } };
    const sync = () => v.sync && v.sync();
    async function run() { const b = v.b; if (!b || running) return; const ta = $('.cd-ta', b); f.code = ta.value; saveFile(f); HW.tap();
      if (f.lang === 'html') { const p = $('.cd-prev', b); p.innerHTML = ''; const fr = document.createElement('iframe'); fr.setAttribute('sandbox', 'allow-scripts allow-modals'); fr.style.cssText = 'width:100%;height:100%;border:0;background:#fff'; fr.srcdoc = f.code; p.append(fr); return; }
      const out = $('.cd-out', b), stdin = ($('.cd-stdin', b) || {}).value || ''; running = true; const btn = $('[data-run]', b); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Running';
      out.innerHTML = `<span class="dim">${f.lang === 'js' ? 'Running…' : 'Compiling and running on Wandbox…'}</span>`; v.progress && v.progress(30);
      try { const r = f.lang === 'js' ? await runJS(f.code, stdin) : await runRemote(f.lang, f.code, stdin); const ok = String(r.status) === '0' && !r.signal;
        out.innerHTML = `${r.out ? esc(r.out) : ''}${r.err ? `<span class="err">${esc(r.err)}</span>` : ''}${!r.out && !r.err ? '<span class="dim">(no output)</span>' : ''}\n<span class="${ok ? 'ok' : 'err'}">${ok ? '✓ Finished' : '✕ Exited with ' + (r.signal || 'code ' + r.status)}</span> <span class="dim">· ${(r.ms / 1000).toFixed(2)} s · ${esc(r.via)}</span>`; }
      catch (e) { out.innerHTML = `<span class="err">${esc(e.message || 'Couldn’t run the code')}</span>\n<span class="dim">Check your internet connection and try again.</span>`; }
      running = false; btn.disabled = false; btn.innerHTML = svg('play10') + ' Run'; v.progress && v.progress(null); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    return v; }
  app({ id: 'code', name: 'Code', icon: 'app_code', color: ['#2b2d42', '#0d0e17'], group: 'Tools', net: false, desc: 'Write and run Java, Python, C, C++, JavaScript', size: '64 KB', more: 'A pocket code editor. Java, Python, C and C++ compile on the free Wandbox service; JavaScript and HTML run on your phone. Files save automatically.',
    open(ctx) { ctx.push(codeList(ctx)); } });

  // =====================================================================
  // REMINDERS
  // =====================================================================
  const RL = () => Store.get('rem_lists', null) || (() => { const l = [{ id: 1, n: 'Reminders', c: '#0a84ff' }, { id: 2, n: 'School', c: '#ff9f0a' }]; Store.set('rem_lists', l); return l; })();
  const RS = () => Store.get('rems', []); const RSset = a => Store.set('rems', a);
  const dayEnd = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return +d; };
  const fmtDue = t => { const d = new Date(t), today = new Date(); const same = d.toDateString() === today.toDateString(); const tm = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); return (same ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + ', ' + tm; };
  setInterval(() => { const a = RS(); let ch = false; a.forEach(r => { if (!r.done && r.due && !r.nt && r.due <= Date.now()) { r.nt = true; ch = true; notify({ app: 'reminders', title: r.t, body: 'Reminder · ' + fmtDue(r.due) }); HW.chime && HW.chime(); } }); if (ch) RSset(a); }, 15000);
  const SMART = [['today', 'Today', '#0a84ff', 'calendar', r => !r.done && r.due && r.due <= dayEnd()], ['sched', 'Scheduled', '#ff3b30', 'clock', r => !r.done && r.due], ['all', 'All', '#3a3a3c', 'list', r => !r.done], ['done', 'Completed', '#8e8e93', 'check', r => r.done]];
  function remRow(r, lists) { const l = lists.find(x => x.id === r.list) || lists[0]; const late = r.due && !r.done && r.due < Date.now();
    return `<div class="row rm-row ${r.done ? 'done' : ''}" style="--c:${l.c}"><button class="rm-chk ${r.done ? 'on' : ''}" data-chk="${r.id}" aria-label="Complete"></button><button class="tx" data-ed="${r.id}" style="text-align:left"><b>${esc(r.t)}</b>${r.note ? `<small>${esc(r.note)}</small>` : ''}${r.due ? `<small class="${late ? 'rm-due' : ''}">${fmtDue(r.due)}</small>` : ''}</button></div>`; }
  function remEdit(ctx, id) { return { title: 'Details', large: false, render(b, v) { const a = RS(), r = a.find(x => x.id === id); if (!r) { b.innerHTML = empty('check', 'Reminder deleted', ''); return; } const lists = RL();
    const local = t => { const d = new Date(t - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
    b.innerHTML = `<div style="padding:0 16px"><div class="fgroup"><label><span>Title</span><input data-t value="${esc(r.t)}" maxlength="120"></label><label><span>Notes</span><input data-n value="${esc(r.note || '')}" placeholder="Optional"></label></div>
      <div class="fgroup" style="margin-top:14px"><label><span>Remind me</span><input data-d type="datetime-local" value="${r.due ? local(r.due) : ''}"></label><label><span>List</span><select data-l>${lists.map(l => `<option value="${l.id}" ${l.id === r.list ? 'selected' : ''}>${esc(l.n)}</option>`).join('')}</select></label></div>
      <div style="display:flex;gap:8px;padding:14px 0;flex-wrap:wrap">${[['In 1 hour', 36e5], ['Tonight', 'ton'], ['Tomorrow 9 AM', 'tom'], ['No date', 0]].map(([n, x]) => `<button class="chip" data-q="${x}">${n}</button>`).join('')}</div>
      <button class="btn blk" data-del style="color:var(--bad)">Delete reminder</button></div>`;
    const sv = () => { const a2 = RS(), k = a2.findIndex(x => x.id === id); if (k < 0) return; a2[k].t = $('[data-t]', b).value.trim() || 'Reminder'; a2[k].note = $('[data-n]', b).value.trim(); const dv = $('[data-d]', b).value; const nd = dv ? +new Date(dv) : 0; if (nd !== a2[k].due) { a2[k].due = nd; a2[k].nt = false; } a2[k].list = +$('[data-l]', b).value; RSset(a2); };
    b.onchange = sv; b.oninput = e => { if (e.target.matches('[data-t],[data-n]')) sv(); };
    $$('[data-q]', b).forEach(c => c.onclick = () => { const q = c.dataset.q, d = new Date(); let t = 0; if (q === 'ton') { d.setHours(20, 0, 0, 0); t = +d; } else if (q === 'tom') { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); t = +d; } else if (+q) t = Date.now() + +q; $('[data-d]', b).value = t ? local(t) : ''; sv(); HW.tap(); });
    $('[data-del]', b).onclick = () => { RSset(RS().filter(x => x.id !== id)); ctx.pop(); }; v.onLeave = sv; } }; }
  function remListView(ctx, key) { const lists = RL(); const sm = SMART.find(s => s[0] === key), lst = lists.find(l => l.id === key);
    return { title: sm ? sm[1] : lst ? lst.n : 'Reminders', render(b, v) {
      const draw = () => { const lists = RL(), all = RS(); const items = all.filter(sm ? sm[4] : r => r.list === key && (!r.done || Store.get('rem_showdone', false))).sort((x, y) => (x.done - y.done) || ((x.due || 9e15) - (y.due || 9e15)) || (y.at - x.at));
        b.innerHTML = `${items.length ? `<div class="group">${items.map(r => remRow(r, lists)).join('')}</div>` : `<div style="padding-top:30px">${empty('check', sm && key === 'done' ? 'Nothing completed yet' : 'All done', sm ? '' : 'Add a reminder below.')}</div>`}
          ${sm && key === 'done' ? '' : `<div style="padding:14px 16px"><div class="fgroup"><label><span style="width:auto;color:${lst ? lst.c : 'var(--accent)'}">${svg('plus')}</span><input data-new placeholder="New Reminder" enterkeyhint="done" maxlength="120"></label></div></div>`}
          ${!sm ? `<div style="padding:0 16px"><button class="chip" data-sd>${Store.get('rem_showdone', false) ? 'Hide completed' : 'Show completed'}</button></div>` : ''}`;
        const nw = $('[data-new]', b); if (nw) nw.onkeydown = e => { if (e.key === 'Enter' && nw.value.trim()) { const a = RS(); a.push({ id: Date.now(), t: nw.value.trim(), list: lst ? lst.id : (RL()[0] || {}).id, due: key === 'today' ? dayEnd() - 3 * 36e5 : 0, done: false, at: Date.now() }); RSset(a); HW.tap(); draw(); setTimeout(() => { const x = $('[data-new]', b); x && x.focus(); }, 30); } };
        const sd = $('[data-sd]', b); if (sd) sd.onclick = () => { Store.set('rem_showdone', !Store.get('rem_showdone', false)); draw(); };
        $$('[data-chk]', b).forEach(c => c.onclick = () => { const a = RS(), r = a.find(x => x.id === +c.dataset.chk); r.done = !r.done; r.doneAt = Date.now(); RSset(a); HW.tap(); c.classList.toggle('on', r.done); setTimeout(draw, r.done ? 600 : 0); });
        $$('[data-ed]', b).forEach(c => c.onclick = () => ctx.push(remEdit(ctx, +c.dataset.ed))); };
      draw(); v.onShow = draw; } }; }
  function remHome(ctx) { return { title: 'Reminders', actions: [{ icon: 'plus', fn: async () => { const n = await dialog('New list', '', { input: '', ok: 'Add', cancel: 'Cancel', placeholder: 'List name' }); if (n && n.trim()) { const l = RL(); const cols = ['#0a84ff', '#ff9f0a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ffd60a']; l.push({ id: Date.now(), n: n.trim(), c: cols[l.length % cols.length] }); Store.set('rem_lists', l); v.onShow && v.onShow(); } } }], render(b, vv) {
    const draw = () => { const all = RS(), lists = RL();
      b.innerHTML = `<div class="rm-grid">${SMART.map(([k, n, c, ic, f]) => `<button class="rm-card" data-sm="${k}"><span class="top"><span class="dot" style="background:${c}">${svg(ic)}</span><b>${all.filter(f).length}</b></span><span>${n}</span></button>`).join('')}</div>
        <div class="lab">My Lists</div><div class="group">${lists.map(l => `<button class="row" data-l="${l.id}"><span class="dot" style="width:30px;height:30px;border-radius:50%;background:${l.c};display:grid;place-items:center;color:#fff;flex:none">${svg('list', 'style="width:16px;height:16px"')}</span><span class="tx"><b>${esc(l.n)}</b></span><span class="end num" style="color:var(--ink2)">${all.filter(r => r.list === l.id && !r.done).length}</span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>
        <div class="note">Reminders alert you while QOS is open.</div>`;
      $$('[data-sm]', b).forEach(x => x.onclick = () => { HW.tap(); ctx.push(remListView(ctx, x.dataset.sm)); });
      $$('[data-l]', b).forEach(x => press(x, () => ctx.push(remListView(ctx, +x.dataset.l)), async () => { const l = RL(), k = l.findIndex(y => y.id === +x.dataset.l); const r = await sheet(l[k].n, [{ t: 'Rename', icon: 'edit' }, { t: 'Delete list', icon: 'trash', danger: true }]);
        if (r === 0) { const n = await dialog('Rename list', '', { input: l[k].n, ok: 'Save', cancel: 'Cancel' }); if (n) { l[k].n = n.trim(); Store.set('rem_lists', l); } }
        if (r === 1 && l.length > 1 && await ask('Delete “' + l[k].n + '”?', 'Its reminders will be deleted too.', { ok: 'Delete', danger: true })) { const id = l[k].id; Store.set('rem_lists', l.filter(y => y.id !== id)); RSset(RS().filter(y => y.list !== id)); } draw(); })); };
    const v = vv; draw(); vv.onShow = draw; } }; }
  app({ id: 'reminders', name: 'Reminders', icon: 'app_reminders', color: ['#ffffff', '#ececf0'], group: 'Tools', desc: 'Lists, due times and alerts', size: '22 KB', open(ctx) { ctx.push(remHome(ctx)); } });

  // =====================================================================
  // BOOKS — 70,000 free classics (Project Gutenberg via Gutendex)
  // =====================================================================
  const GD = 'https://gutendex.com/books/';
  async function gdx(q) { const u = GD + '?' + q; try { const c = new AbortController(); setTimeout(() => c.abort(), 15000); const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } catch (e) { return NET.json(u, { ttl: 36e5 }); } }
  const cover = b => (b.formats && (b.formats['image/jpeg'])) || '';
  const PAL = [['#1e3a8a', '#3b82f6'], ['#7c2d12', '#ea580c'], ['#14532d', '#22c55e'], ['#581c87', '#a855f7'], ['#831843', '#ec4899'], ['#134e4a', '#14b8a6'], ['#3f3f46', '#a1a1aa'], ['#78350f', '#f59e0b']];
  const cvHTML = b => { const c = PAL[b.id % PAL.length], au = ((b.authors || [])[0] || {}).name || ''; return `<span class="cv" style="background:linear-gradient(160deg,${c[1]},${c[0]});color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:10px 8px;position:relative;text-align:left"><b style="font-family:Georgia,serif;font-size:13px;line-height:1.2;-webkit-line-clamp:5;color:#fff">${esc(b.title.slice(0, 80))}</b><small style="color:rgba(255,255,255,.85);font-size:10px">${esc(au.split(',').reverse().join(' ').trim())}</small>${cover(b) ? `<img src="${esc(cover(b))}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit" onerror="this.remove()">` : ''}</span>`; };
  const bookCard = b => `<button class="bk" data-bk="${b.id}">${cvHTML(b)}<b>${esc(b.title)}</b><small>${esc((b.authors[0] || {}).name || 'Unknown')}</small></button>`;
  const CLASSICS = [[1342, 'Pride and Prejudice', 'Jane Austen'], [1661, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle'], [84, 'Frankenstein', 'Mary Shelley'], [11, 'Alice’s Adventures in Wonderland', 'Lewis Carroll'], [2701, 'Moby Dick', 'Herman Melville'], [345, 'Dracula', 'Bram Stoker'], [174, 'The Picture of Dorian Gray', 'Oscar Wilde'], [64317, 'The Great Gatsby', 'F. Scott Fitzgerald'], [1260, 'Jane Eyre', 'Charlotte Brontë'], [768, 'Wuthering Heights', 'Emily Brontë'], [120, 'Treasure Island', 'Robert Louis Stevenson'], [43, 'Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson'], [35, 'The Time Machine', 'H. G. Wells'], [36, 'The War of the Worlds', 'H. G. Wells'], [1184, 'The Count of Monte Cristo', 'Alexandre Dumas'], [2554, 'Crime and Punishment', 'Fyodor Dostoyevsky'], [74, 'The Adventures of Tom Sawyer', 'Mark Twain'], [76, 'Adventures of Huckleberry Finn', 'Mark Twain'], [16, 'Peter Pan', 'J. M. Barrie'], [55, 'The Wonderful Wizard of Oz', 'L. Frank Baum'], [1400, 'Great Expectations', 'Charles Dickens'], [98, 'A Tale of Two Cities', 'Charles Dickens'], [2600, 'War and Peace', 'Leo Tolstoy'], [1497, 'The Republic', 'Plato']]
    .map(([id, title, a]) => ({ id, title, authors: [{ name: a }], languages: ['en'], subjects: [], download_count: 0, formats: { 'image/jpeg': `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`, 'text/plain; charset=utf-8': `https://www.gutenberg.org/ebooks/${id}.txt.utf-8` } }));
  const BKC = {}; const remember = list => list.forEach(b => BKC[b.id] = b);
  const h2t = x => /<(html|pre|body)[\s>]/i.test(x.slice(0, 500)) ? new DOMParser().parseFromString(x, 'text/html').body.textContent : x;
  async function bookText(b) { const c = Store.get('bk_txt_' + b.id, null); if (c) return c;
    const f = b.formats || {}; const tu = f['text/plain; charset=utf-8'] || f['text/plain; charset=us-ascii'] || f['text/plain'] || `https://www.gutenberg.org/ebooks/${b.id}.txt.utf-8`;
    let t = ''; const tries = [];
    if (NET.canNative && NET.canNative()) tries.push(NET.page(tu, { ms: 25000 }));
    tries.push(NET.f('https://r.jina.ai/' + tu, { ms: 30000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } }).then(r => r.text()).then(h2t).then(x => { if (/Temporarily Down|Access Denied|^\s*$/i.test(x.slice(0, 300))) throw new Error('Project Gutenberg is busy right now. Try again in a minute.'); return x; }));
    const ds = String(b.id).length > 1 ? String(b.id).slice(0, -1).split('').join('/') : '0', bad = x => { if (/Temporarily Down|Access Denied|404 Not Found|^\s*$/i.test(x.slice(0, 400)) || x.length < 2000) throw new Error('not found'); return x; };
    const mir = (m, f) => NET.f('https://r.jina.ai/' + m + ds + '/' + b.id + '/' + f, { ms: 30000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } }).then(r => r.text()).then(h2t).then(bad);
    tries.push(mir('https://mirrors.xmission.com/gutenberg/', b.id + '-0.txt').catch(() => mir('https://mirrors.xmission.com/gutenberg/', b.id + '.txt')));
    tries.push(sleep(800).then(() => mir('https://mirror.csclub.uwaterloo.ca/gutenberg/', b.id + '-0.txt')).catch(() => mir('https://mirror.csclub.uwaterloo.ca/gutenberg/', b.id + '.txt')));
    try { t = await NET.any(tries); } catch (e) { throw new Error('Couldn’t download this book right now. Try again in a minute.'); }
    const s = t.search(/\*\*\*\s*START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i); if (s >= 0) t = t.slice(t.indexOf('\n', s) + 1); const e = t.search(/\*\*\*\s*END OF (THE|THIS) PROJECT GUTENBERG/i); if (e > 0) t = t.slice(0, e);
    t = t.replace(/\r/g, '').trim(); try { if (t.length < 2.5e6) Store.set('bk_txt_' + b.id, t); } catch (x) {} return t; }
  function bookReader(ctx, b) { const PER = 140; const v = { title: b.title.length > 28 ? b.title.slice(0, 26) + '…' : b.title, large: false, actions: [{ icon: 'text', label: 'Text size', fn: async () => { const r = await sheet('Text size', ['Smaller', 'Larger', 'Reset']); let z = Store.get('bk_fs', 18); if (r === 0) z = Math.max(14, z - 2); if (r === 1) z = Math.min(28, z + 2); if (r === 2) z = 18; Store.set('bk_fs', z); const art = $('.bk-read', v.b); if (art) art.style.fontSize = z + 'px'; } }], render(bd, vv) { v.b = bd;
    bd.innerHTML = `<div style="padding:60px 0;display:grid;place-items:center;gap:12px"><span class="spin"></span><small style="color:var(--ink2)">Opening “${esc(b.title)}”…</small></div>`;
    bookText(b).then(t => { const paras = t.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(x => x && !/^\[Illustration/i.test(x)); const pos = Store.get('bk_pos', {}); let part = Math.min((pos[b.id] || {}).p || 0, Math.ceil(paras.length / PER) - 1);
      const mine = Store.get('bk_mine', []); if (!mine.find(x => x.id === b.id)) { mine.unshift({ id: b.id, title: b.title, authors: b.authors, formats: { 'image/jpeg': cover(b) } }); Store.set('bk_mine', mine.slice(0, 40)); }
      const parts = Math.ceil(paras.length / PER);
      const show = (p, y = 0) => { part = p; const chunk = paras.slice(p * PER, (p + 1) * PER);
        bd.innerHTML = `<div class="bk-read" dir="auto" style="font-size:${Store.get('bk_fs', 18)}px">${p === 0 ? `<h3>${esc(b.title)}</h3><p style="text-align:center;text-indent:0;color:var(--ink2)">${esc((b.authors[0] || {}).name || '')}</p>` : ''}${chunk.map(x => /^(CHAPTER|BOOK|PART|ACT|SCENE|[IVXLC]+\.)\b/.test(x) && x.length < 80 ? `<h3>${esc(x)}</h3>` : `<p>${esc(x)}</p>`).join('')}</div>
          <div style="display:flex;gap:10px;padding:0 16px 40px;align-items:center"><button class="btn" data-pv ${p === 0 ? 'disabled' : ''}>Previous</button><small style="flex:1;text-align:center;color:var(--ink2)" class="num">Part ${p + 1} of ${parts} · ${Math.round((p + 1) / parts * 100)}%</small><button class="btn pri" data-nx ${p >= parts - 1 ? 'disabled' : ''}>Next</button></div>`;
        $('[data-pv]', bd).onclick = () => { show(part - 1); vv.vb.scrollTop = 0; }; $('[data-nx]', bd).onclick = () => { show(part + 1); vv.vb.scrollTop = 0; };
        requestAnimationFrame(() => { vv.vb.scrollTop = y; }); };
      show(part, (pos[b.id] || {}).y || 0);
      const savePos = () => { const p2 = Store.get('bk_pos', {}); p2[b.id] = { p: part, y: vv.vb.scrollTop, at: Date.now() }; Store.set('bk_pos', p2); };
      let st; vv.vb.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(savePos, 400); }, { passive: true }); vv.onLeave = savePos; })
      .catch(e => { bd.innerHTML = ''; bd.append(errBox(e, () => ctx.replace(bookReader(ctx, b)))); }); } }; return v; }
  function bookDetail(ctx, b) { return { title: '', large: false, render(bd) { const subj = (b.subjects || []).slice(0, 4).map(s => s.split(' -- ')[0]);
    bd.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 24px;text-align:center"><span class="bk" style="width:150px">${cvHTML(b)}</span><b style="font-size:22px;line-height:1.2">${esc(b.title)}</b><span style="color:var(--ink2)">${esc((b.authors || []).map(a => a.name).join(', ') || 'Unknown author')}</span>
      <button class="btn pri blk" data-read style="max-width:320px">${(Store.get('bk_pos', {})[b.id]) ? 'Continue reading' : 'Read now'}</button></div>
      <div class="kv" style="margin-top:16px"><div><small>LANGUAGE</small><b>${esc((b.languages || []).join(', ').toUpperCase() || '—')}</b></div>${b.download_count ? `<div><small>DOWNLOADS</small><b class="num">${b.download_count.toLocaleString()}</b></div>` : '<div><small>SOURCE</small><b>Gutenberg</b></div>'}<div><small>PRICE</small><b>Free</b></div></div>
      ${subj.length ? `<div class="lab">Subjects</div><div style="display:flex;flex-wrap:wrap;gap:8px;padding:0 16px">${subj.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>` : ''}<div class="note">Public-domain book from Project Gutenberg.</div>`;
    $('[data-read]', bd).onclick = () => ctx.push(bookReader(ctx, b)); } }; }
  function booksHome(ctx) { return { title: 'Books', render(b, v) { let tab = 'top';
    const shelf = async () => { const box = $('.bx', b); const q = $('.sbar input', b).value.trim();
      if (!q && tab === 'mine') { const m = Store.get('bk_mine', []); remember(m); box.innerHTML = m.length ? `<div class="bk-grid">${m.map(bookCard).join('')}</div>` : empty('book', 'No books yet', 'Books you open show up here.'); return; }
      if (!q && tab === 'top') { remember(CLASSICS); box.innerHTML = `<div class="bk-grid">${CLASSICS.map(bookCard).join('')}</div>`; return; }
      box.innerHTML = `<div class="bk-grid">${Array.from({ length: 9 }, () => '<span class="bk"><span class="cv skel"></span><span class="skel" style="height:12px"></span></span>').join('')}</div>`;
      try { const d = await gdx(q ? 'search=' + encodeURIComponent(q) : tab === 'ar' ? 'languages=ar' : tab === 'kids' ? 'topic=children' : tab === 'myst' ? 'topic=detective' : 'sort=popular'); remember(d.results || []);
        if ($('.sbar input', b).value.trim() !== q) return; box.innerHTML = (d.results || []).length ? `<div class="bk-grid">${d.results.map(bookCard).join('')}</div>` : empty('search', 'No books found', ''); }
      catch (e) { box.innerHTML = ''; box.append(errBox(e, shelf)); } };
    b.innerHTML = `${field('Title or author')}<div class="seg">${[['top', 'Popular'], ['myst', 'Mystery'], ['kids', 'Children'], ['ar', 'عربي'], ['mine', 'Library']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="bx" style="padding-bottom:30px"></div>`;
    let tm; bindField(b, { onInput: () => { clearTimeout(tm); tm = setTimeout(shelf, 450); }, onSubmit: shelf });
    $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); shelf(); });
    b.addEventListener('click', e => { const c = e.target.closest('[data-bk]'); if (c && BKC[c.dataset.bk]) { HW.tap(); ctx.push(bookDetail(ctx, BKC[c.dataset.bk])); } }); shelf(); } }; }
  app({ id: 'books', name: 'Books', icon: 'app_books', color: ['#ff9f0a', '#f2700f'], group: 'Media', net: true, desc: '70,000 free classic books', size: '30 KB', more: 'Free public-domain books from Project Gutenberg, found with Gutendex. Your place is saved.', open(ctx) { ctx.push(booksHome(ctx)); } });

  // =====================================================================
  // PODCASTS — iTunes directory, plays in the background, shows in the island
  // =====================================================================
  const PA = new Audio(); PA.preload = 'metadata'; let PCUR = null, PLAST = 0;
  const ppos = () => Store.get('pod_pos', {});
  const savePP = () => { if (!PCUR) return; const p = ppos(); p[PCUR.id] = { t: PA.currentTime, d: PA.duration || 0 }; Store.set('pod_pos', p); };
  PA.addEventListener('timeupdate', () => { if (Date.now() - PLAST > 5000) { PLAST = Date.now(); savePP(); } document.dispatchEvent(new CustomEvent('pod-t')); });
  ['play', 'pause', 'ended'].forEach(ev => PA.addEventListener(ev, () => { savePP(); document.dispatchEvent(new CustomEvent('pod-t')); }));
  function podPlay(ep, show) { if (PCUR && PCUR.id === ep.id) { PA.paused ? PA.play() : PA.pause(); return; } savePP(); PCUR = ep; PA.src = ep.url; const p = ppos()[ep.id]; PA.currentTime = 0;
    PA.addEventListener('loadedmetadata', () => { if (p && p.t > 5 && p.t < (PA.duration || 1e9) - 10) PA.currentTime = p.t; }, { once: true });
    PA.playbackRate = Store.get('pod_rate', 1); PA.play().catch(() => toast('Tap play to start'));
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: ep.t, artist: ep.show, artwork: [{ src: ep.art, sizes: '600x600' }] }); navigator.mediaSession.setActionHandler('seekbackward', () => PA.currentTime -= 15); navigator.mediaSession.setActionHandler('seekforward', () => PA.currentTime += 30); } catch (e) {} }
    try { if (window.RADIO && RADIO.st && RADIO.a && !RADIO.a.paused) RADIO.a.pause(); } catch (e) {} }
  const _np = window.NowPlaying, _npt = window.NowPlayingToggle;
  window.NowPlaying = () => { const o = _np ? _np() : null; if (PCUR && (!PA.paused || !(o && o.playing))) return { title: PCUR.t, sub: PCUR.show, playing: !PA.paused }; return o; };
  window.NowPlayingToggle = () => { if (PCUR && (!PA.paused || !(_np && _np() && _np().playing))) { PA.paused ? PA.play() : PA.pause(); } else _npt && _npt(); };
  const fmtT = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  async function itunes(q) { const u = 'https://itunes.apple.com/' + q; try { const r = await fetch(u); if (!r.ok) throw 0; return await r.json(); } catch (e) {
      return new Promise((res, rej) => { const id = 'it' + Math.random().toString(36).slice(2), s = document.createElement('script'); const t = setTimeout(() => { delete window[id]; s.remove(); rej(new Error('Couldn’t reach the podcast directory')); }, 12000); window[id] = d => { clearTimeout(t); delete window[id]; s.remove(); res(d); }; s.src = u + '&callback=' + id; s.onerror = () => { clearTimeout(t); rej(new Error('Couldn’t reach the podcast directory')); }; document.head.append(s); }); } }
  const art = (u, n = 300) => (u || '').replace(/\/\d+x\d+bb\./, `/${n}x${n}bb.`);
  function podPlayer() { return { title: '', large: false, render(b, v) { const draw = () => { if (!PCUR) { b.innerHTML = empty('podcast', 'Nothing playing', ''); return; } const r = Store.get('pod_rate', 1);
      b.innerHTML = `<div style="padding:0 30px;display:flex;flex-direction:column;gap:14px"><div class="pd-art" style="background-image:url('${esc(art(PCUR.art, 600))}')"></div><div><b style="font-size:20px;display:block">${esc(PCUR.t)}</b><span style="color:var(--ink2)">${esc(PCUR.show)}</span></div>
        <input type="range" min="0" max="1000" value="0" data-sk style="width:100%;accent-color:var(--ink)"><div style="display:flex;justify-content:space-between;color:var(--ink2);font-size:13px" class="num"><span data-c>0:00</span><span data-r>-0:00</span></div>
        <div class="pd-ctl"><button data-b aria-label="Back 15 seconds">${svg('back15')}</button><button class="big" data-p aria-label="Play or pause">${svg(PA.paused ? 'play10' : 'pause10')}</button><button data-f aria-label="Forward 30 seconds">${svg('fwd30')}</button></div>
        <div style="display:flex;justify-content:center"><button class="chip" data-rate>${r}× speed</button></div>${PCUR.desc ? `<p style="color:var(--ink2);font-size:14px;line-height:1.5;margin:6px 0 30px">${esc(PCUR.desc.slice(0, 600))}</p>` : ''}</div>`;
      $('[data-p]', b).onclick = () => { HW.tap(); PA.paused ? PA.play() : PA.pause(); }; $('[data-b]', b).onclick = () => PA.currentTime = Math.max(0, PA.currentTime - 15); $('[data-f]', b).onclick = () => PA.currentTime += 30;
      $('[data-rate]', b).onclick = () => { const rs = [1, 1.25, 1.5, 2, 0.75], n = rs[(rs.indexOf(Store.get('pod_rate', 1)) + 1) % rs.length]; Store.set('pod_rate', n); PA.playbackRate = n; draw(); };
      const sk = $('[data-sk]', b); let drag = false; sk.oninput = () => { drag = true; }; sk.onchange = () => { if (PA.duration) PA.currentTime = sk.value / 1000 * PA.duration; drag = false; }; tick(); };
    const tick = () => { const sk = $('[data-sk]', b); if (!sk) return; if (PA.duration && document.activeElement !== sk) sk.value = PA.currentTime / PA.duration * 1000; const c = $('[data-c]', b), r = $('[data-r]', b); if (c) c.textContent = fmtT(PA.currentTime); if (r) r.textContent = '-' + fmtT((PA.duration || 0) - PA.currentTime); const p = $('[data-p]', b); if (p) p.innerHTML = svg(PA.paused ? 'play10' : 'pause10'); };
    draw(); document.addEventListener('pod-t', tick); v.onLeave = () => document.removeEventListener('pod-t', tick); } }; }
  const mini = () => PCUR ? `<div class="pd-mini"><img src="${esc(art(PCUR.art, 100))}" alt=""><button class="tx" data-open style="text-align:left"><b>${esc(PCUR.t)}</b><small style="color:var(--ink2)">${esc(PCUR.show)}</small></button><button data-mp aria-label="Play or pause" style="width:40px;height:40px;display:grid;place-items:center">${svg(PA.paused ? 'play10' : 'pause10')}</button></div>` : '';
  function bindMini(b, ctx) { const o = $('[data-open]', b), p = $('[data-mp]', b); if (o) o.onclick = () => ctx.push(podPlayer()); if (p) p.onclick = () => { PA.paused ? PA.play() : PA.pause(); }; }
  function podShow(ctx, s) { return { title: s.n.length > 26 ? s.n.slice(0, 24) + '…' : s.n, large: false, render(b, v) {
    b.innerHTML = `<div style="display:flex;gap:14px;padding:0 16px 14px;align-items:center"><img src="${esc(art(s.art, 300))}" alt="" style="width:110px;height:110px;border-radius:16px;box-shadow:var(--sh-2)"><div style="min-width:0"><b style="font-size:20px;line-height:1.2;display:block">${esc(s.n)}</b><span style="color:var(--ink2)">${esc(s.a || '')}</span><div style="margin-top:8px"><button class="btn sm ${Store.get('pod_subs', []).find(x => x.id === s.id) ? '' : 'pri'}" data-sub>${Store.get('pod_subs', []).find(x => x.id === s.id) ? 'Following' : 'Follow'}</button></div></div></div><div class="eps"><div style="padding:30px;display:grid;place-items:center"><span class="spin"></span></div></div><div class="mn"></div>`;
    $('[data-sub]', b).onclick = e => { let subs = Store.get('pod_subs', []); if (subs.find(x => x.id === s.id)) subs = subs.filter(x => x.id !== s.id); else subs.unshift(s); Store.set('pod_subs', subs); e.target.textContent = subs.find(x => x.id === s.id) ? 'Following' : 'Follow'; e.target.classList.toggle('pri', !subs.find(x => x.id === s.id)); };
    const pos = ppos();
    itunes(`lookup?id=${s.id}&media=podcast&entity=podcastEpisode&limit=60`).then(d => { const eps = (d.results || []).filter(x => x.wrapperType === 'podcastEpisode' && x.episodeUrl).map(x => ({ id: x.trackId, t: x.trackName, url: x.episodeUrl, date: x.releaseDate, dur: (x.trackTimeMillis || 0) / 1000, desc: x.description || x.shortDescription || '', show: s.n, art: x.artworkUrl600 || s.art }));
      if (!eps.length) { $('.eps', b).innerHTML = empty('podcast', 'No episodes', ''); return; }
      const box = $('.eps', b); const drawE = () => { box.innerHTML = `<div class="group">${eps.map((e, i) => { const p = pos[e.id], pct = p && p.d ? Math.min(100, p.t / p.d * 100) : 0, playing = PCUR && PCUR.id === e.id && !PA.paused;
        return `<div class="row"><button class="tx" data-ep="${i}" style="text-align:left"><small>${new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small><b>${esc(e.t)}</b><small>${esc(e.desc.slice(0, 110))}</small><small class="num">${e.dur ? fmtT(e.dur) : ''}${pct > 2 ? ` · ${pct > 95 ? 'Played' : Math.round(100 - pct) + '% left'}` : ''}</small></button><button data-pl="${i}" aria-label="Play" style="width:40px;height:40px;border-radius:50%;background:var(--sunk);display:grid;place-items:center;flex:none">${svg(playing ? 'pause10' : 'play10', 'style="width:18px;height:18px"')}</button></div>`; }).join('')}</div>`;
        $$('[data-pl]', box).forEach(x => x.onclick = () => { HW.tap(); podPlay(eps[+x.dataset.pl]); setTimeout(() => { drawE(); $('.mn', b).innerHTML = mini(); bindMini(b, ctx); }, 120); });
        $$('[data-ep]', box).forEach(x => x.onclick = () => { podPlay(eps[+x.dataset.ep]); ctx.push(podPlayer()); }); };
      drawE(); const upd = () => { if (!b.isConnected) return document.removeEventListener('pod-t', upd); }; document.addEventListener('pod-t', upd); })
      .catch(e => { $('.eps', b).innerHTML = ''; $('.eps', b).append(errBox(e, () => ctx.replace(podShow(ctx, s)))); });
    $('.mn', b).innerHTML = mini(); bindMini(b, ctx); } }; }
  const showRow = s => `<button class="row" data-sh="${s.id}"><img src="${esc(art(s.art, 100))}" alt="" style="width:56px;height:56px;border-radius:12px;flex:none;background:var(--sunk)"><span class="tx"><b>${esc(s.n)}</b><small>${esc(s.a || '')}${s.g ? ' · ' + esc(s.g) : ''}</small></span>${svg('chev', 'class="chev"')}</button>`;
  const SH = {}; const toShow = x => (SH[x.collectionId] = { id: x.collectionId, n: x.collectionName, a: x.artistName, art: x.artworkUrl600 || x.artworkUrl100, g: x.primaryGenreName });
  function podHome(ctx) { return { title: 'Podcasts', render(b, v) { let tab = 'top';
    const draw = async () => { const box = $('.px', b), q = $('.sbar input', b).value.trim();
      if (!q && tab === 'mine') { const subs = Store.get('pod_subs', []); subs.forEach(s => SH[s.id] = s); box.innerHTML = subs.length ? `<div class="group">${subs.map(showRow).join('')}</div>` : empty('podcast', 'Not following any shows', 'Find a show and tap Follow.'); return; }
      box.innerHTML = '<div style="padding:30px;display:grid;place-items:center"><span class="spin"></span></div>';
      const term = q || { top: 'podcast', news: 'news', learn: 'learning', ar: 'بودكاست', sport: 'football' }[tab];
      try { const d = await itunes(`search?media=podcast&limit=30&term=${encodeURIComponent(term)}${tab === 'ar' && !q ? '&country=jo' : ''}`); const list = (d.results || []).map(toShow);
        if ($('.sbar input', b).value.trim() !== q) return; box.innerHTML = list.length ? `<div class="group">${list.map(showRow).join('')}</div>` : empty('search', 'No shows found', ''); }
      catch (e) { box.innerHTML = ''; box.append(errBox(e, draw)); } };
    b.innerHTML = `${field('Search podcasts')}<div class="seg">${[['top', 'Top'], ['news', 'News'], ['learn', 'Learn'], ['sport', 'Sport'], ['ar', 'عربي'], ['mine', 'Following']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="px"></div><div class="mn"></div>`;
    let tm; bindField(b, { onInput: () => { clearTimeout(tm); tm = setTimeout(draw, 450); }, onSubmit: draw });
    $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); });
    b.addEventListener('click', e => { const s = e.target.closest('[data-sh]'); if (s && SH[s.dataset.sh]) { HW.tap(); ctx.push(podShow(ctx, SH[s.dataset.sh])); } });
    const mn = () => { $('.mn', b).innerHTML = mini(); bindMini(b, ctx); }; draw(); mn(); v.onShow = mn; } }; }
  app({ id: 'podcasts', name: 'Podcasts', icon: 'app_podcasts', color: ['#c77dff', '#7b2cbf'], group: 'Media', net: true, desc: 'Millions of free shows', size: '28 KB', more: 'Search the Apple Podcasts directory, follow shows and listen in the background. Your place in every episode is saved.', open(ctx) { ctx.push(podHome(ctx)); } });

  // =====================================================================
  // MAGNIFIER + LEVEL
  // =====================================================================
  app({ id: 'magnifier', name: 'Magnifier', icon: 'app_magnifier', color: ['#3a3a3c', '#1c1c1e'], group: 'Tools', desc: 'Zoom in on small text with the camera', size: '8 KB', open(ctx) { let stream = null; ctx.push({ title: 'Magnifier', large: false, render(b, v) {
    v.vb.style.overflow = 'hidden'; b.style.height = '100%'; b.innerHTML = `<div class="mg-v"><video playsinline muted autoplay></video><div class="mg-bar"><button data-frz aria-label="Freeze">${svg('pause10')}</button><input type="range" min="1" max="8" step="0.1" value="2" data-z aria-label="Zoom"><button data-tc aria-label="Light">${svg('torch')}</button></div></div>`;
    const vd = $('video', b), z = $('[data-z]', b); let track = null, frozen = false, torch = false;
    const zoom = () => { const n = +z.value, cap = track && track.getCapabilities ? track.getCapabilities() : {}; if (cap.zoom) { track.applyConstraints({ advanced: [{ zoom: Math.min(cap.zoom.max, Math.max(cap.zoom.min, n)) }] }).catch(() => {}); vd.style.transform = ''; } else vd.style.transform = `scale(${n})`; };
    z.oninput = zoom;
    $('[data-frz]', b).onclick = e => { frozen = !frozen; frozen ? vd.pause() : vd.play(); e.currentTarget.classList.toggle('on', frozen); e.currentTarget.innerHTML = svg(frozen ? 'play10' : 'pause10'); };
    $('[data-tc]', b).onclick = e => { const cap = track && track.getCapabilities ? track.getCapabilities() : {}; if (cap.torch) { torch = !torch; track.applyConstraints({ advanced: [{ torch }] }).catch(() => {}); e.currentTarget.classList.toggle('on', torch); } else if (NAT && NAT.torch) { HW.torch = !HW.torch; NAT.torch(HW.torch); e.currentTarget.classList.toggle('on', HW.torch); } else toast('No light on this camera'); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { b.innerHTML = empty('camera', 'No camera here', 'Magnifier needs a camera.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false }).then(s => { stream = s; track = s.getVideoTracks()[0]; vd.srcObject = s; zoom(); })
      .catch(() => { b.innerHTML = `<div style="padding-top:40px">${empty('camera', 'Camera not allowed', 'Allow camera access for QOS to use Magnifier.')}</div>`; });
    v.onLeave = () => { stream && stream.getTracks().forEach(t => t.stop()); }; } }); },
    hide() { $$('.mg-v video').forEach(v => v.srcObject && v.srcObject.getTracks().forEach(t => t.stop())); } });
  app({ id: 'level', name: 'Level', icon: 'app_level', color: ['#1c1c1e', '#000'], group: 'Tools', desc: 'Spirit level using the motion sensor', size: '5 KB', open(ctx) { ctx.push({ title: 'Level', large: false, render(b, v) {
    v.vb.style.overflow = 'hidden'; b.style.height = '100%'; b.innerHTML = `<div class="lv"><div class="ring"><div class="bub"></div></div><b class="num">0°</b><small style="opacity:.7" data-msg>Lay the phone flat</small></div>`;
    const lv = $('.lv', b), bub = $('.bub', b), deg = $('b', b), msg = $('[data-msg]', b); let got = false;
    const on = e => { if (e.beta == null) return; got = true; const x = Math.max(-45, Math.min(45, e.gamma || 0)), y = Math.max(-45, Math.min(45, (e.beta || 0)));
      const flat = Math.abs(e.beta) < 50; let a; if (flat) { bub.style.transform = `translate(${-x * 2.6}px,${-y * 2.6}px)`; a = Math.round(Math.hypot(x, y)); } else { bub.style.transform = `translate(${-x * 2.6}px,0)`; a = Math.round(Math.abs(e.gamma || 0)); }
      deg.textContent = a + '°'; lv.classList.toggle('flat', a === 0); msg.textContent = a === 0 ? 'Level' : flat ? 'Lay the phone flat' : 'Hold the phone upright'; if (a === 0) HW.tap(); };
    const start = () => { addEventListener('deviceorientation', on); setTimeout(() => { if (!got) msg.textContent = 'No motion sensor here. Open QOS on a phone.'; }, 2000); };
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { msg.innerHTML = '<button class="btn" style="background:#fff;color:#000" data-ok>Allow motion sensor</button>'; $('[data-ok]', b).onclick = () => DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') { msg.textContent = 'Lay the phone flat'; start(); } else msg.textContent = 'Motion access was not allowed'; }).catch(() => msg.textContent = 'Motion access was not allowed'); }
    else start(); v.onLeave = () => removeEventListener('deviceorientation', on); } }); } });

  // =====================================================================
  // MORE WEB APPS (each checked: allows embedding and renders inside QOS)
  // =====================================================================
  const MORE = [
    ['pixlr', 'Pixlr', 'https://pixlr.com/x/', 'Quick photo editor with AI tools', 'Create'],
    ['sketchio', 'Sketchpad', 'https://sketch.io/sketchpad', 'Draw, paint and design', 'Create'],
    ['stellarium', 'Stellarium', 'https://stellarium-web.org', 'Planetarium: the night sky, live', 'Learn'],
    ['earth', 'Earth Wind Map', 'https://earth.nullschool.net', 'Live winds and weather on a globe', 'Learn'],
    ['geo3d', 'GeoGebra 3D', 'https://www.geogebra.org/3d', 'Graph in three dimensions', 'Learn'],
    ['desmossci', 'Scientific Calc', 'https://www.desmos.com/scientific', 'Desmos scientific calculator', 'Tools'],
    ['seterra', 'Seterra', 'https://www.seterra.com', 'Geography map quizzes', 'Learn'],
    ['blockly', 'Blockly Games', 'https://blockly.games', 'Learn to code with blocks', 'Learn'],
    ['kahoot', 'Kahoot!', 'https://kahoot.it', 'Join a game with a PIN', 'Learn'],
    ['sporcle', 'Sporcle', 'https://www.sporcle.com', 'Trivia quizzes on everything', 'Games'],
    ['crossword', 'Crossword Labs', 'https://crosswordlabs.com', 'Play and make crosswords', 'Games'],
    ['solitr', 'Solitaire', 'https://www.solitr.com', 'Klondike, Spider and FreeCell', 'Games'],
    ['minesweeper', 'Minesweeper Online', 'https://www.minesweeperonline.com', 'The classic, with leaderboards', 'Games'],
    ['psudoku', 'Sudoku Puzzles', 'https://www.puzzle-sudoku.com', 'New sudoku every day', 'Games'],
    ['drawasaurus', 'Drawasaurus', 'https://www.drawasaurus.org', 'Draw and guess with players online', 'Games'],
    ['playpager', 'Playpager', 'https://playpager.com', 'Board, card and puzzle games', 'Games'],
    ['mathgames', 'Math Is Fun Games', 'https://www.mathsisfun.com/games/', 'Puzzle, logic and math games', 'Games']];
  MORE.forEach(([id, name, url, desc, cat]) => { const aid = 'w_' + id; if (APPS[aid]) return; G['wa_' + id] = `<image href="${logo(url)}" x="-1" y="-1" width="26" height="26"/>`;
    app({ id: aid, name, icon: 'wa_' + id, color: ['#ffffff', '#f2f2f4'], group: cat === 'Games' ? 'Games' : 'Apps', net: true, web: url, desc, size: 'Web app', more: `Runs ${host(url)} inside QOS. Its own terms and privacy policy apply.`,
      open(ctx) { ctx.push({ title: name, large: false, actions: [{ icon: 'refresh', fn: () => { const f = $('iframe', ctx.top().body); if (f) f.src = f.src; } }], render(b, v) { v.vb.style.overflow = 'hidden'; v.vb.style.paddingBottom = '0'; b.style.height = '100%';
        b.innerHTML = `<iframe data-wa src="${esc(url)}" sandbox="${SANDBOX}" allow="fullscreen; autoplay; clipboard-read; clipboard-write; encrypted-media; gamepad; accelerometer; gyroscope; microphone; camera" style="width:100%;height:100%;border:0;background:#fff"></iframe>`; } }); } }); });

  if (!S.apps10) { ['code', 'reminders', 'books', 'podcasts'].forEach(id => { if (!S.installed.includes(id)) S.installed.push(id); }); S.apps10 = true; save(); }
})();

// QOS 7.4 · Focus Lock (stay inside QOS) + scripts for pages that need JavaScript · © 2026 Zaid
const IOSDEV = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
S.kFull = S.kFull || false;
function applyFocus() { if (NAT && NAT.immersive) NAT.immersive(!!S.kFull); }
const _resume10 = window.QOS_resume; window.QOS_resume = function () { applyFocus(); _resume10 && _resume10(); };
addEventListener('qos-ready', () => { applyFocus(); });
G.app_kiosk = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1c1c1e" stroke="none"/><rect x="7" y="10.5" width="10" height="8" rx="2" fill="#fff" stroke="none"/><path d="M9 10.5V8.5a3 3 0 0 1 6 0v2" stroke="#fff" stroke-width="2" fill="none"/><circle cx="12" cy="14.5" r="1.3" fill="#1c1c1e" stroke="none"/>';
app({ id: 'kiosk', name: 'Focus Lock', icon: 'app_kiosk', color: ['#3a3a3c', '#1c1c1e'], core: true, group: 'Tools', desc: 'Keep this phone inside QOS', open(ctx) { ctx.push({ title: 'Focus Lock', render(b, v) {
  const draw = () => { const pinned = NAT && NAT.pinned && NAT.pinned();
    if (NAT) { b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Stay inside QOS</b><p>Full screen hides Android’s bars. Lock on screen pins QOS so Home and Back can’t leave it. To leave later: hold Back and Overview together (or the gesture Android shows), then enter your phone PIN.</p></div>
      <div class="group"><div class="row"><span class="tx"><b>Full screen</b><small>Hide status and navigation bars</small></span><button class="toggle ${S.kFull ? 'on' : ''}" data-full aria-label="Full screen"></button></div>
      <div class="row"><span class="tx"><b>Lock QOS on screen</b><small>${pinned ? 'On · QOS is pinned' : 'Android asks you to confirm once'}</small></span><button class="toggle ${pinned ? 'on' : ''}" data-pin aria-label="Lock on screen"></button></div>
      <button class="row" data-home><span class="tx"><b>Make QOS the home screen</b><small>Pressing Home always comes back to QOS</small></span>${svg('chev', 'class="chev"')}</button></div>
      <div class="note">For a phone you hand to someone else, also turn on “Ask for PIN before unpinning” in Android Settings → Security → App pinning.</div>`;
      $('[data-full]', b).onclick = () => { S.kFull = !S.kFull; save(); applyFocus(); draw(); };
      $('[data-pin]', b).onclick = () => { NAT.pin(!pinned); setTimeout(draw, 900); };
      $('[data-home]', b).onclick = () => NAT.settings('home'); return; }
    if (IOSDEV) { b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Stay inside QOS on iPhone</b><p>Websites can’t block the iPhone’s Home gesture, but iOS has a built-in lock for exactly this: <b>Guided Access</b>. With it on, nobody can leave QOS without your code or Face ID.</p></div>
      <div class="lab">${STANDALONE ? 'Step 1 done · QOS is on your Home Screen' : 'Step 1 · Put QOS on your Home Screen'}</div><div class="group"><div class="row"><span class="tx"><b>${STANDALONE ? '✓ Running full screen' : 'In Safari: Share → Add to Home Screen'}</b><small>${STANDALONE ? 'No Safari bars, real status bar on top.' : 'Then open QOS from its icon. It runs full screen.'}</small></span></div></div>
      <div class="lab">Step 2 · Turn on Guided Access (once)</div><div class="group"><div class="row"><span class="tx"><b>Settings → Accessibility → Guided Access</b><small>Turn it on, then Passcode Settings → set a code or Face ID.</small></span></div></div>
      <div class="lab">Step 3 · Lock QOS</div><div class="group"><div class="row"><span class="tx"><b>Open QOS, triple-click the side button</b><small>Tap Start. To leave: triple-click again and enter your code.</small></span></div></div>
      <div class="note">This is Apple’s own lock, so it’s the real thing: Home, Control Center and notifications are blocked until you end it.</div>`; return; }
    b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Full screen</b><p>Hide the browser so only QOS shows. Press Esc to leave on a computer.</p><button class="btn pri" data-fs>${document.fullscreenElement ? 'Exit full screen' : 'Go full screen'}</button></div><div class="note">For a phone that can’t leave QOS, use the QOS Android app (screen pinning) or iPhone Guided Access.</div>`;
    $('[data-fs]', b).onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen || (() => toast('Full screen isn’t available here'))).call(document.documentElement); setTimeout(draw, 400); }; };
  draw(); v.onShow = draw; } }); } });

// Pages that only work with JavaScript: keep their scripts (in a sandbox, with safe storage) instead of showing a blank page
if (typeof proxyDoc === 'function') { const _pd = proxyDoc;
  proxyDoc = function (html, u, bare) { const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (text.length > 600) return _pd(html, u, bare);
    const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('base,meta[http-equiv]').forEach(e => e.remove());
    const head = d.head || d.documentElement.insertBefore(d.createElement('head'), d.body); const b = d.createElement('base'); b.href = u;
    const shim = d.createElement('script'); shim.textContent = `(function(){function M(){var s={};return{getItem:function(k){return k in s?s[k]:null},setItem:function(k,v){s[k]=String(v)},removeItem:function(k){delete s[k]},clear:function(){s={}},key:function(i){return Object.keys(s)[i]||null},get length(){return Object.keys(s).length}}}try{Object.defineProperty(window,'localStorage',{value:M()})}catch(e){}try{Object.defineProperty(window,'sessionStorage',{value:M()})}catch(e){}try{var c='';Object.defineProperty(document,'cookie',{get:function(){return c},set:function(v){c=(c?c+'; ':'')+String(v).split(';')[0]}})}catch(e){}try{var P=history.pushState.bind(history),R=history.replaceState.bind(history);history.pushState=function(){try{P.apply(null,arguments)}catch(e){}};history.replaceState=function(){try{R.apply(null,arguments)}catch(e){}}}catch(e){}})();document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_self'&&0)return;var r=a.getAttribute('href')||'';if(r.charAt(0)==='#'||/^javascript:/i.test(r))return;e.preventDefault();parent.postMessage({qosnav:a.href},'*')},true);`;
    head.prepend(shim); head.prepend(b); return '<!DOCTYPE html>' + d.documentElement.outerHTML; };
}

boot7();
