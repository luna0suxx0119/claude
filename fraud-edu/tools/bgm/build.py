import numpy as np, wave, sys
w=wave.open(sys.argv[1]); sr=w.getframerate(); X=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32)/32768
x=X.mean(1)
def corr(a,b): a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()))
# 이음 지점 (원본 시각 t, 반복 길이 P): t 에서 A[t]≈A[t+P]
spl=[(218.5,78.561),(375.5,78.561),(532.5,78.561)]
# 샘플 단위로 미세 정렬 (±20ms)
fine=[]
for t,P in spl:
    a=x[int(t*sr):int((t+0.6)*sr)]; best=(P,-1)
    for d in range(-882,883,3):
        Pp=P+d/sr; b=x[int((t+Pp)*sr):int((t+Pp)*sr)+len(a)]
        c=corr(a,b)
        if c>best[1]: best=(Pp,c)
    fine.append((t,best[0],best[1])); print('이음',t,'P',round(best[0],4),'corr',round(best[1],3))
xf=int(0.12*sr); fade=np.linspace(0,1,xf)[:,None]
out=[]; pos=0
for t,P,_ in fine:
    end=int((t+P)*sr)            # 여기까지 재생한 뒤
    seg=X[pos:end].copy()
    nxt=int(t*sr)                # t 로 되돌아가 반복
    # 크로스페이드: seg 끝 xf 와 X[nxt:nxt+xf]
    seg[-xf:]=seg[-xf:]*(1-fade)+X[nxt-xf:nxt]*fade if False else seg[-xf:]*(1-fade)+X[nxt-xf:nxt]*fade
    out.append(seg); pos=nxt
out.append(X[pos:])
Y=np.concatenate(out)
print('길이',len(Y)/sr)
Y=np.clip(Y,-1,1)
wo=wave.open(sys.argv[2],'wb'); wo.setnchannels(2); wo.setsampwidth(2); wo.setframerate(sr); wo.writeframes((Y*32767).astype(np.int16).tobytes()); wo.close()
