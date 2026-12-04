import sys, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H = 2560, 1600
out = sys.argv[1]
# deep navy vertical gradient
bg = Image.new('RGB', (1, 2)); bg.putpixel((0, 0), (8, 14, 34)); bg.putpixel((0, 1), (3, 6, 16))
im = bg.resize((W, H), Image.BICUBIC).convert('RGBA')
cx, cy, R = int(W * 0.52), int(H * 0.47), 560
def radial(color_in, color_out, cx, cy, r, size=(W, H)):
    # sphere shading: bright upper-left rim, deep lower-right
    g = Image.new('RGBA', size, (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    steps = 140
    for i in range(steps, 0, -1):
        t = i / steps
        col = tuple(int(color_out[k] + (color_in[k] - color_out[k]) * (1 - t) ** 1.4) for k in range(3))
        rr = r * t
        ox, oy = -r * 0.28 * (1 - t), -r * 0.30 * (1 - t)
        d.ellipse([cx + ox - rr, cy + oy - rr, cx + ox + rr, cy + oy + rr], fill=col + (255,))
    return g
# outer glow
glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).ellipse([cx - R - 40, cy - R - 40, cx + R + 40, cy + R + 40], fill=200)
glow = glow.filter(ImageFilter.GaussianBlur(120))
gl = Image.new('RGBA', (W, H), (40, 120, 255, 0)); gl.putalpha(glow); im.alpha_composite(gl)
# sphere body
sphere = radial((175, 228, 255), (14, 70, 210), cx, cy, R)
mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).ellipse([cx - R, cy - R, cx + R, cy + R], fill=255)
sphere.putalpha(mask); im.alpha_composite(sphere)
# crescent shadow sweeping across (night side)
sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse([cx - R + 260, cy - R + 120, cx + R + 420, cy + R + 300], fill=165)
sh = ImageChops.multiply(sh.filter(ImageFilter.GaussianBlur(110)), mask)
shade = Image.new('RGBA', (W, H), (2, 6, 22, 0)); shade.putalpha(sh); im.alpha_composite(shade)
# thin light ring (atmosphere) on the lit edge
ring = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(ring)
dr.ellipse([2 * (cx - R - 6), 2 * (cy - R - 6), 2 * (cx + R + 6), 2 * (cy + R + 6)], outline=230, width=10)
ring = ring.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))
lit = Image.new('L', (W, H), 0); ImageDraw.Draw(lit).ellipse([cx - R - 300, cy - R - 300, cx + R - 200, cy + R - 150], fill=255)
lit = lit.filter(ImageFilter.GaussianBlur(160)); ring = ImageChops.multiply(ring, lit)
rl = Image.new('RGBA', (W, H), (170, 220, 255, 0)); rl.putalpha(ring); im.alpha_composite(rl)
# sweeping light band behind the sphere
band = Image.new('L', (W * 2, H * 2), 0); db = ImageDraw.Draw(band)
for k, (w_, a) in enumerate(((60, 70), (16, 170))):
    db.arc([2 * (cx - 1700), 2 * (cy - 2600), 2 * (cx + 900), 2 * (cy + 380)], 20, 160, fill=a, width=w_)
band = band.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6))
band = ImageChops.multiply(band, Image.eval(mask, lambda v: 255 - v))
bl = Image.new('RGBA', (W, H), (90, 160, 255, 0)); bl.putalpha(band); im.alpha_composite(bl)
# a few faint stars
import random; random.seed(3); st = ImageDraw.Draw(im)
for _ in range(160):
    x, y = random.randrange(W), random.randrange(H)
    if (x - cx) ** 2 + (y - cy) ** 2 < (R + 120) ** 2: continue
    a = random.randrange(40, 150); r = random.choice([1, 1, 2]); st.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, a))
im.convert('RGB').save(out + '/qos-orbit.jpg', quality=93)
