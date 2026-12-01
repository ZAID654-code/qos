// QOS 1.3 laptop desktop: real WebGL liquid glass on the dock (liquid-glass-webgl.js, MIT-style kit by DivveFlow).
// The canvas paints the wallpaper itself so the dock can bend it. Off in Speed Mode, without WebGL2,
// for gradient wallpapers, or if anything fails: then the dock keeps its CSS frosted glass.
function d13wallURL() { const p = document.createElement('div'); p.style.background = WALLS[S.wall] || ''; p.style.display = 'none'; document.body.append(p);
  const bi = getComputedStyle(p).backgroundImage; p.remove(); const m = /^url\("?([^")]+)"?\)$/.exec(bi || ''); return m ? m[1] : null; }
function d13glassOff() { if (D13.lg) { try { D13.lg.destroy(); } catch (_) {} D13.lg = null; } document.documentElement.classList.remove('lg13'); }
function d13glass() { if (!D13.on || !window.LiquidGlass) return;
  const url = d13wallURL(), home = $('#home');
  if (S.lite || S.lglass === false || !url || !home || !LiquidGlass.supported()) return d13glassOff();
  if (D13.lg && D13.lg.canvas && !home.contains(D13.lg.canvas)) d13glassOff();   // home was rebuilt
  document.documentElement.classList.add('lg13');
  if (D13.lg) { if (D13.lgUrl !== url) { D13.lgUrl = url; D13.lg.set({ background: url }); } return; }
  D13.lgUrl = url;
  D13.lg = LiquidGlass.create(home, { background: url, scope: osEl, selector: '#dk13', autoRefresh: false, bend: 1.6, rim: 30, rainbow: 0.18, zoom: 1.04, shine: 0.85, shadow: 0.35, maxDpr: 1.25,
    onError: e => { console.warn('QOS glass off:', e.message); setTimeout(d13glassOff, 0); } });
  if (!D13.lg.supported) d13glassOff(); }
{ const _lmg = linuxMode; linuxMode = function (p) { _lmg(p); try {
    const _bh = buildHome; buildHome = function () { d13glassOff(); _bh(); d13glass(); };
    const _al = applyLite; applyLite = function () { _al(); d13glass(); };
    const home = $('#home'); if (home) { let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(d13glass, 80); }).observe(home, { attributes: true, attributeFilter: ['style'] }); }
    d13glass(); } catch (e) { console.error('d13glass', e); } }; }
