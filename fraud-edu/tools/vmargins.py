# 렌더된 스틸에서 눈에 보이는 내용 영역의 여백 측정 (배지·로고·자막 영역 제외)
import sys, glob, numpy as np
from PIL import Image
print('파일 | 왼쪽 | 오른쪽 | 차이 | 위 | 아래')
for f in sys.argv[1:]:
    im=np.asarray(Image.open(f).convert('RGB')).astype(int)
    bg=np.array([238,244,251]); d=np.abs(im-bg).sum(-1)
    m=(d>45)|(im.min(-1)>=253)
    m[:130,:760]=False; m[:130,1700:]=False; m[870:,:]=False
    ys,xs=np.where(m)
    if len(xs)==0: print(f,'(빈 화면)'); continue
    L,R,T,B=xs.min(),1919-xs.max(),ys.min(),ys.max()
    print(f"{f.split('/')[-1]} | {L} | {R} | {L-R:+d} | {T} | {B}")
