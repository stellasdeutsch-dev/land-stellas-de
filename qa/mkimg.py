# Картинки сайта: python3 qa/mkimg.py
# Источники: снимки Notion из ~/Downloads/project3/assets/, кадры стока и сгенерированные фоны в qa/raw/.
# Пишет webp в gh/assets/img/ (каждый до 250 КБ).
import os, subprocess, colorsys
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(H)
RAW = os.path.join(H, 'raw'); OUT = os.path.join(P, 'gh/assets/img'); os.makedirs(OUT, exist_ok=True)
SRC = os.path.expanduser('~/Downloads/project3/assets/')
TMP = os.path.join(H, 'raw', 'tmp'); os.makedirs(TMP, exist_ok=True)

def webp(im, name, width=None, q=80, alpha=False):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    tmp = os.path.join(TMP, name + '.png'); im.save(tmp)
    out = os.path.join(OUT, name + '.webp')
    while True:
        args = ['cwebp', '-quiet', '-q', str(q)] + (['-alpha_q', '90'] if alpha else []) + [tmp, '-o', out]
        subprocess.run(args, check=True)
        if os.path.getsize(out) <= 250_000 or q <= 50: break
        q -= 6
    print(f'{name}.webp {im.width}x{im.height} {os.path.getsize(out)//1024} KB')

# 1. Снимки Notion: убрать рамку окна, вкладки и верхнюю панель Notion
SHOTS = {
    'shot-a0-main': 'Screenshot 2026-06-12 at 09.58.33.png',
    'shot-b1-main': 'Screenshot 2026-06-14 at 21.37.48.png',
    'shot-lexika-hospital': 'Screenshot 2026-06-12 at 10.01.04.png',
    'shot-lexika-work': 'Screenshot 2026-06-12 at 10.01.09.png',
    'shot-lexika-law': 'Screenshot 2026-06-12 at 10.01.17.png',
    'shot-lexika-b': 'Screenshot 2026-06-14 at 21.37.27.png',
    'shot-grammar': 'Screenshot 2026-06-12 at 09.59.21.png',
    'shot-cases': 'Screenshot 2026-06-12 at 10.00.45.png',
    'shot-srs': 'Screenshot 2026-06-12 at 09.59.11.png',
    'shot-habits': 'Screenshot 2026-06-12 at 09.59.04.png',
    'shot-wheel': 'Screenshot 2026-06-12 at 09.58.54.png',
    'shot-progress': 'Screenshot 2026-06-12 at 10.00.57.png',
}
crops = {}
for name, f in SHOTS.items():
    im = Image.open(SRC + f).convert('RGBA')
    a = im.split()[3].point(lambda v: 255 if v > 250 else 0)
    x0, y0, x1, y1 = a.getbbox()
    im = im.crop((x0 + 4, y0 + 166, x1 - 4, y1 - 34)).convert('RGB')
    crops[name] = im
    webp(im, name, 1400)

# 2. (кружки блока с цифрами нарисованы иконками в app.js)
def circ(name, src, box, size=320):
    im = crops[src]; W, Hh = im.size
    c = im.crop(tuple(int(v * (W if i % 2 == 0 else Hh)) for i, v in enumerate(box)))
    s = min(c.size); c = c.crop(((c.width - s) // 2, (c.height - s) // 2, (c.width - s) // 2 + s, (c.height - s) // 2 + s))
    webp(c.resize((size, size), Image.LANCZOS), name)

# 3. Фон первого экрана (сгенерирован, ElevenLabs gpt-image-2.5-sunburst)
bg = Image.open(os.path.join(RAW, 'hero_bg.png')).convert('RGB')
top = bg.crop((0, 0, bg.width, 470)).filter(ImageFilter.GaussianBlur(6))
bg.paste(top, (0, 0))
webp(bg.resize((1920, 1080), Image.LANCZOS), 'bg-hero', q=78)
webp(bg.resize((900, 506), Image.LANCZOS), 'bg-hero-m', q=78)

# 4. Предметы (вырезаны скилом cutout из листа qa/raw/decor.png)
for n in ['vase', 'feathers', 'palm', 'rose', 'petals', 'gerberas', 'sprig']:
    webp(Image.open(os.path.join(RAW, n + '.png')), 'deco-' + n, alpha=True)
f = Image.open(os.path.join(RAW, 'feathers.png')); webp(f.crop((0, f.height // 2 - 20, f.width, f.height)), 'deco-feather', alpha=True)

# 5. Люди со стока (Pexels, Mixkit): вырезки и кружки
sol = Image.open(os.path.join(RAW, 'clean_solution.png')).convert('RGBA')
px = sol.load()
for y in range(330, 640):
    for x in range(0, 270):
        r, g, b, al = px[x, y]
        if al == 0: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if (s < 0.22 and v > 0.55) or x < 14: px[x, y] = (r, g, b, 0)
for y in range(330, 700):  # остатки кровати слева от плеча, снизу срез наискосок
    for x in range(0, 80 if y < 560 else max(0, round(80 * (700 - y) / 140))):
        px[x, y] = px[x, y][:3] + (0,)
for y in range(358, 404):  # кусок стены над плечом
    for x in range(205, 244):
        px[x, y] = px[x, y][:3] + (0,)
for y in range(358, 404):  # светлые остатки стены у волос
    for x in range(244, 272):
        r, g, b, al = px[x, y]
        if al and colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[2] > 0.45: px[x, y] = (r, g, b, 0)
for y in range(400, 480):  # серо-голубая полоска между плечом и волосами
    for x in range(225, 262):
        r, g, b, al = px[x, y]
        h, sat, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if al and sat < 0.25 and v > 0.5: px[x, y] = (r, g, b, 0)
for y in range(385, 415):
    for x in range(150, 250):
        r, g, b, al = px[x, y]
        if al and colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[1] < 0.3: px[x, y] = (r, g, b, 0)
webp(sol, 'person-solution', 700, alpha=True)
webp(Image.open(os.path.join(RAW, 'clean_pains.png')), 'person-pains', 700, alpha=True)
def face(name, f, box, size=360):
    im = Image.open(os.path.join(RAW, f)).convert('RGB'); W, Hh = im.size
    c = im.crop(tuple(int(v * (W if i % 2 == 0 else Hh)) for i, v in enumerate(box)))
    s = min(c.size); c = c.crop(((c.width - s) // 2, 0, (c.width - s) // 2 + s, s))
    webp(c.resize((size, size), Image.LANCZOS), name)
face('round-route', 'full_route.jpg', (0.12, 0.0, 0.80, 1.0), 640)
face('round-who1', 'full_who1.jpg', (0.45, 0.02, 0.78, 0.62))
face('round-who2', 'full_who2.jpg', (0.0, 0.18, 1.0, 0.70))
face('round-who3', 'full_who3.jpg', (0.05, 0.36, 0.95, 0.80))
face('round-who4', 'full_who4.jpg', (0.05, 0.35, 0.95, 0.80))

# 6. Размеры для width/height в разметке
with open(os.path.join(H, 'img-sizes.txt'), 'w') as fh:
    for f in sorted(os.listdir(OUT)):
        if f.endswith('.webp'):
            w, h = Image.open(os.path.join(OUT, f)).size; fh.write(f'{f[:-5]} {w} {h}\n')
