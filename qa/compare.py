# Сравнение с образцом на 1440: слева модуль Behance, справа те же блоки нашей страницы.
# Запуск после qa/check.mjs:  python3 qa/compare.py   (границы секций берутся из qa/shots/sections_1440.json)
import json, os
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 20)
Q = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(Q, '..', 'design'); OUT = os.path.join(Q, 'compare')
os.makedirs(OUT, exist_ok=True)
full = Image.open(os.path.join(Q, 'shots', 'full_1440.png')).convert('RGB')
sec = json.load(open(os.path.join(Q, 'shots', 'sections_1440.json')))
H = full.height
def span(a, b): return (0 if a == 'top' else sec[a], H if b == 'end' else sec[b])
pairs = [
    ('01_hero', 'design_02.png', span('top', 'cmp')),
    ('02_pains_solution', 'design_03.png', span('cmp', 'inside')),
    ('03_inside_route_nums', 'design_04.png', span('inside', 'who')),
    ('04_who_quotes_faq', 'design_05.png', span('who', 'end')),
]
W = 900
for name, dfile, (y0, y1) in pairs:
    d = Image.open(os.path.join(D, dfile)).convert('RGB'); d = d.resize((W, round(d.height * W / d.width)))
    o = full.crop((0, y0, full.width, y1)); o = o.resize((W, round(o.height * W / o.width)))
    h = max(d.height, o.height) + 50
    c = Image.new('RGB', (W * 2 + 30, h), (255, 255, 255)); dr = ImageDraw.Draw(c)
    dr.text((10, 15), 'Образец (Behance)', fill=(120, 120, 120), font=F); dr.text((W + 40, 15), 'Наша страница 1440', fill=(120, 120, 120), font=F)
    c.paste(d, (0, 50)); c.paste(o, (W + 30, 50))
    c.save(os.path.join(OUT, name + '.jpg'), quality=82)
    print(name, c.size)
