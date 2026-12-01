// QOS 1.3 laptop desktop: icons. Only runs when linuxMode() is true.
// Real Linux program icons always have a letter under them, so a slow or missing icon file never leaves a blank tile.
function d13icons() {
  const LG = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const BG = f => `<rect x="-10" y="-10" width="44" height="44" fill="${f}"/>`;
  // Browser (Chromium underneath): an original globe, not any company's logo
  G.app_web = `<g stroke="none"><defs>${LG('b13a', '#3fd0ff', '#1257e6')}${LG('b13b', '#ffffff', '#dfe9ff')}</defs>${BG('url(#b13a)')}
    <rect x="-10" y="-10" width="44" height="20" fill="#fff" opacity=".14"/>
    <circle cx="12" cy="12" r="10.6" fill="url(#b13b)"/>
    <g fill="none" stroke="#1d6ef0" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="10.6"/><ellipse cx="12" cy="12" rx="4.6" ry="10.6"/><path d="M1.6 12h20.8M3.4 6.6h17.2M3.4 17.4h17.2"/></g>
    <path d="M-4 18.5C3 10 14 4.5 27.5 4" fill="none" stroke="#ff9f0a" stroke-width="2.4" stroke-linecap="round"/><circle cx="27.5" cy="4" r="2.2" fill="#ff9f0a"/></g>`;
  // code editor (VSCodium): brackets, no trademark shapes
  G.app_codium = `<g stroke="none"><defs>${LG('c13a', '#2b3f66', '#0f1729')}${LG('c13b', '#5ee7ff', '#2f7bff')}</defs>${BG('url(#c13a)')}
    <rect x="-10" y="-10" width="44" height="18" fill="#fff" opacity=".07"/>
    <path d="M7.4 6.2 1.6 12l5.8 5.8M16.6 6.2l5.8 5.8-5.8 5.8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M13.6 3.6 10.4 20.4" stroke="url(#c13b)" stroke-width="2.6" stroke-linecap="round"/></g>`;
  if (APPS.vscodium) APPS.vscodium.icon = 'app_codium';
  const fix = () => (L12.apps || []).forEach(a => { const id = l12id(a.id), A = APPS[id]; if (!A) return; const gk = 'lxi_' + id;
    const nm = esc((A.name || a.name || '?').trim().slice(0, 1).toUpperCase());
    const letter = `<text x="12" y="17.6" text-anchor="middle" font-size="15" font-weight="700" font-family="Inter,system-ui,sans-serif" fill="${a.icon ? '#8e8e96' : '#fff'}">${nm}</text>`;
    if (a.icon) { G[gk] = `<g stroke="none"><defs>${LG('l13w', '#ffffff', '#ececf1')}</defs>${BG('url(#l13w)')}${letter}<image href="${esc(a.icon)}" x="-3.5" y="-3.5" width="31" height="31" preserveAspectRatio="xMidYMid meet"/></g>`; }
    else { const m = L12_META[a.category] || L12_META.Tools; G[gk] = `<g stroke="none"><defs>${LG('l13c' + id.length, m[1], '#1c1c1e')}</defs>${BG('url(#l13c' + id.length + ')')}${letter}</g>`; }
    A.icon = gk; });
  fix(); const _reg = l12register; l12register = function (list) { _reg(list); fix(); if (D13.on) { d13dock(); } };
}
{ const _lmi = linuxMode; linuxMode = function (p) { _lmi(p); try { d13icons(); } catch (e) { console.error('d13icons', e); } }; }
