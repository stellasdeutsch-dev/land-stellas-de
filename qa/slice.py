# Нарезка полностраничного скриншота на куски для просмотра: python3 qa/slice.py qa/shots/full_1440.png 1800
import sys, os
from PIL import Image
f, step = sys.argv[1], int(sys.argv[2]); im = Image.open(f)
d = '/private/tmp/claude-501/s/453738533958/scratchpad/sl'; os.makedirs(d, exist_ok=True)
n = os.path.basename(f)[:-4]
for i, y in enumerate(range(0, im.height, step)):
    c = im.crop((0, y, im.width, min(im.height, y + step)))
    if im.width < 500: pass
    c.save(f'{d}/{n}_{i:02d}.png')
print(i + 1)
