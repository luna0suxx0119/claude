import numpy as np, wave, sys
w=wave.open(sys.argv[1]); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32).mean(1)/32768
print('len',len(x)/sr)
# 다운샘플 엔벨로프로 주기 확인
hop=441; env=np.sqrt(np.convolve(x**2,np.ones(hop)/hop,'same')[::hop]); fs=sr/hop
def corr(a,b): a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()))
seams=[115.8,194.4,272.9,351.5,430.0,508.6,587.1]
P=78.57
# 주기 P 를 정밀 탐색: 구간 [120,190] 과 [120+P',190+P'] 상관
best=None
for Pp in np.arange(78.3,78.9,0.005):
    a=x[int(120*sr):int(190*sr)]; b=x[int((120+Pp)*sr):int((190+Pp)*sr)]
    c=corr(a[::4],b[::4]); 
    if best is None or c>best[1]: best=(Pp,c)
print('best period',best)
P=best[0]
for k in range(5):
    s0=120+k*P; a=x[int(s0*sr):int((s0+60)*sr)]; b=x[int((s0+P)*sr):int((s0+P+60)*sr)]
    print('cycle',k,'corr',round(corr(a[::4],b[::4]),3))
# 조용한 구간(엔벨로프 낮은 곳)
q=np.where(env<np.percentile(env,8))[0]/fs
print('quiet sample',np.round(q[::60],1)[:40])
