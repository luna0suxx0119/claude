# 엑셀(E열) ↔ 현재 자막 파트별 문장 비교: (fraud-edu 폴더에서) python3 tools/cmp_xlsx.py 시나리오.xlsx
import json, re, difflib, openpyxl, sys
X=sys.argv[1]
ws=openpyxl.load_workbook(X).worksheets[0]
# 파트 구간: C열 'Ⅰ.'…'Ⅳ.' 표시로 자동 분할
starts=[];
for r in range(1,ws.max_row+1):
    v=ws[f'C{r}'].value
    if v and str(v).strip()[:2] in ('Ⅰ.','Ⅱ.','Ⅲ.','Ⅳ.'): starts.append(r)
ends=starts[1:]+[ws.max_row+1]
norm=lambda s:re.sub(r'\s+',' ',s).strip()
def sents(t):
    t=norm(t)
    parts=re.split(r'(?<=[.?!])"?\s+(?=\S)',t)
    # 위 split 은 닫는 따옴표를 앞 문장에 남기지 못하므로 다시 결합 처리
    out=[];buf=''
    for m in re.finditer(r'.+?(?:[.?!]"?(?=\s|$)|$)',t):
        s=m.group(0).strip()
        if s: out.append(s)
    return out
names=['Ⅰ','Ⅱ','Ⅲ','Ⅳ']
total=0
for i,(a,b) in enumerate(zip(starts,ends)):
    cells=[]
    for r in range(a,b):
        v=ws[f'E{r}'].value
        if v: cells.append((r,str(v)))
    # 대본 칸 앞머리 꼬리표 (인사)/Q1. (본인 확인) 는 화면 꼬리표 → 비교에서 빼되 따로 표시
    ex=[]; tags=[]
    for r,v in cells:
        m=re.match(r'^\s*((Q\d\.\s*)?\([^)]*\))\s*(.*)$',v,re.S)
        if m: tags.append((r,m.group(1))); v=m.group(3)
        for s in sents(v): ex.append((r,s))
    subs=json.load(open(f'out/part{i+1}_texts.json',encoding='utf-8'))['subs']
    st=sents(' '.join(subs))
    A=[s for _,s in ex]; B=st
    sm=difflib.SequenceMatcher(None,[re.sub(r'\s','',x) for x in A],[re.sub(r'\s','',x) for x in B],autojunk=False)
    print(f'\n######## 파트 {names[i]} (엑셀 E{a}~E{b-1}) — 엑셀 {len(A)}문장 / 자막 {len(B)}문장')
    for op,i1,i2,j1,j2 in sm.get_opcodes():
        if op=='equal': continue
        total+=1
        print(f'--- [{op}]')
        for k in range(i1,i2): print(f'   엑셀 E{ex[k][0]}: {A[k]}')
        for k in range(j1,j2): print(f'   자막      : {B[k]}')
print('\n차이 묶음',total)
