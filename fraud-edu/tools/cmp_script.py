# 원고 텍스트 파일(한 줄 = 한 문단) ↔ 현재 하단 자막(out/part1~4_texts.json) 문장 단위 비교
# 사용: python3 tools/cmp_script.py narration/원고_확정본_사용자_1202.txt   (먼저 --texts 로 out/partN_texts.json 생성)
import json, re, difflib, sys, os
lines=[l for l in open(sys.argv[1],encoding='utf-8').read().split('\n') if l.strip()]
norm=lambda s:re.sub(r'\s+',' ',s).strip()
def sents(t):
    t=norm(t); return [m.group(0).strip() for m in re.finditer(r'.+?(?:[.?!]"?(?=\s|$)|$)',t) if m.group(0).strip()]
ex=[]
for i,l in enumerate(lines,1):
    m=re.match(r'^\s*((Q\d\.\s*)?\([^)]*\))\s*(.*)$',l)
    if m: l=m.group(3)
    for s in sents(l): ex.append((i,s))
subs=[]; owner=[]
for n in (1,2,3,4):
    d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out',f'part{n}_texts.json'),encoding='utf-8'))['subs']
    for s in sents(' '.join(d)): subs.append(s); owner.append(n)
A=[s for _,s in ex]; key=lambda x:re.sub(r'\s','',x)
sm=difflib.SequenceMatcher(None,[key(x) for x in A],[key(x) for x in subs],autojunk=False)
print('원고',len(A),'문장 / 자막',len(subs),'문장')
nd=0
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op=='equal': continue
    nd+=1; print(f'--- [{op}]')
    for k in range(i1,i2): print(f'   원고 {ex[k][0]}줄: {A[k]}')
    for k in range(j1,j2): print(f'   자막(파트{owner[k]}): {subs[k]}')
print('차이',nd)
