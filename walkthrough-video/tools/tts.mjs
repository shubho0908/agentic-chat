// Generates Hindi TTS (Sarvam bulbul:v4-flash / aditya_hi_conversational) per segment, cached by text hash.
// Key is read ONLY from the env file in the scratchpad (never stored in the repo).
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { execSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const envp = process.env.SARVAM_ENV || '/tmp/claude-0/s/815868624759/scratchpad/.sarvam.env';
const KEY = (fs.readFileSync(envp, 'utf8').match(/SARVAM_KEY=(.+)/) || [])[1]?.trim(); if (!KEY) throw new Error('no key');
const dir = path.join(root, 'build/tts'); fs.mkdirSync(dir, { recursive: true });
const sandbox = { window: {}, CHS: [] }; sandbox.CH = c => sandbox.CHS.push(c); vm.createContext(sandbox);
const only = process.argv.slice(2);
for (const f of fs.readdirSync(path.join(root, 'chapters')).filter(f => f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync(path.join(root, 'chapters', f), 'utf8'), sandbox);
const jobs = []; for (const c of sandbox.CHS) c.segs.forEach((s, k) => jobs.push({ key: c.id + ':' + k, text: s.hi, id: c.id }));
const tpath = path.join(root, 'build/timing.json'); const timing = fs.existsSync(tpath) ? JSON.parse(fs.readFileSync(tpath, 'utf8')) : {};
const valid = new Set(jobs.map(j => j.key)); for (const k of Object.keys(timing)) if (!valid.has(k)) delete timing[k];
async function one(j) {
  const h = crypto.createHash('sha1').update('v4f|aditya_hi_conversational|1.0|' + j.text).digest('hex').slice(0, 16); const wav = path.join(dir, h + '.wav');
  if (!fs.existsSync(wav)) {
    for (let a = 0; a < 5; a++) {
      const r = await fetch('https://api.sarvam.ai/text-to-speech', { method: 'POST', headers: { 'api-subscription-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: j.text, target_language_code: 'hi-IN', speaker: 'aditya_hi_conversational', model: 'bulbul:v4-flash', pace: 1.0, speech_sample_rate: 24000 }) });
      if (r.ok) { const js = await r.json(); fs.writeFileSync(wav, Buffer.from(js.audios[0], 'base64')); break; }
      const body = (await r.text()).slice(0, 200); if (r.status === 429 || r.status >= 500) { await new Promise(r => setTimeout(r, 1500 * (a + 1))); continue; } throw new Error(j.key + ' HTTP ' + r.status + ' ' + body);
    }
  }
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${wav}`).toString()); timing[j.key] = +d.toFixed(3); j.wav = wav; return d;
}
const todo = jobs.filter(j => !only.length || only.some(o => j.id.startsWith(o)));
let i = 0, done = 0; async function worker() { while (i < todo.length) { const j = todo[i++]; try { await one(j); } catch (e) { console.error('FAIL', j.key, e.message); } done++; if (done % 10 === 0) console.log(done + '/' + todo.length); } }
await Promise.all([worker(), worker(), worker()]);
fs.mkdirSync(path.join(root, 'build'), { recursive: true }); fs.writeFileSync(tpath, JSON.stringify(timing, null, 1));
const map = {}; for (const j of jobs) { const h = crypto.createHash('sha1').update('v4f|aditya_hi_conversational|1.0|' + j.text).digest('hex').slice(0, 16); map[j.key] = path.join(dir, h + '.wav'); } fs.writeFileSync(path.join(root, 'build/wavmap.json'), JSON.stringify(map, null, 1));
console.log('tts done', Object.keys(timing).length, 'segments; total speech', Object.values(timing).reduce((a, b) => a + b, 0).toFixed(0) + 's');
