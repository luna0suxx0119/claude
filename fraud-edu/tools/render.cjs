// HTML(seek 타임라인) → 스틸 PNG / MP4 / 검사
// 사용:
//   node tools/render.cjs src/part1.html --stills 3,15,40 --outdir out/part1
//   node tools/render.cjs src/part1.html --texts out/part1_texts.json  (화면 문구·자막 추출)
//   node tools/render.cjs src/part1.html --check
//   node tools/render.cjs src/part1.html --video out/part1.mp4 [--fps 30] [--workers 4] [--from 0 --to 10]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'); const fs = require('fs');

const argv = process.argv.slice(2);
const html = path.resolve(argv[0]);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] ?? true) : d; };
const W = 1920, H = 1080;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + html);
  const info = await page.evaluate(() => window.__setup());
  return { page, info };
}

async function stills(browser) {
  const { page } = await openPage(browser);
  const outdir = path.resolve(opt('outdir', 'out/stills')); fs.mkdirSync(outdir, { recursive: true });
  const prefix = opt('prefix', path.basename(html, '.html'));
  for (const s of String(opt('stills')).split(',')) {
    const t = parseFloat(s);
    await page.evaluate(t => window.seek(t), t);
    const f = path.join(outdir, `${prefix}_${t.toFixed(1).padStart(5, '0')}s.png`);
    await page.screenshot({ path: f });
    console.log(f);
  }
}

async function check(browser) {
  const { page, info } = await openPage(browser);
  const subs = await page.evaluate(() => window.__checkSubs());
  if (subs.length) console.log('자막 폭 초과:', JSON.stringify(subs, null, 1)); else console.log('자막 폭: 모두 1680px 이하');
  const step = parseFloat(opt('step', '0.25')); const seen = new Set(); let n = 0;
  for (let t = 0; t <= info.duration; t += step) {
    const iss = await page.evaluate(t => window.__checkFrame(t), t);
    for (const i of iss) { const k = i.type + i.el; if (!seen.has(k)) { seen.add(k); console.log(JSON.stringify(i)); n++; } }
  }
  console.log(n ? `문제 ${n}건` : '화면 밖·자막 겹침 없음');
  // 빈 화면·빈 박스 (0.5초 넘게 이어질 때만 보고)
  let runs={},rep=0;
  for (let t = 0; t <= info.duration; t += 0.25) {
    const iss = await page.evaluate(t => window.__checkEmpty(t), t);
    for (const k of Object.keys(runs)) if (!iss.includes(k)) { const [a,b]=runs[k]; if (b-a>=0.5) { console.log(`${k} | ${a.toFixed(2)}~${b.toFixed(2)}s`); rep++; } delete runs[k]; }
    for (const k of iss) runs[k] = runs[k] ? [runs[k][0], t] : [t, t];
  }
  console.log(rep ? `빈 화면·빈 박스 ${rep}건` : '빈 화면·빈 박스 없음');
  // 카드 안 정렬: 각 장면이 다 그려진 시점(끝나기 0.5초 전)
  const ends = await page.evaluate(() => [...document.querySelectorAll('.scene')].map(s => +s.dataset.e - 0.5));
  let inner = 0;
  for (const t of ends) { const iss = await page.evaluate(t => window.__checkInner(t), t); for (const i of iss) { console.log(`카드 정렬 | ${t.toFixed(1)}s | ${i}`); inner++; } }
  console.log(inner ? `카드 안 정렬 ${inner}건` : '카드 안 정렬 문제 없음');
  const ord = await page.evaluate(() => window.__checkOrder());
  for (const o of ord) console.log(`순서 | 화면 ${o.t}s 「${o.label}」 → '${o.word}' 자막은 ${o.spoken}s`);
  console.log(ord.length ? `등장 순서 ${ord.length}건` : '등장 순서 문제 없음(자막보다 먼저 나오는 글자 없음)');
}

function ffmpegChunk(file, fps) {
  return spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', file],
    { stdio: ['pipe', 'inherit', 'inherit'] });
}

async function video(browser) {
  const out = path.resolve(opt('video')); const fps = parseInt(opt('fps', '30'));
  const workers = parseInt(opt('workers', '4'));
  const probe = await openPage(browser); const dur = probe.info.duration; await probe.page.close();
  const from = parseFloat(opt('from', '0')), to = parseFloat(opt('to', String(dur)));
  const f0 = Math.round(from * fps), f1 = Math.round(to * fps); const total = f1 - f0;
  const per = Math.ceil(total / workers); const tmp = out + '.parts'; fs.mkdirSync(tmp, { recursive: true });
  let done = 0; const t0 = Date.now();
  const jobs = [];
  for (let w = 0; w < workers; w++) {
    const a = f0 + w * per, b = Math.min(f1, a + per); if (a >= b) continue;
    const file = path.join(tmp, `c${String(w).padStart(2, '0')}.mp4`);
    jobs.push((async () => {
      const { page } = await openPage(browser);
      const ff = ffmpegChunk(file, fps);
      const ended = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
      for (let i = a; i < b; i++) {
        await page.evaluate(t => window.seek(t), i / fps);
        const buf = await page.screenshot({ type: 'png' });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (++done % 150 === 0) console.log(`${done}/${total} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end(); await ended; await page.close(); return file;
    })());
  }
  const files = (await Promise.all(jobs)).sort();
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, files.map(f => `file '${f}'`).join('\n'));
  await new Promise((res, rej) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' })
    .on('close', c => c === 0 ? res() : rej(new Error('concat ' + c))));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`완료 ${out} (${total} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}

(async () => {
  const browser = await chromium.launch();
  try {
    if (opt('texts')) { const { page } = await openPage(browser); fs.writeFileSync(path.resolve(opt('texts')), JSON.stringify(await page.evaluate(() => window.__texts()), null, 1)); console.log('texts ->', opt('texts')); }
    else if (opt('stills')) await stills(browser);
    else if (opt('check')) await check(browser);
    else if (opt('video')) await video(browser);
    else console.log('옵션: --stills | --check | --video');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
