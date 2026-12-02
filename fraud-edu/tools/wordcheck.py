# 원고 단어 검사: (1) 자막을 이으면 엑셀 원문과 글자 하나까지 같은지 (2) 화면 문구의 단어가 모두 원고에 있는지
# 사용: python3 tools/wordcheck.py out/part2_texts.json 시나리오.xlsx 11 25   (xlsx 대신 source/scenario_2nd_cells.json 가능)
# 파트별 행: Ⅰ 3 10 / Ⅱ 11 25 / Ⅲ 26 55 / Ⅳ 56 72
import sys, json, re, openpyxl
texts=json.load(open(sys.argv[1],encoding='utf-8'))
if sys.argv[2].endswith('.json'):   # source/scenario_2nd_cells.json (엑셀을 JSON으로 옮긴 것)
    _c=json.load(open(sys.argv[2],encoding='utf-8'))['cells']
    class _V:
        def __init__(s,v): s.value=v
    class _WS:
        def __getitem__(s,k): return _V(_c.get(k))
        def iter_rows(s): return [[_V(v) for v in _c.values()]]
    ws=_WS()
else:
    wb=openpyxl.load_workbook(sys.argv[2]); ws=wb.worksheets[0]
r0,r1=int(sys.argv[3]),int(sys.argv[4])
import os
OV=json.load(open(os.path.join(os.path.dirname(__file__),'script_overrides.json'),encoding='utf-8'))['cells']
cells=[OV.get(f'E{r}',ws[f'E{r}'].value) for r in range(r0,r1+1) if ws[f'E{r}'].value]
cells=[c for c in cells if c.strip()!='안녕하세요, 앤텔레콤입니다.']
# 해피콜 스크립트 칸의 앞머리 표시((인사), Q1. (본인 확인) 등)는 화면 꼬리표로만 쓰고 읽지 않으므로 비교에서 뺀다
cells=[re.sub(r'^\s*(Q\d\.\s*)?\([^)]*\)\s*','',c) for c in cells]
allref=' '.join(str(c.value) for row in ws.iter_rows() for c in row if isinstance(c.value,str))+' '+' '.join(OV.values())
ns=lambda s:re.sub(r'\s+',' ',s).strip()
a=ns(' '.join(cells)); b=ns(' '.join(texts['subs']))
print('== 자막 대조 (엑셀 E%d~E%d)'%(r0,r1))
if a==b: print('  일치: 자막을 이으면 원문과 글자까지 같음')
else:
    import difflib
    sm=difflib.SequenceMatcher(None,a,b)
    for op,i1,i2,j1,j2 in sm.get_opcodes():
        if op!='equal': print(f'  {op}: 원문「{a[max(0,i1-8):i2+8]}」 / 자막「{b[max(0,j1-8):j2+8]}」')
ref=re.sub(r'\s+','',allref)
ok_extra={'VS','≠','+','●'}|set(json.load(open(os.path.join(os.path.dirname(__file__),'script_overrides.json'),encoding='utf-8')).get('screen_words',[]))
print('== 화면 문구 단어 검사 (원고 전체에 없는 단어)')
bad=0
bubs=[]; infl=[]
for lab in texts['labels']+texts.get('badges',[]):
    if lab.startswith('[말풍선] '): bubs.append(lab[6:]); continue
    toks=[t for t in re.split(r'[\s·,()（）「」『』\'"“”‘’.!?~\-/:]+',lab) if t]
    miss=[t for t in toks if t not in ref and not re.fullmatch(r'[0-9ⅠⅡⅢⅣ]+',t) and t not in ok_extra]
    soft=[t for t in miss if len(t)>=3 and t[:-1] in ref]   # 원고 단어의 어미만 바뀐 경우
    hard=[t for t in miss if t not in soft]
    if soft: infl.append((lab,soft))
    if hard: bad+=1; print(f'  「{lab}」 → 원고에 없음: {hard}')
print('  문제 없음' if not bad else f'  {bad}건')
for lab,soft in infl: print(f'  (참고) 「{lab}」: 원고 단어의 어미만 바뀜 {soft}')
for bb in bubs: print(f'  (말풍선, 말투 "~요" 허용) 「{bb}」')
