# QOS 3 icon set (c) 2026 Zaid. One shape, one light, one glyph style.
import os, sys
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
def icon(name, c1, c2, glyph, dark=False):
    g = '#0b1020' if dark else '#ffffff'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
<defs>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".28"/></filter>
<filter id="d" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity=".22"/></filter>
</defs>
<g filter="url(#d)"><path d="M64 6c38 0 50 2 54 6s6 16 6 52-2 48-6 52-16 6-54 6-48-2-52-6-6-16-6-52 2-48 6-52S26 6 64 6z" fill="url(#b)"/></g>
<path d="M64 6c38 0 50 2 54 6s6 16 6 52H6c0-36 2-48 6-52S26 6 64 6z" fill="url(#h)"/>
<path d="M64 6.8c37.6 0 49.4 2 53.4 6s5.8 15.7 5.8 51.2" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
<g filter="url(#s)" fill="none" stroke="{g}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">{glyph.replace('FILL', g)}</g>
</svg>'''
    open(os.path.join(OUT, name + '.svg'), 'w').write(svg)

G = {
 'files':   ('#5ac8fa', '#1e6bff', '<path d="M30 44h22l8 8h38v34a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="FILL" stroke="none"/><path d="M30 60h68" stroke="#1e6bff" stroke-opacity=".45" stroke-width="4"/>'),
 'web':     ('#4facfe', '#2563eb', '<circle cx="64" cy="64" r="30"/><path d="M34 64h60M64 34c-12 14-12 46 0 60M64 34c12 14 12 46 0 60" stroke-width="5"/>'),
 'terminal':('#3b3f4a', '#111318', '<path d="M38 48l16 16-16 16"/><path d="M62 82h28"/>'),
 'notes':   ('#ffe27a', '#ffb800', '<path d="M40 44h48M40 62h48M40 80h30" stroke="#5b4300" stroke-width="6"/>', False),
 'store':   ('#6ee7f9', '#3b82f6', '<path d="M38 52h52l-4 40H42z" fill="FILL" stroke="none"/><path d="M50 52v-6a14 14 0 0 1 28 0v6" stroke-width="6"/><path d="M56 70l8 8 10-12" stroke="#2f6fe8" stroke-width="6"/>'),
 'weather': ('#60b4ff', '#2b6fe8', '<circle cx="52" cy="54" r="13" fill="#ffd34d" stroke="none"/><path d="M44 92h40a14 14 0 0 0 0-28 20 20 0 0 0-38 6 11 11 0 0 0-2 22z" fill="FILL" stroke="none"/>'),
 'calendar':('#ffffff', '#e9edf5', '<rect x="30" y="34" width="68" height="62" rx="12" fill="none" stroke="#ff3b5c" stroke-width="0"/><path d="M30 46a12 12 0 0 1 12-12h44a12 12 0 0 1 12 12v6H30z" fill="#ff3b5c" stroke="none"/><text x="64" y="90" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="38" fill="#1d2433" stroke="none">17</text>'),
 'photos':  ('#ff9a62', '#ff3d77', '<circle cx="50" cy="48" r="8" fill="FILL" stroke="none"/><path d="M30 90l22-26 14 16 10-10 22 20z" fill="FILL" stroke="none"/>'),
 'music':   ('#ff6a88', '#ff2d55', '<path d="M54 84V40l34-8v44"/><circle cx="46" cy="84" r="9" fill="FILL" stroke="none"/><circle cx="80" cy="76" r="9" fill="FILL" stroke="none"/>'),
 'activity':('#2a2f3a', '#0d0f14', '<path d="M26 66h18l8-20 14 40 10-28 6 8h20" stroke="#36e28a"/>'),
 'control': ('#8e9bff', '#5b4bff', '<rect x="32" y="40" width="64" height="20" rx="10" stroke-width="5"/><circle cx="84" cy="50" r="7" fill="FILL" stroke="none"/><rect x="32" y="70" width="64" height="20" rx="10" fill="FILL" stroke="none"/><circle cx="44" cy="80" r="7" fill="#5b4bff" stroke="none"/>'),
 'settings':('#9aa3b2', '#5d6574', '<circle cx="64" cy="64" r="26" stroke-width="12" stroke-dasharray="8.2 5.4"/><circle cx="64" cy="64" r="16" stroke-width="6"/><circle cx="64" cy="64" r="5" fill="FILL" stroke="none"/>'),
 'launchpad':('#7b8cff', '#c56cff', ''.join(f'<rect x="{x}" y="{y}" width="16" height="16" rx="5" fill="FILL" stroke="none"/>' for y in (36,56,76) for x in (36,56,76))),
 'clock':   ('#2a2f3a', '#0d0f14', '<circle cx="64" cy="64" r="32" fill="FILL" stroke="none"/><path d="M64 44v20l14 8" stroke="#111318" stroke-width="5"/><circle cx="64" cy="64" r="3.5" fill="#ff9500" stroke="none"/>'),
 'calculator':('#5b6170', '#2a2e38', '<path d="M42 46h16M50 38v16M70 46h16M42 82l14-14M42 68l14 14M70 76h16M70 84h16" stroke-width="5.5"/>'),
 'paint':   ('#ffd166', '#ef476f', '<path d="M82 34L50 74" stroke-width="9"/><path d="M48 76c-8 0-14 6-14 14 0 4-2 6-6 6 10 6 26 2 28-10z" fill="FILL" stroke="none"/>'),
 'backup':  ('#34d399', '#0ea5e9', '<path d="M88 58a25 25 0 1 0-6 22"/><path d="M90 42v18H72"/>'),
 'shortcuts':('#c3cad8', '#8b94a7', '<rect x="28" y="44" width="72" height="42" rx="9" stroke="#1d2433" stroke-width="5"/><path d="M40 58h2M52 58h2M64 58h2M76 58h2M88 58h2M46 72h36" stroke="#1d2433" stroke-width="6"/>', True),
 'qos':     ('#60a5fa', '#a855f7', '<circle cx="62" cy="62" r="24" stroke-width="10"/><path d="M76 76l16 16" stroke-width="10"/>'),
 'phone':   ('#4ade80', '#16a34a', '<rect x="46" y="30" width="36" height="68" rx="9" stroke-width="5.5"/><path d="M60 88h8"/>'),
 'install': ('#60a5fa', '#2563eb', '<path d="M64 32v40M48 58l16 16 16-16"/><path d="M36 84v8h56v-8"/>'),
}
for k, v in G.items(): icon(k, v[0], v[1], v[2], len(v) > 3 and v[3])
