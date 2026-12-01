// 장면별 내용 영역(화면 기준)과 좌우 여백 출력: node tools/margins.cjs src/part2.html
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+path.resolve(process.argv[2]));await p.evaluate(()=>window.__setup());
const r=await p.evaluate(()=>[...document.querySelectorAll('.scene')].map(sc=>{const z=sc.querySelector('.zoom');let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 z.querySelectorAll('*').forEach(el=>{const q=el.getBoundingClientRect();if(q.width<1||q.height<1||q.width>=1800*1.1||q.height>=1000)return;x0=Math.min(x0,q.left);y0=Math.min(y0,q.top);x1=Math.max(x1,q.right);y1=Math.max(y1,q.bottom)});
 return [sc.dataset.s,Math.round(x0),Math.round(1920-x1),Math.round(y0),Math.round(y1),z.dataset.fitInfo?z.dataset.fitInfo.split(',')[4]:'-']}));
console.log('장면시작 | 왼쪽여백 | 오른쪽여백 | 위 | 아래 | 배율');r.forEach(x=>console.log(x.join(' | ')));await b.close();})();
