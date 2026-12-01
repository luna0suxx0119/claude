# 장면 그림의 좌우 무게 중심이 화면 가운데(960)에서 얼마나 벗어났는지 (머리줄·자막 제외)
import sys, glob, os, re
import numpy as np
from PIL import Image
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.png'))):
    im=np.asarray(Image.open(f).convert('RGB')).astype(int)[125:880]
    bg=np.median(im.reshape(-1,3),axis=0)
    m=(np.abs(im-bg).sum(-1)>60).astype(float)
    xs=np.arange(1920); w=m.sum(0)
    if w.sum()<1: continue
    cx=(w*xs).sum()/w.sum(); cols=np.where(w>2)[0]
    print(f"{re.search(r'_(\d+\.\d)s',f).group(1):>6}s  무게중심 {cx-960:+6.0f}px   좌여백 {cols.min():4d}  우여백 {1919-cols.max():4d}")
