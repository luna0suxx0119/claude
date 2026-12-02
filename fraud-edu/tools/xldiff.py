# 엑셀 두 개의 칸 단위 차이: python3 tools/xldiff.py 이전.xlsx 새것.xlsx
import openpyxl, sys, json
def load(p):
    wb=openpyxl.load_workbook(p); ws=wb.worksheets[0]; out={}
    for row in ws.iter_rows():
        for c in row:
            if c.value is not None: out[c.coordinate]=str(c.value)
    return out, ws.title, ws.max_row
a,ta,ra=load(sys.argv[1]); b,tb,rb=load(sys.argv[2])
print('시트',ta,'→',tb,'/ 행',ra,'→',rb)
import re
keys=sorted(set(a)|set(b),key=lambda k:(int(re.sub(r'\D','',k)),k))
n=0
for k in keys:
    if a.get(k)!=b.get(k):
        n+=1; print(f'== {k}\n  이전: {a.get(k)}\n  새것: {b.get(k)}')
print('다른 칸',n)
