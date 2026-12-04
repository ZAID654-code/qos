import math, sys, io
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]; S = 260
def moon(size, glow, alpha):
    big = size * 4
    im = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    # QOS mark, same geometry as qos-mark.svg (viewBox 64)
    m = Image.new('L', (big, big), 0); d = ImageDraw.Draw(m); k = big / 64 * 0.7; ox = oy = big * 0.15
    def P(x, y): return (ox + x * k, oy + y * k)
    # crescent: big circle minus offset circle
    d.ellipse([P(14 - 0, 8)[0] - 0, P(0, 8)[1], P(62, 56)[0], P(0, 56)[1]], fill=255)
    cut = Image.new('L', (big, big), 0); dc = ImageDraw.Draw(cut)
    dc.ellipse([P(26, 4)[0], P(0, 4)[1], P(66, 4)[0], P(0, 44)[1]], fill=255)
    m = Image.composite(Image.new('L', (big, big), 0), m, cut)
    star = [P(44, 20), P(46.4, 26.6), P(53, 29), P(46.4, 31.4), P(44, 38), P(41.6, 31.4), P(35, 29), P(41.6, 26.6)]
    ImageDraw.Draw(m).polygon(star, fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    g = m.filter(ImageFilter.GaussianBlur(size * 0.09))
    halo = Image.new('RGBA', (size, size), (120, 170, 255, 0)); halo.putalpha(g.point(lambda v: int(v * glow)))
    core = Image.new('RGBA', (size, size), (255, 255, 255, 0)); core.putalpha(m.point(lambda v: int(v * alpha)))
    out_im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); out_im.alpha_composite(halo); out_im.alpha_composite(core)
    return out_im
N = 36
for i in range(N):
    t = (math.sin(i / N * 2 * math.pi - math.pi / 2) + 1) / 2   # 0..1..0
    moon(S, 0.35 + 0.55 * t, 0.82 + 0.18 * t).save(f'{out}/throbber-{i + 1:04d}.png')
moon(S, 0.6, 1.0).save(f'{out}/animation-0001.png')
