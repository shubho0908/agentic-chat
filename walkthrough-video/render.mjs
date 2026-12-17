// Usage:
//  node render.mjs still <T> [<T>...]         -> out/still_<T>.png
//  node render.mjs chapter <id|index> [n]     -> contact sheet frames of chapter
//  node render.mjs frames <from> <to> <fps> <outdir> [step] [offset]   (parallel worker)
import { chromium } from 'playwright-core'; import path from 'node:path'; import fs from 'node:fs';
const root = path.dirname(new URL(import.meta.url).pathname);
const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
async function open(scale = 1) {
  const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  page.on('pageerror', e => console.error('PAGEERROR', e.message)); page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto('file://' + path.join(root, 'dist/index.html')); await page.evaluate(() => window.initEngine()); return { browser, page };
}
const [cmd, ...args] = process.argv.slice(2);
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
if (cmd === 'still') {
  const { browser, page } = await open(); const info = await page.evaluate(() => window.INFOS);
  for (const a of args) { let T = parseFloat(a); if (a.includes(':')) { const [c, o] = a.split(':'); const i = isNaN(+c) ? info.find(x => x.id === c) : info[+c]; T = i.start + parseFloat(o); }
    await page.evaluate(t => window.seek(t), T); await page.screenshot({ path: path.join(root, `out/still_${a.replace(':', '_')}.png`) }); console.log('still', a, T.toFixed(2)); }
  await browser.close();
} else if (cmd === 'info') {
  const { browser, page } = await open(); console.log(JSON.stringify(await page.evaluate(() => ({ total: window.TOTAL, infos: window.INFOS })), null, 1)); await browser.close();
} else if (cmd === 'frames') {
  const [from, to, fps, outdir, step = 1, offset = 0] = args; const { browser, page } = await open(); fs.mkdirSync(outdir, { recursive: true });
  const f0 = Math.round(from * fps), f1 = Math.round(to * fps);
  for (let f = f0 + (+offset); f < f1; f += +step) { await page.evaluate(t => window.seek(t), f / fps); await page.screenshot({ path: path.join(outdir, `f_${String(f).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 92 }); }
  await browser.close();
}
if (cmd === 'sheet') { // node render.mjs sheet <chapterId> -> out/sheet_<id>.jpg (frame at end of each segment)
  const { browser, page } = await open(); const info = await page.evaluate(() => window.INFOS); const ids = args.length ? args : info.map(i => i.id);
  const { execSync } = await import('node:child_process');
  for (const id of ids) { const c = info.find(i => i.id === id || String(info.indexOf(i)) === id); const dir = path.join(root, 'out/sheet_' + c.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const times = [c.start + 1.0, ...c.segStart.map((s, k) => c.start + s + c.segDur[k] - 0.25)];
    for (let i = 0; i < times.length; i++) { await page.evaluate(t => window.seek(t), times[i]); await page.screenshot({ path: path.join(dir, `s_${String(i).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 }); }
    const n = times.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    execSync(`ffmpeg -y -loglevel error -framerate 1 -i ${dir}/s_%02d.jpg -vf "scale=800:450,tile=${cols}x${rows}:padding=6:color=0x888888" -frames:v 1 ${root}/out/sheet_${c.id}.jpg`); console.log('sheet', c.id, n, 'frames'); }
  await browser.close();
}
if (cmd === 'layout') { const { browser, page } = await open(); const d = await page.evaluate(() => ({ total: window.TOTAL, infos: window.INFOS })); fs.mkdirSync(path.join(root, 'build'), { recursive: true }); fs.writeFileSync(path.join(root, 'build/layout.json'), JSON.stringify(d)); console.log('layout total', d.total.toFixed(1)); await browser.close(); }
if (cmd === 'lint') { const { browser, page } = await open(); const w = await page.evaluate(() => window.lint()); console.log(w.length ? w.join('\n') : 'LINT CLEAN'); console.log('warnings:', w.length); await browser.close(); }
