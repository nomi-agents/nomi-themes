import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const tplIdx = args.indexOf('--template');
const tpl = tplIdx >= 0 ? args[tplIdx + 1] : 'palette';
const map = {
  palette: 'templates/template.theme.palette',
  'workbench-suite': 'templates/template.theme.workbench-suite',
  'sandboxed-pro': 'templates/template.theme.sandboxed-pro',
};
if (!id || !/^[a-z0-9][a-z0-9._-]{1,63}$/.test(id) || !map[tpl]) {
  console.error('Usage: node scripts/init.mjs <com.you.theme.name> [--template palette|workbench-suite|sandboxed-pro]');
  process.exit(1);
}
const dst = path.join('plugins', id);
if (fs.existsSync(dst)) {
  console.error(`Directory already exists: ${dst}`);
  process.exit(1);
}
fs.cpSync(map[tpl], dst, { recursive: true });
const mp = path.join(dst, 'manifest.json');
const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
m.id = id;
m.version = '1.0.0';
m.name = { zh: id, en: id };
fs.writeFileSync(mp, `${JSON.stringify(m, null, 2)}\n`);
console.log(`Created ${dst} from ${tpl}. Edit files, run "npm run validate", and "npm run pack ${dst}" to test locally!`);
