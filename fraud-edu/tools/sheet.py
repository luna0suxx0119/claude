# 스틸 PNG들을 2×2(각 960×540) 시트로 묶기 + 시각 라벨
import sys, glob, os, re
from PIL import Image, ImageDraw, ImageFont
src, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv)>3 else 2
files = sorted(glob.glob(os.path.join(src,'*.png')))
font = ImageFont.truetype(os.path.join(os.path.dirname(__file__),'..','src','assets','fonts','Pretendard-Bold.woff2'), 30) if False else None
tw, th = 1920//cols, 1080//cols
per = cols*cols
os.makedirs(out, exist_ok=True)
for k in range(0, len(files), per):
    sheet = Image.new('RGB', (1920, 1080), 'white'); d = ImageDraw.Draw(sheet)
    for j, f in enumerate(files[k:k+per]):
        im = Image.open(f).convert('RGB').resize((tw, th), Image.LANCZOS)
        x, y = (j%cols)*tw, (j//cols)*th; sheet.paste(im, (x, y))
        m = re.search(r'_(\d+\.\d)s', f); lab = (m.group(1).lstrip('0') or '0')+'s' if m else ''
        d.rectangle([x+tw-130, y+th-44, x+tw-1, y+th-1], fill=(224,72,78)); d.text((x+tw-118, y+th-40), lab, fill='white', font_size=30)
        d.rectangle([x, y, x+tw-1, y+th-1], outline=(200,200,200))
    p = os.path.join(out, f'sheet_{k//per+1:02d}.jpg'); sheet.save(p, quality=90); print(p)
