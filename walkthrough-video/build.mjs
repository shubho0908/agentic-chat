// Bundles chapters + icons + timing into dist/. Usage: node build.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const root = path.dirname(new URL(import.meta.url).pathname);
const dist = path.join(root, 'dist'); fs.mkdirSync(path.join(dist, 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'assets/fonts'))) fs.copyFileSync(path.join(root, 'assets/fonts', f), path.join(dist, 'fonts', f));
for (const w of ['400', '500', '600']) fs.copyFileSync(path.join(root, `node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`), path.join(dist, 'fonts', `inter-latin-${w}-normal.woff2`));
fs.copyFileSync(path.join(root, 'src/rough.js'), path.join(dist, 'rough.js'));
fs.copyFileSync(path.join(root, 'src/engine.js'), path.join(dist, 'engine.js'));
fs.copyFileSync(path.join(root, 'src/index.template.html'), path.join(dist, 'index.html'));
const only = process.argv.slice(2);
let files = fs.readdirSync(path.join(root, 'chapters')).filter(f => f.endsWith('.js')).sort();
if (only.length) files = files.filter(f => only.some(o => f.startsWith(o)));
const src = files.map(f => fs.readFileSync(path.join(root, 'chapters', f), 'utf8')).join('\n;\n');
fs.writeFileSync(path.join(dist, 'chapters.js'), 'window.CHAPTERS=[];function CH(c){window.CHAPTERS.push(c)}\n' + src);
// icons
const iconDir = path.join(root, 'node_modules/lucide-static/icons'); const have = new Set(fs.readdirSync(iconDir).map(f => f.replace('.svg', '')));
const used = new Set(); for (const m of src.matchAll(/['"]([a-z0-9]+(?:-[a-z0-9]+)*)['"]/g)) if (have.has(m[1])) used.add(m[1]);
const ICONS = {};
for (const n of used) {
  const svg = fs.readFileSync(path.join(iconDir, n + '.svg'), 'utf8'); const nodes = [];
  for (const m of svg.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\s+([^>]*?)\/>/gs)) { const a = {}; for (const k of m[2].matchAll(/([\w-]+)="([^"]*)"/g)) a[k[1]] = k[2]; nodes.push({ t: m[1], a }); }
  ICONS[n] = nodes;
}
fs.writeFileSync(path.join(dist, 'icons.js'), 'window.ICONS=' + JSON.stringify(ICONS) + ';var ICONS=window.ICONS;');
// timing (if exists)
const tp = path.join(root, 'build/timing.json'); const timing = fs.existsSync(tp) ? fs.readFileSync(tp, 'utf8') : '{}';
fs.writeFileSync(path.join(dist, 'timing.js'), 'window.TIMING=' + timing + ';');
console.log('built', files.length, 'chapters,', used.size, 'icons');
