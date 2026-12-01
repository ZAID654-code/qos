/* =============================================================================================
   Liquid Glass  ·  liquid-glass.js  ·  v2.1  ·  by DivveFlow (@divwitholly)
   Production hardening for QOS by Zaid: safe fallbacks, context-loss recovery, cleanup, caching.
   ---------------------------------------------------------------------------------------------
   Real refracting glass for the web: edges bend the light behind them like a lens, with a rainbow
   fringe and a highlight that follows the pointer. One file, no libraries, no build step.

   HOW IT WORKS
   CSS can only blur what's behind an element, it can't bend it. So a WebGL2 canvas paints the
   background itself, and for every pixel inside a glass shape it looks that background up again
   at a slightly shifted position, shifted most at the curved edge. That's the bend.

   USE IT
     <section id="glass-stage"><div data-glass>I'm glass</div></section>
     <script src="liquid-glass.js"><\/script>
     <script>const glass = LiquidGlass.create('#glass-stage', { background: 'aurora' });<\/script>

   OPTIONS (all optional)
     background  'aurora' | 'stripes' | image URL   what sits behind the glass
     selector    '[data-glass]'   which elements become glass (up to 12 visible at once)
     scope       Element | selector   where to look for glass elements (default: the area)
     bend 1.4 · rim 38 · rainbow 0.22 · zoom 1.06 · shine 0.9 · shadow 0.4 · maxDpr 1.5
     light       'pointer' | 'fixed'   highlight follows the pointer, or stays top-left (cheaper)
     autoRefresh true   re-scan automatically when glass elements are added or removed
     onError     function(error)   called when WebGL or the image fails; the CSS fallback is shown

   RETURNED OBJECT
     glass.set({ bend: 2 }) · glass.refresh() · glass.destroy() · glass.supported · glass.canvas

   NEVER THROWS: without WebGL2, if the shader can't compile, if the GPU context is lost, or if the
   image can't be used, glass elements get a frosted CSS look and onError tells you why.
   ============================================================================================= */
;(() => {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const MAX = 12;
  const DEFAULTS = { background: 'aurora', selector: '[data-glass]', scope: null, bend: 1.4, rim: 38, rainbow: 0.22, zoom: 1.06, shine: 0.9, shadow: 0.4, maxDpr: 1.5, light: 'pointer', autoRefresh: true, onError: null };
  const RANGES = { bend: [0, 8], rim: [2, 200], rainbow: [0, 1], zoom: [0.5, 2], shine: [0, 3], shadow: [0, 1], maxDpr: [0.5, 3] };
  const BUILT_IN = { aurora: 0, stripes: 1 };
  const FALLBACK_CSS = 'background:rgba(255,255,255,.08)!important;-webkit-backdrop-filter:blur(18px) saturate(1.6)!important;backdrop-filter:blur(18px) saturate(1.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(255,255,255,.18)';

  const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

  const FS = `#version 300 es
precision highp float;
#define MAX ${MAX}
uniform vec2 uRes; uniform float uCanvasH, uDpr, uTime;
uniform int uMode; uniform sampler2D uImg; uniform vec2 uImgSize;
uniform int uCount; uniform vec4 uRects[MAX]; uniform float uRadii[MAX];
uniform float uBend, uRim, uDisp, uZoom, uSpec, uShadow; uniform vec2 uLight;
out vec4 outColor;

float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float blob(vec2 uv, vec2 c, float r){ vec2 d = (uv - c) * vec2(uRes.x / max(uRes.y, 1.), 1.); return exp(-dot(d, d) / (r * r)); }

vec3 aurora(vec2 p){
  vec2 uv = p / max(uRes, vec2(1.)); float t = uTime * .35;
  vec3 c = vec3(.028, .032, .05);
  c += vec3(.48, .36, 1.0) * blob(uv, vec2(.28 + .18 * sin(t * 1.1), .34 + .16 * cos(t * .9)), .24);
  c += vec3(.22, .60, 1.0) * blob(uv, vec2(.68 + .16 * cos(t * .8), .42 + .2 * sin(t * 1.3)), .21);
  c += vec3(1.0, .68, .34) * blob(uv, vec2(.52 + .22 * sin(t * .7 + 2.), .72 + .12 * cos(t * 1.1)), .17);
  c += vec3(.66, .83, .98) * blob(uv, vec2(.14 + .1 * cos(t * 1.3), .78 + .1 * sin(t * .6)), .15);
  c += vec3(.95, .34, .72) * blob(uv, vec2(.86 + .08 * sin(t * 1.7), .16 + .1 * cos(t * .9 + 1.)), .13);
  return c * .9;
}
vec3 stripes(vec2 p){
  float s = (p.x + p.y * .58 - uTime * 60.) / 44.;
  float f = fract(s), aa = 1.3 / 44.;
  float band = smoothstep(-aa, aa, .25 - abs(f - .5));
  vec3 hue = mix(vec3(.62), .5 + .5 * cos(6.2831 * (floor(s) * .085 + p.y / max(uRes.y, 1.) * .25 + vec3(0., .33, .67))), .85);
  return mix(vec3(.035, .04, .06), hue, band);
}
vec3 image(vec2 p){
  vec2 isz = max(uImgSize, vec2(1.));
  float s = max(uRes.x / isz.x, uRes.y / isz.y);
  vec2 size = isz * s, off = (uRes - size) * .5;
  return texture(uImg, clamp((p - off) / size, 0., 1.)).rgb;
}
vec3 scene(vec2 p){ return uMode == 0 ? aurora(p) : uMode == 1 ? stripes(p) : image(p); }
vec3 look(vec2 at, vec2 off){ return vec3(scene(at + off * (1. - uDisp)).r, scene(at + off).g, scene(at + off * (1. + uDisp)).b); }

vec3 glass(vec2 p, vec2 c, vec2 h, float r, float d){
  vec2 lp = p - c;
  float dist = -d;
  float rim = max(2., min(uRim, min(h.x, h.y) * .9));
  float t = clamp(dist / rim, 0., 1.);
  float m = 1. - sqrt(max(0., 1. - (1. - t) * (1. - t)));
  float sr = min(max(r, rim * 1.2), min(h.x, h.y));
  vec2 n = vec2(sdBox(lp + vec2(1., 0.), h, sr) - sdBox(lp - vec2(1., 0.), h, sr),
                sdBox(lp + vec2(0., 1.), h, sr) - sdBox(lp - vec2(0., 1.), h, sr));
  n /= max(length(n), 1e-4);
  vec2 off = -n * m * rim * uBend;
  vec2 at = c + lp / uZoom;
  vec3 col = look(at, off) * 1.03 + .012;
  col -= max(col - .58, 0.) * .7;
  vec2 L = uLight - c; L = length(L) > 1. ? normalize(L) : vec2(-.6, -.8);
  float edge = exp(-dist / 1.4), band = exp(-dist / (rim * .32));
  float s1 = pow(max(dot(n, L), 0.), 5.), s2 = pow(max(dot(n, -L), 0.), 5.) * .4;
  col += vec3(1.) * (s1 + s2) * (edge * .95 + band * .2) * uSpec;
  col += vec3(1.) * edge * .1;
  return clamp(col * (1. - .07 * m), 0., 1.);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uCanvasH - gl_FragCoord.y) / uDpr;
  vec3 col = scene(p);
  float best = 1e9; int k = -1; float shade = 0.;
  for (int i = 0; i < MAX; i++) {
    if (i >= uCount) break;
    vec2 h = uRects[i].zw * .5, c = uRects[i].xy + h;
    float r = min(uRadii[i], min(h.x, h.y));
    float d = sdBox(p - c, h, r);
    if (d < best) { best = d; k = i; }
    shade = max(shade, exp(-max(sdBox(p - c - vec2(0., 14.), h, r), 0.) / 22.) * step(0., d));
  }
  col *= 1. - uShadow * .6 * shade;
  if (k >= 0 && best < 1.) {
    vec2 h = uRects[k].zw * .5, c = uRects[k].xy + h;
    float r = min(uRadii[k], min(h.x, h.y));
    col = mix(col, glass(p, c, h, r, best), clamp(.5 - best, 0., 1.));
  }
  outColor = vec4(col, 1.);
}`;

  let warnedMax = false;
  // One shared stylesheet; each instance marks only its own elements, so one area falling back
  // never changes the glass of another area.
  let fbUsers = 0, fbSheet = null;
  const fbAcquire = () => { if (fbUsers++ === 0) { fbSheet = document.createElement('style'); fbSheet.setAttribute('data-liquid-glass-fallback', ''); fbSheet.textContent = `[data-lg-fallback]{${FALLBACK_CSS}}`; document.head.append(fbSheet); } };
  const fbRelease = () => { if (fbUsers > 0 && --fbUsers === 0) { fbSheet?.remove(); fbSheet = null; } };
  const warn = (...a) => { try { console.warn('[LiquidGlass]', ...a); } catch (_) {} };
  const mql = (q) => { try { return matchMedia(q); } catch (_) { return { matches: false, addEventListener() {}, removeEventListener() {} }; } };
  const reduceMotion = mql('(prefers-reduced-motion: reduce)');

  const clean = (o) => {
    const out = {};
    for (const k of Object.keys(o || {})) {
      const v = o[k];
      if (k in RANGES) { const n = Number(v); if (Number.isFinite(n)) out[k] = Math.min(RANGES[k][1], Math.max(RANGES[k][0], n)); else warn(`ignored ${k}: not a number`); }
      else if (k in DEFAULTS) out[k] = v;
    }
    return out;
  };

  let supportCache = null;
  const supported = () => {
    if (supportCache !== null) return supportCache;
    try { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); supportCache = !!g; g && g.getExtension('WEBGL_lose_context')?.loseContext(); }
    catch (_) { supportCache = false; }
    return supportCache;
  };

  const sameOrigin = (src) => { try { const u = new URL(src, location.href); return u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'file:' || u.origin === location.origin; } catch (_) { return true; } };

  const create = (target, options) => {
    if (target && typeof target === 'object' && !(target instanceof Element)) [target, options] = [null, target];
    let host = null;
    if (typeof target === 'string') { host = document.querySelector(target); if (!host) warn(`area "${target}" not found, covering the whole page instead`); }
    else if (target instanceof Element) host = target;
    const page = !host;
    const S = { ...DEFAULTS, ...clean(options) };
    const root = () => (typeof S.scope === 'string' ? document.querySelector(S.scope) : S.scope) || host || document.body;

    let destroyed = false, fallbackOn = false, errorFired = false;
    const saved = new Map();                 // element -> its inline styles before we touched them
    const hostSaved = host ? { position: host.style.position, isolation: host.style.isolation, overflow: host.style.overflow } : null;
    const pageSaved = page ? { html: document.documentElement.style.background, body: document.body.style.background } : null;

    const fail = (err) => {
      if (!errorFired) { errorFired = true; warn(err && err.message ? err.message : err); try { S.onError && S.onError(err instanceof Error ? err : new Error(String(err))); } catch (e) { warn('onError threw', e); } }
      showFallback();
    };
    const showFallback = () => {
      if (fallbackOn || destroyed) return; fallbackOn = true;
      canvas.style.display = 'none';
      restoreEls(); fbAcquire();
      els.forEach((el) => el.setAttribute('data-lg-fallback', ''));
      if (pageSaved) { document.documentElement.style.background = pageSaved.html; document.body.style.background = pageSaved.body; }
    };
    const hideFallback = () => { if (!fallbackOn) return; fallbackOn = false; els.forEach((el) => el.removeAttribute('data-lg-fallback')); fbRelease(); canvas.style.display = ''; mountBackground(); refresh(); };

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'liquid-glass-canvas';
    let gl = null;
    try { gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }); } catch (_) { gl = null; }

    const mountBackground = () => {
      if (page) { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; }
    };
    if (page) {
      Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '-1', pointerEvents: 'none' });
      document.body.prepend(canvas);
    } else {
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.style.isolation = 'isolate';
      if (!host.style.overflow) host.style.overflow = 'hidden';
      Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', zIndex: '-1', pointerEvents: 'none', borderRadius: 'inherit' });
      host.prepend(canvas);
    }

    let prog = null, U = {}, tex = null, buf = null;
    const initGL = () => {
      const compile = (type, src) => {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error('shader: ' + log); }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
      prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      gl.deleteShader(vs); gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link: ' + gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aLoc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
      U = {};
      ['uRes', 'uCanvasH', 'uDpr', 'uTime', 'uMode', 'uImg', 'uImgSize', 'uCount', 'uRects', 'uRadii', 'uBend', 'uRim', 'uDisp', 'uZoom', 'uSpec', 'uShadow', 'uLight'].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));
      gl.activeTexture(gl.TEXTURE0);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 9, 13, 255]));
      gl.uniform1i(U.uImg, 0);
      if (img) upload(img);
    };

    let img = null, imgW = 1, imgH = 1, imgToken = 0;
    let els = [], radii = new Map(), W = 0, H = 0, DPR = 1, raf = 0, visible = true, dirty = true, lastKey = '';
    const light = { x: 0, y: 0, set: false };
    const t0 = performance.now();

    // Scale huge photos down so they fit the GPU's texture limit (and keep memory sane).
    const upload = (source) => {
      if (!gl || gl.isContextLost()) return;
      let src = source, w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
      const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096, 4096);
      if (w > limit || h > limit) {
        const k = limit / Math.max(w, h), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        c.getContext('2d').drawImage(source, 0, 0, c.width, c.height); src = c; w = c.width; h = c.height;
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); // throws SecurityError if the image is cross-origin without CORS
      imgW = w; imgH = h; dirty = true;
    };
    const loadImage = (src) => {
      const token = ++imgToken; img = null;
      const im = new Image();
      if (!sameOrigin(src)) im.crossOrigin = 'anonymous'; // the image's server must allow this (most CDNs do)
      im.decoding = 'async';
      im.onload = () => {
        if (destroyed || token !== imgToken) return;
        try { img = im; upload(im); } catch (e) { img = null; fail(new Error(`background image can't be used by WebGL (${e.name || 'error'}): ${src}`)); }
      };
      im.onerror = () => { if (!destroyed && token === imgToken) fail(new Error(`background image failed to load: ${src}`)); };
      im.src = src;
    };

    const box = () => (page ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : host.getBoundingClientRect());
    const resize = () => {
      if (destroyed) return;
      const b = box();
      DPR = Math.min(window.devicePixelRatio || 1, S.maxDpr);
      W = b.width; H = b.height;
      const cw = Math.max(1, Math.round(W * DPR)), ch = Math.max(1, Math.round(H * DPR));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      gl && !gl.isContextLost() && gl.viewport(0, 0, canvas.width, canvas.height);
      measureRadii(); dirty = true; wake();
    };

    const radiusOf = (el, b) => { const cr = getComputedStyle(el).borderTopLeftRadius || '0'; return cr.endsWith('%') ? (parseFloat(cr) / 100) * Math.min(b.width, b.height) : parseFloat(cr) || 0; };
    const measureRadii = () => { radii = new Map(els.map((el) => [el, radiusOf(el, el.getBoundingClientRect())])); };
    const restoreEls = () => { saved.forEach((st, el) => { el.style.background = st.background; el.style.backdropFilter = st.bf; el.style.webkitBackdropFilter = st.wbf; }); saved.clear(); };
    const elRO = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { measureRadii(); dirty = true; wake(); }) : null;

    const refresh = () => {
      if (destroyed) return;
      const r = root();
      const next = r ? [...r.querySelectorAll(S.selector)] : [];
      if (next.length > MAX && !warnedMax) { warnedMax = true; warn(`${next.length} glass elements found; only the first ${MAX} on screen are drawn`); }
      // forget elements that went away
      saved.forEach((st, el) => { if (!next.includes(el)) { el.style.background = st.background; el.style.backdropFilter = st.bf; el.style.webkitBackdropFilter = st.wbf; saved.delete(el); elRO?.unobserve(el); } });
      els.forEach((el) => { if (!next.includes(el)) el.removeAttribute('data-lg-fallback'); });
      els = next;
      if (fallbackOn) els.forEach((el) => el.setAttribute('data-lg-fallback', ''));
      else els.forEach((el) => {
        if (!saved.has(el)) { saved.set(el, { background: el.style.background, bf: el.style.backdropFilter, wbf: el.style.webkitBackdropFilter }); elRO?.observe(el); }
        el.style.background = 'transparent'; el.style.backdropFilter = 'none'; el.style.webkitBackdropFilter = 'none';
      });
      measureRadii(); dirty = true; wake();
    };

    const shown = (el, b) => {
      if (!b.width || !b.height) return false;
      if (typeof el.checkVisibility === 'function') return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      return true;
    };

    const frame = (now) => {
      raf = 0;
      if (destroyed || fallbackOn || !gl || gl.isContextLost() || !visible || document.hidden) return;
      const origin = box();
      const rects = [], rad = [];
      for (const el of els) {
        if (rad.length >= MAX) break;
        if (!el.isConnected) continue;
        const b = el.getBoundingClientRect();
        if (!shown(el, b)) continue;
        const x = b.left - origin.left, y = b.top - origin.top;
        if (y + b.height < -60 || y > H + 60 || x + b.width < -60 || x > W + 60) continue;
        rects.push(x, y, b.width, b.height);
        rad.push(radii.has(el) ? radii.get(el) : radiusOf(el, b));
      }
      const animated = S.background in BUILT_IN && !reduceMotion.matches;
      const lx = S.light === 'pointer' && light.set ? light.x : W * 0.3, ly = S.light === 'pointer' && light.set ? light.y : H * 0.2;
      const key = rects.map(Math.round).join(',') + '|' + Math.round(lx) + ',' + Math.round(ly) + '|' + W + 'x' + H;
      if (animated || dirty || key !== lastKey) {
        lastKey = key; dirty = false;
        const n = rad.length;
        while (rects.length < MAX * 4) rects.push(0, 0, 0, 0);
        while (rad.length < MAX) rad.push(0);
        const mode = S.background in BUILT_IN ? BUILT_IN[S.background] : img ? 2 : 0;
        gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uCanvasH, canvas.height); gl.uniform1f(U.uDpr, DPR);
        gl.uniform1f(U.uTime, reduceMotion.matches ? 4 : (now - t0) / 1000);
        gl.uniform1i(U.uMode, mode); gl.uniform2f(U.uImgSize, imgW, imgH);
        gl.uniform1i(U.uCount, n); gl.uniform4fv(U.uRects, rects); gl.uniform1fv(U.uRadii, rad);
        gl.uniform1f(U.uBend, S.bend); gl.uniform1f(U.uRim, S.rim); gl.uniform1f(U.uDisp, S.rainbow); gl.uniform1f(U.uZoom, S.zoom);
        gl.uniform1f(U.uSpec, S.shine); gl.uniform1f(U.uShadow, S.shadow); gl.uniform2f(U.uLight, lx, ly);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      // keep going while something animates; otherwise sleep until an event wakes us
      if (animated || els.length) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && !destroyed && !fallbackOn && visible && !document.hidden) raf = requestAnimationFrame(frame); };

    const onPointer = (e) => { if (S.light !== 'pointer') return; const b = box(); light.x = e.clientX - b.left; light.y = e.clientY - b.top; light.set = true; wake(); };
    const onVis = () => { dirty = true; wake(); };
    const onMotion = () => { dirty = true; wake(); };
    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; };
    const onRestored = () => { try { initGL(); resize(); dirty = true; wake(); } catch (e) { fail(e); } };

    // ---- start ----
    if (!gl) {
      const api = { supported: false, canvas, set(next) { Object.assign(S, clean(next)); refresh(); }, refresh, destroy() { if (destroyed) return; destroyed = true; els.forEach((el) => el.removeAttribute('data-lg-fallback')); if (fallbackOn) fbRelease(); canvas.remove(); if (hostSaved) Object.assign(host.style, hostSaved); } };
      refresh(); fail(new Error('WebGL2 is not available'));
      return api;
    }
    try { initGL(); } catch (e) { fail(e); }
    mountBackground();

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(page ? document.documentElement : host);
    addEventListener('resize', resize, { passive: true });
    addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    reduceMotion.addEventListener?.('change', onMotion);
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);
    const io = !page && typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; wake(); }, { rootMargin: '100px' }) : null;
    io?.observe(host);
    let mo = null, moT = 0;
    if (S.autoRefresh && typeof MutationObserver === 'function') {
      mo = new MutationObserver(() => { clearTimeout(moT); moT = setTimeout(refresh, 60); });
      const r = root(); r && mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-glass'] });
    }

    if (!(S.background in BUILT_IN)) loadImage(S.background);
    resize();
    refresh();

    return {
      get supported() { return !fallbackOn && !destroyed; },
      canvas,
      set(next) {
        if (destroyed || !next) return;
        const prevBg = S.background, prevSel = S.selector, prevDpr = S.maxDpr;
        Object.assign(S, clean(next));
        if (S.background !== prevBg) { errorFired = false; if (S.background in BUILT_IN) { img = null; imgToken++; hideFallback(); } else { hideFallback(); loadImage(S.background); } }
        if (S.selector !== prevSel || 'scope' in next) refresh();
        if (S.maxDpr !== prevDpr) resize();
        dirty = true; wake();
      },
      refresh,
      destroy() {
        if (destroyed) return; destroyed = true;
        cancelAnimationFrame(raf); raf = 0; clearTimeout(moT);
        ro?.disconnect(); io?.disconnect(); mo?.disconnect(); elRO?.disconnect();
        removeEventListener('resize', resize); removeEventListener('pointermove', onPointer);
        document.removeEventListener('visibilitychange', onVis); reduceMotion.removeEventListener?.('change', onMotion);
        canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
        restoreEls(); els.forEach((el) => el.removeAttribute('data-lg-fallback')); if (fallbackOn) fbRelease();
        if (pageSaved) { document.documentElement.style.background = pageSaved.html; document.body.style.background = pageSaved.body; }
        if (hostSaved) Object.assign(host.style, hostSaved);
        try { gl && !gl.isContextLost() && (gl.deleteProgram(prog), gl.deleteBuffer(buf), gl.deleteTexture(tex)); gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch (_) {}
        canvas.remove();
      },
    };
  };

  let pageGlass = null;
  const api = {
    version: '2.1.0',
    create,
    supported,
    init: (options) => { pageGlass?.destroy(); return (pageGlass = create(null, options)); },
    set: (o) => pageGlass?.set(o),
    refresh: () => pageGlass?.refresh(),
    destroy: () => { pageGlass?.destroy(); pageGlass = null; },
  };
  window.LiquidGlass = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})();
