import fs from 'node:fs';
import path from 'node:path';
import { buildZipFromDir, sha256 } from './zip.mjs';

const target = process.argv[2];
if (!target || !fs.existsSync(path.join(target, 'manifest.json'))) {
  console.error('Usage: node scripts/pack.mjs <plugins/com.example.theme> [out.nomiplugin]');
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(path.join(target, 'manifest.json'), 'utf8'));
const out = process.argv[3] || `${manifest.id}.nomiplugin`;
const zip = buildZipFromDir(target);
fs.writeFileSync(out, zip);
console.log(`Packed ${out} (${(zip.length / 1024).toFixed(1)} KB, sha256=${sha256(zip)})`);
