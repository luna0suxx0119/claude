// 시안 캡처 시점: 장면마다 '마지막 자막이 아직 보이는 순간'(자막 끝 0.3초 전) + 긴 장면은 원고 칸이 끝날 때마다
// 사용: node tools/stilltimes.cjs src/part3.html  → 쉼표로 구분된 시점
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(process.argv[2])); await p.evaluate(() => window.__setup());
  const t = await p.evaluate(() => {
    const subs = window.SUBS, out = [1.6];
    document.querySelectorAll('.scene').forEach(sc => {
      const a = +sc.dataset.s, e = +sc.dataset.e; if (a < 2) return;
      const inS = subs.filter(x => x[0] >= a && x[0] < e - 0.3);
      if (!inS.length) { out.push(+(e - 0.6).toFixed(1)); return; }
      inS.forEach((x, i) => { const nx = inS[i + 1]; if (!nx || nx[0] - x[1] >= 0.8) out.push(+(Math.min(x[1], e - 0.5) - 0.3).toFixed(1)); });
    });
    return [...new Set(out)].sort((x, y) => x - y);
  });
  console.log(t.join(',')); await b.close();
})();
