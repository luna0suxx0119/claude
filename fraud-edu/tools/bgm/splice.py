import numpy as np, wave, sys
w=wave.open(sys.argv[1]); sr=w.getframerate(); X=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32)/32768
x=X.mean(1); P0=78.545
def corr(a,b): a=a-a.mean(); b=b-b.mean(); d=np.sqrt((a*a).sum()*(b*b).sum()); return float((a*b).sum()/d) if d>0 else 0
res=[]
for t in np.arange(80,620,0.5):
    a=x[int(t*sr):int((t+1.5)*sr):2]
    best=(0,-1)
    for dp in np.arange(-0.06,0.061,0.002):
        P=P0+dp; b=x[int((t+P)*sr):int((t+P+1.5)*sr):2]
        if len(b)<len(a): continue
        c=corr(a,b)
        if c>best[1]: best=(P,c)
    res.append((t,best[0],best[1]))
res=np.array(res)
top=res[np.argsort(-res[:,2])]
print('상위 후보 (t, P, corr):')
for r in top[:25]: print(round(r[0],1),round(r[1],4),round(r[2],3))
np.save(sys.argv[2],res)
