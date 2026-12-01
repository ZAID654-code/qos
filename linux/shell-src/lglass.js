/* QOS · LGlass — liquid glass engine
 * Merges ideas from two MIT-licensed projects (see CREDITS-glass.txt):
 *  - liquid-glass-react  © 2025 Max Rovensky (rdev) — MIT. SVG displacement refraction,
 *    per-channel chromatic aberration, elasticity, pointer-following specular border.
 *  - apple-liquid-glass-ui-skill © 2026 its authors — MIT. Material tokens, glass-for-chrome-only,
 *    reduced-transparency / contrast / forced-colors fallbacks, legibility rules.
 * Framework-free rewrite for QOS. No idle rAF: work happens only on pointer events, resize, or DOM change.
 */
(() => {
  const DOC = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  const SEL_PRESS = '.cct,.vh .vbtn,.hsearch,.lock .lbtm button,.lg-btn,.tabs9 .tb,.tabs9 .sr';
  const SEL = ['.dock', '#home .wg', '.hsearch', '.cct', '.ccw', '.sheet', '.dlg', '.banner', '.toast', '.lock .ln', '.lock .lbtm button',
    '.vh .vbtn', '.g9', '.seg > .lg-thumb', '.lg-btn', '[data-lglass]'].join(',');
  const mm = q => matchMedia(q).matches;
  const chromium = DOC.classList.contains('lg-refract') || (!!window.chrome && /Chrom(e|ium)\//.test(navigator.userAgent)) || /; wv\)/.test(navigator.userAgent);
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const off = () => DOC.dataset.theme === 'bit' || mm('(prefers-reduced-transparency: reduce)') || mm('(prefers-contrast: more)') || mm('(forced-colors: active)');
  // tier: 0 = lite (no svg, no per-frame), 1 = medium (static refraction), 2 = full (aberration + pointer + springs)
  let tier = -1, forced = null;
  const calcTier = () => forced != null ? forced : DOC.classList.contains('lite') || off() ? 0 : lowEnd ? 1 : 2;
  const reduce = () => (typeof REDUCE === 'function' ? REDUCE() : mm('(prefers-reduced-motion: reduce)'));

  /* ---------- displacement maps (canvas → data URL, cached by size bucket) ----------
   * Rounded-rect signed distance (as in liquid-glass-react's shader-utils), but evaluated in real pixel space so
   * the bezel keeps a constant width on any aspect ratio. R = x shift, G = y shift (B mirrors G), 128 = none. */
  const maps = new Map();
  const mapURL = (w, h, r, bezel) => {
    const key = `${w}x${h}r${r}b${bezel}`; if (maps.has(key)) return maps.get(key);
    const s = Math.min(1, 160 / Math.max(w, h)), cw = Math.max(8, Math.round(w * s)), ch = Math.max(8, Math.round(h * s));
    const sr = r * s, sb = Math.max(2, bezel * s), hw = cw / 2, hh = ch / 2;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const cx = cv.getContext('2d'), img = cx.createImageData(cw, ch), d = img.data;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const lx = x + .5 - hw, ly = y + .5 - hh, ax = Math.abs(lx), ay = Math.abs(ly);
      const qx = ax - (hw - sr), qy = ay - (hh - sr);
      const sdf = Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - sr; // <0 inside
      const dist = -sdf; let nx = 0, ny = 0, m = 0;
      if (dist < sb) {
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; } else if (qx > qy) nx = 1; else ny = 1;
        nx *= Math.sign(lx) || 1; ny *= Math.sign(ly) || 1;
        const t = Math.max(0, Math.min(1, dist / sb)); m = (1 - t); m = m * m * (3 - 2 * m); // smoothstep falloff (convex bezel)
      }
      const i = (y * cw + x) * 4, rx = 128 - nx * m * 127, gy = 128 - ny * m * 127; // sample inward → lens bends the edge
      d[i] = rx; d[i + 1] = gy; d[i + 2] = gy; d[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0); const u = cv.toDataURL(); maps.set(key, u); return u;
  };

  /* ---------- SVG filters: one per size bucket ---------- */
  let svg = null; const filters = new Map(); let fid = 0;
  const defs = () => { if (svg) return svg; svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'; svg.id = 'lglass-defs'; svg.appendChild(document.createElementNS(NS, 'defs')); document.body.prepend(svg); return svg; };
  const filterFor = (w, h, r, opts) => {
    const ab = tier >= 2 ? (opts.aberration ?? 1.6) : 0, bezel = Math.round(Math.min(opts.bezel ?? 16, Math.min(w, h) * .38));
    const scale = Math.round(Math.min(opts.scale ?? 26, bezel * 1.7));
    const key = `${w}x${h}r${r}b${bezel}s${scale}a${ab}`; if (filters.has(key)) return filters.get(key);
    const id = 'lgf' + (++fid), url = mapURL(w, h, r, bezel);
    const disp = (sc, res) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="${res}"/>`;
    const body = ab ? // per-channel displacement → chromatic fringe on the rim only (centre map = 128 → no shift)
      disp(scale, 'dr') + `<feColorMatrix in="dr" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>` +
      disp(scale * (1 + ab * .05), 'dg') + `<feColorMatrix in="dg" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>` +
      disp(scale * (1 + ab * .1), 'db') + `<feColorMatrix in="db" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>` +
      `<feBlend in="g" in2="b" mode="screen" result="gb"/><feBlend in="r" in2="gb" mode="screen"/>`
      : disp(scale, 'o');
    const f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = `<feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` + body;
    defs().firstChild.appendChild(f); filters.set(key, id);
    if (filters.size > 80) { const [k0, id0] = filters.entries().next().value; filters.delete(k0); svg.querySelector('#' + id0)?.remove(); }
    return id;
  };

  /* ---------- per-element state ---------- */
  const st = new WeakMap(); const live = new Set();
  const radiusOf = (el, w, h) => { const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; return Math.round(Math.min(r, w / 2, h / 2)); };
  const refresh = el => {
    const s = st.get(el); if (!s) return;
    if (tier < 1 || !chromium || s.opts.refract === false) { el.style.removeProperty('--lgf'); el.classList.remove('lgx-r'); return; }
    const w = Math.round(el.offsetWidth / 4) * 4, h = Math.round(el.offsetHeight / 4) * 4; if (w < 16 || h < 16) return;
    const r = radiusOf(el, w, h), k = `${w}|${h}|${r}|${tier}`; if (k === s.k) return; s.k = k;
    el.style.setProperty('--lgf', `url(#${filterFor(w, h, r, s.opts)})`); el.classList.add('lgx-r');
  };
  let roT = 0; const pend = new Set();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(es => { es.forEach(e => pend.add(e.target)); clearTimeout(roT); roT = setTimeout(() => { pend.forEach(refresh); pend.clear(); }, 140); }) : null;

  const apply = (el, opts = {}) => {
    if (!el || st.has(el)) { if (el && opts && Object.keys(opts).length) { st.get(el).opts = { ...st.get(el).opts, ...opts }; st.get(el).k = ''; refresh(el); } return el; }
    if (el.dataset.lglass && el.dataset.lglass !== '') try { opts = { ...JSON.parse(el.dataset.lglass), ...opts }; } catch (e) { }
    st.set(el, { opts, k: '' }); live.add(el); el.classList.add('lgx');
    if (getComputedStyle(el).position === 'static') el.classList.add('lgx-rel');
    if (el.classList.contains('lg-thumb')) opts = { refract: false, ...opts };
    if (opts.press ?? el.matches(SEL_PRESS)) el.classList.add('lgx-p');
    refresh(el); ro && ro.observe(el); return el;
  };
  const scan = root => { if (tier < 0) return; const r = root && root.querySelectorAll ? root : document;
    if (r.matches && r.matches(SEL)) apply(r); r.querySelectorAll(SEL).forEach(e => apply(e)); };
  const gc = () => live.forEach(el => { if (!el.isConnected) { live.delete(el); ro && ro.unobserve(el); st.delete(el); } });

  /* ---------- tier switching (lite toggle, theme, a11y) ---------- */
  const setTier = () => { const t = calcTier(); if (t === tier) return; tier = t;
    DOC.classList.remove('lgx-t0', 'lgx-t1', 'lgx-t2'); DOC.classList.add('lgx-t' + t);
    live.forEach(el => { const s = st.get(el); if (s) s.k = ''; refresh(el); }); };

  /* ---------- pointer: specular follow (tier 2, hover/press only) + elastic press via spring() ---------- */
  let hov = null, px = 0, py = 0, raf = 0;
  const paint = () => { raf = 0; if (!hov) return; const b = hov.getBoundingClientRect(); if (!b.width) return;
    const mx = (px - b.left) / b.width, my = (py - b.top) / b.height;
    hov.style.setProperty('--lgmx', (mx * 100).toFixed(1) + '%'); hov.style.setProperty('--lgmy', (my * 100).toFixed(1) + '%');
    hov.style.setProperty('--lgang', (135 + (mx - .5) * 60).toFixed(0) + 'deg');
    const s = st.get(hov); if (s && s.down && !reduce()) { // elastic drag (liquid-glass-react: translate toward pointer, stretch along axis)
      const dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2), el = .15, k = Math.min(1, Math.hypot(dx, dy) / 300) * el;
      const nx = Math.abs(dx) / (Math.hypot(dx, dy) || 1), ny = Math.abs(dy) / (Math.hypot(dx, dy) || 1);
      s.tx = Math.max(-6, Math.min(6, dx * el * .1)); s.ty = Math.max(-6, Math.min(6, dy * el * .1));
      s.sx = 1 + nx * k * .3 - ny * k * .15; s.sy = 1 + ny * k * .3 - nx * k * .15; draw(hov, s); } };
  const draw = (el, s) => { const p = s.p ?? 1; el.style.scale = `${(p * (s.sx ?? 1)).toFixed(4)} ${(p * (s.sy ?? 1)).toFixed(4)}`; el.style.translate = `${(s.tx || 0).toFixed(2)}px ${(s.ty || 0).toFixed(2)}px`; };
  const target = e => { const t = e.target && e.target.closest && e.target.closest('.lgx'); return t && st.has(t) ? t : null; };
  const leave = el => { if (!el) return; el.classList.remove('lgx-h'); };
  addEventListener('pointerover', e => { if (tier < 2) return; const t = target(e); if (t === hov) return; leave(hov); hov = t; if (t) { t.classList.add('lgx-h'); px = e.clientX; py = e.clientY; raf || (raf = requestAnimationFrame(paint)); } }, { passive: true });
  addEventListener('pointermove', e => { if (tier < 2 || !hov) return; if (e.pointerType !== 'mouse' && !st.get(hov)?.down) return; px = e.clientX; py = e.clientY; raf || (raf = requestAnimationFrame(paint)); }, { passive: true });
  addEventListener('pointerout', e => { if (hov && (!e.relatedTarget || !hov.contains(e.relatedTarget))) { leave(hov); hov = null; } }, { passive: true });
  const springTo = (el, s, to, resp, damp) => { s.sp && s.sp.stop(); if (typeof spring !== 'function' || reduce()) { s.p = to; s.tx = s.ty = 0; s.sx = s.sy = 1; draw(el, s); if (to === 1) { el.style.scale = el.style.translate = ''; } return; }
    const tx0 = s.tx || 0, ty0 = s.ty || 0, sx0 = s.sx ?? 1, sy0 = s.sy ?? 1, p0 = s.p ?? 1, rel = to === 1;
    s.sp = spring({ from: 0, to: 1, response: resp, damping: damp, onUpdate: v => { s.p = p0 + (to - p0) * v; if (rel) { s.tx = tx0 * (1 - v); s.ty = ty0 * (1 - v); s.sx = sx0 + (1 - sx0) * v; s.sy = sy0 + (1 - sy0) * v; } draw(el, s); },
      onDone: () => { s.sp = null; if (rel) { el.style.scale = el.style.translate = ''; } } }); };
  addEventListener('pointerdown', e => { if (tier < 2) return; const t = target(e); if (!t || !t.classList.contains('lgx-p')) return; const s = st.get(t);
    s.down = true; hov !== t && (leave(hov), hov = t); t.classList.add('lgx-h', 'lgx-d'); px = e.clientX; py = e.clientY; paint(); springTo(t, s, .955, .22, .72); }, { passive: true });
  const up = () => live.forEach(el => { const s = st.get(el); if (s && s.down) { s.down = false; el.classList.remove('lgx-d'); if (!el.matches(':hover')) el.classList.remove('lgx-h'); springTo(el, s, 1, .42, .55); } });
  addEventListener('pointerup', up, { passive: true }); addEventListener('pointercancel', up, { passive: true }); addEventListener('blur', up);

  /* ---------- wiring ---------- */
  let moT = 0; const added = new Set();
  const mo = new MutationObserver(ms => { if (tier < 0) return; for (const m of ms) { if (m.type === 'attributes') { if (m.target === DOC) setTier(); continue; } m.addedNodes.forEach(n => n.nodeType === 1 && added.add(n)); }
    if (added.size && !moT) moT = setTimeout(() => { moT = 0; added.forEach(n => n.isConnected && scan(n)); added.clear(); gc(); }, 90); });
  const init = () => { setTier(); scan(document);
    mo.observe(document.body, { childList: true, subtree: true }); mo.observe(DOC, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    ['(prefers-reduced-transparency: reduce)', '(prefers-contrast: more)', '(forced-colors: active)'].forEach(q => { try { matchMedia(q).addEventListener('change', setTier); } catch (e) { } }); };
  window.LGlass = { apply, scan, refresh: el => { const s = st.get(el); if (s) { s.k = ''; refresh(el); } }, get tier() { return tier; }, setTier: t => { forced = t; setTier(); } };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', init) : init();
})();
