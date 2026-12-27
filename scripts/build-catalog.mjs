import fs from 'node:fs';
import path from 'node:path';
import { buildZipFromDir, sha256 } from './zip.mjs';

const repo = process.env.GITHUB_REPOSITORY || 'nomi-agents/nomi-themes';
const baseUrl = process.env.CATALOG_BASE_URL || `https://github.com/${repo}/releases/download/catalog`;
const dist = 'dist';
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const entries = [];
for (const [group, kind] of [['plugins', 'theme'], ['templates', 'theme-template']]) {
  if (!fs.existsSync(group)) continue;
  for (const name of fs.readdirSync(group).sort()) {
    const dir = path.join(group, name);
    const mp = path.join(dir, 'manifest.json');
    if (!fs.existsSync(mp)) continue;
    const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
    const zip = buildZipFromDir(dir);
    const archiveName = `${m.id}.nomiplugin`;
    fs.writeFileSync(path.join(dist, archiveName), zip);

    let previewUrl;
    for (const ext of ['webp', 'png', 'svg']) {
      const p = path.join(dir, `preview.${ext}`);
      if (fs.existsSync(p)) {
        const pn = `${m.id}-preview.${ext}`;
        fs.copyFileSync(p, path.join(dist, pn));
        previewUrl = `${baseUrl}/${pn}`;
        break;
      }
    }

    const th = JSON.parse(fs.readFileSync(path.join(dir, m.contributes.themes[0]), 'utf8'));
    const other = th.base === 'dark' ? 'light' : 'dark';
    const themeBase = th.variants?.[other] ? 'adaptive' : th.base;
    const swatch = th.seeds?.background && th.seeds?.surface && th.seeds?.text && th.seeds?.accent
      ? [th.seeds.background, th.seeds.surface, th.seeds.text, th.seeds.accent]
      : undefined;
    const perms = m.permissions || [];
    const tier = perms.some((p) => p === 'ui:css' || p === 'background:sandbox-html') ? 'sandboxed' : 'safe';

    entries.push({
      id: m.id,
      version: m.version,
      kind,
      themeBase,
      ...(swatch ? { swatch } : {}),
      ...(previewUrl ? { previewUrl } : {}),
      packageBytes: zip.length,
      templateFormat: kind === 'theme-template' ? 'nomiplugin' : undefined,
      license: m.license,
      tier,
      author: m.author,
      name: m.name,
      description: m.description,
      tags: kind === 'theme-template' ? ['theme-template', themeBase] : ['theme', themeBase],
      downloadUrl: `${baseUrl}/${archiveName}`,
      sha256: sha256(zip),
    });
  }
}

fs.writeFileSync(
  path.join(dist, 'catalog.json'),
  `${JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), plugins: entries }, null, 2)}\n`,
);
if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = entries.map((e) => `| \`${e.id}\` | ${e.kind} | ${e.themeBase} | ${e.tier} | ${(e.packageBytes / 1024).toFixed(1)} KB | ${e.license} |`);
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Built Catalog (${entries.length} items)\n\n| ID | Kind | Base | Tier | Size | License |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`);
}
console.log(`Built catalog with ${entries.length} entries -> dist/catalog.json`);
