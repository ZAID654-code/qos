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
    const cols = Math.max(1, cs.gridTemplateColumns.split(' ').filter(Boolean).length || 4), nf = Math.max(cols, Math.floor((avail - top0 + gap) / rh) * cols), np = Math.max(cols * 2, Math.floor((avail - topN + gap) / rh) * cols);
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
