// Places every segment WAV at its absolute time (from build/layout.json) into one 24 kHz mono WAV.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const layout = JSON.parse(fs.readFileSync(path.join(root, 'build/layout.json'), 'utf8')); const wavmap = JSON.parse(fs.readFileSync(path.join(root, 'build/wavmap.json'), 'utf8'));
const SR = 24000; const total = Math.ceil((layout.total + 1) * SR); const out = new Int16Array(total);
for (const c of layout.infos) c.segStart.forEach((s, k) => { const b = fs.readFileSync(wavmap[c.id + ':' + k]); let off = 12; let data = null; while (off < b.length - 8) { const id = b.toString('ascii', off, off + 4), sz = b.readUInt32LE(off + 4); if (id === 'data') { data = b.subarray(off + 8, off + 8 + sz); break; } off += 8 + sz; }
  const pcm = new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1))); const start = Math.round((c.start + s) * SR); for (let i = 0; i < pcm.length && start + i < total; i++) out[start + i] = pcm[i]; });
const hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.length * 2, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.length * 2, 40);
fs.writeFileSync(path.join(root, 'build/audio.wav'), Buffer.concat([hdr, Buffer.from(out.buffer)])); console.log('audio.wav', (total / SR).toFixed(1) + 's');
