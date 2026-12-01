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
