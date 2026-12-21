// 썸네일 렌더: (thumbnail 폴더에서) node render_thumb.cjs <출력폴더>  → p1/p2 × 1·2·4배
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const b=await chromium.launch();const out=process.argv[2];
for(const p of ['1','2']){for(const s of [1,2,4]){
 const pg=await b.newPage({viewport:{width:300,height:230},deviceScaleFactor:s});
 await pg.goto('file://'+path.resolve('thumb.html')+'?p='+p); await pg.evaluate(()=>document.fonts.ready);
 await pg.waitForTimeout(150);
 const r=await pg.evaluate(()=>[...document.querySelectorAll('.logo,.tag,.title,.rule,.parts,.icon')].map(e=>{const q=e.getBoundingClientRect();return e.className+':'+[q.left,q.top,q.right,q.bottom].map(Math.round).join(',')}));
 if(s===1)console.log(p,r.join(' | '));
 await pg.screenshot({path:`${out}/p${p}_x${s}.png`}); await pg.close();}}
await b.close();})();
