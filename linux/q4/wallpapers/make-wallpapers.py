import math, sys
from PIL import Image, ImageDraw, ImageFilter
W, H = 2560, 1600

def grad(c1, c2):
    im = Image.new('RGB', (W, H)); px = im.load()
    for y in range(H):
        for x in range(0, W, 1):
            pass
    # diagonal gradient via resize trick (fast)
    g = Image.new('RGB', (2, 2)); g.putpixel((0, 0), c1); g.putpixel((1, 1), c2)
    mid = tuple((a + b) // 2 for a, b in zip(c1, c2)); g.putpixel((1, 0), mid); g.putpixel((0, 1), mid)
    return g.resize((W, H), Image.BICUBIC)

def blob(im, cx, cy, rx, ry, color, blur, alpha=255):
    # colour layer is solid; only the alpha mask is blurred -> clean glow, no dark halo
    mask = Image.new('L', (W, H), 0); d = ImageDraw.Draw(mask)
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=alpha)
    mask = mask.filter(ImageFilter.GaussianBlur(blur))
    layer = Image.new('RGBA', (W, H), color + (0,)); layer.putalpha(mask)
    im.alpha_composite(layer)

def arcs(im, specs, color=(255, 255, 255), a=150):
    layer = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for (cx, cy, r, w) in specs:
        d.ellipse([2 * (cx - r), 2 * (cy - r), 2 * (cx + r), 2 * (cy + r)], outline=color + (a,), width=w * 2)
    im.alpha_composite(layer.resize((W, H), Image.LANCZOS))

def stars(im, n, seed=7):
    import random; random.seed(seed)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for _ in range(n):
        x, y = random.randrange(W), random.randrange(int(H * 0.75)); r = random.choice([1, 1, 1, 2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, random.randrange(90, 220)))
    im.alpha_composite(layer)

out = sys.argv[1]
# dawn: peach -> pale blue, coral sun top-right
im = grad((255, 226, 210), (196, 216, 248)).convert('RGBA')
blob(im, 2240, 330, 470, 330, (255, 140, 110), 70)
arcs(im, [(3400, -900, 2700, 3), (3300, -700, 2750, 2)])
im.convert('RGB').save(out + '/qos-dawn.jpg', quality=92)
# dusk: lilac -> indigo, violet blob
im = grad((214, 196, 245), (92, 86, 170)).convert('RGBA')
blob(im, 2240, 330, 470, 330, (150, 90, 235), 70)
arcs(im, [(3400, -900, 2700, 3), (3300, -700, 2750, 2)], a=120)
im.convert('RGB').save(out + '/qos-dusk.jpg', quality=92)
# midnight: navy, blue glow, stars
im = grad((22, 34, 72), (6, 10, 26)).convert('RGBA')
stars(im, 420)
blob(im, 2240, 330, 470, 330, (40, 110, 255), 90, 230)
arcs(im, [(3400, -900, 2700, 3), (3300, -700, 2750, 2)], a=70)
im.convert('RGB').save(out + '/qos-midnight.jpg', quality=92)
