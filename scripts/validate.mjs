import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_TOKENS = new Set(["--cd-color-bg","--cd-color-bg-gradient","--cd-color-bg-subtle","--cd-color-surface","--cd-color-surface-raised","--cd-color-surface-sunken","--cd-color-hover","--cd-color-active","--cd-color-selected-bg","--cd-color-selected-text","--cd-color-user-msg","--cd-color-text","--cd-color-text-muted","--cd-color-text-subtle","--cd-color-text-on-accent","--cd-color-border","--cd-color-border-subtle","--cd-color-border-strong","--cd-color-border-focus","--cd-color-accent","--cd-color-brand","--cd-color-accent-hover","--cd-color-accent-pressed","--cd-color-accent-2","--cd-color-accent-3","--cd-color-accent-strong","--cd-color-accent-soft","--cd-color-btn-secondary-bg","--cd-color-btn-secondary-border","--cd-color-btn-secondary-text","--cd-color-disabled-bg","--cd-color-disabled-text","--cd-color-switch-off","--cd-color-switch-thumb","--cd-color-input-bg","--cd-color-success","--cd-color-success-soft","--cd-color-success-border","--cd-color-warning","--cd-color-warning-soft","--cd-color-warning-border","--cd-color-danger","--cd-color-danger-soft","--cd-color-danger-border","--cd-color-info","--cd-color-info-soft","--cd-color-info-border","--cd-color-neutral","--cd-color-neutral-soft","--cd-color-neutral-border","--cd-color-danger-text","--cd-color-danger-fill","--cd-color-text-on-danger","--cd-color-danger-fill-hover","--cd-color-danger-fill-pressed","--cd-color-overlay","--cd-bubble-bg","--cd-bubble-border","--cd-bubble-text","--cd-bubble-link"]);
const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'MPL-2.0']);
const ID_RE = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const COLOR_RE = /^(?:#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(?:rgba?|hsla?|oklch)\(\s*[0-9.,%\s/+-]+\))$/i;

function relSafe(p) {
  return typeof p === 'string' && p.length > 0 && !p.startsWith('/') && !p.includes('..') && !p.includes('\\');
}

function lum(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const targets = [];
for (const group of ['plugins', 'templates']) {
  if (!fs.existsSync(group)) continue;
  for (const name of fs.readdirSync(group).sort()) {
    const full = path.join(group, name);
    if (fs.statSync(full).isDirectory()) targets.push({ group, name, dir: full });
  }
}

let errors = 0;
let warnings = 0;
for (const t of targets) {
  const err = (msg) => { console.error(`✖ [${t.group}/${t.name}] ${msg}`); errors++; };
  const warn = (msg) => { console.warn(`! [${t.group}/${t.name}] ${msg}`); warnings++; };

  const mp = path.join(t.dir, 'manifest.json');
  if (!fs.existsSync(mp)) { err('missing manifest.json'); continue; }
  const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  if (m.schemaVersion !== 1) err(`schemaVersion must be 1, got ${m.schemaVersion}`);
  if (!ID_RE.test(m.id || '')) err(`invalid id: ${m.id}`);
  if (m.id !== t.name) err(`folder name (${t.name}) must match manifest.id (${m.id})`);
  if (!/^\d+\.\d+\.\d+/.test(m.version || '')) err(`invalid semver version: ${m.version}`);
  if (!m.name?.zh || !m.name?.en) err('manifest.name must include both zh and en');
  if (!ALLOWED_LICENSES.has(m.license)) err(`license must be an approved OSI/CC SPDX id, got ${m.license}`);

  const perms = new Set(m.permissions || []);
  const c = m.contributes || {};
  if (!Array.isArray(c.themes) || c.themes.length === 0) err('contributes.themes must declare at least one theme json');

  for (const rel of c.themes || []) {
    if (!relSafe(rel) || !fs.existsSync(path.join(t.dir, rel))) { err(`missing theme file: ${rel}`); continue; }
    const th = JSON.parse(fs.readFileSync(path.join(t.dir, rel), 'utf8'));
    if (th.base !== 'light' && th.base !== 'dark') err(`${rel}: base must be light or dark`);
    for (const [k, v] of Object.entries(th.seeds || {})) {
      if (!HEX_RE.test(v)) err(`${rel}: invalid seed ${k}=${v}`);
    }
    if (HEX_RE.test(th.seeds?.text || '') && HEX_RE.test(th.seeds?.surface || '')) {
      const r = contrast(th.seeds.text, th.seeds.surface);
      if (r < 4.5) warn(`${rel}: text/surface contrast is ${r.toFixed(2)}:1 (< 4.5:1)`);
    }
    for (const [k, v] of Object.entries(th.tokens || {})) {
      if (!ALLOWED_TOKENS.has(k)) err(`${rel}: unsupported token ${k}`);
      if (!COLOR_RE.test(v)) err(`${rel}: unsafe color value ${k}=${v}`);
    }
    if (th.background?.image && !th.background.image.startsWith('http') && !fs.existsSync(path.join(t.dir, th.background.image))) {
      err(`${rel}: missing background image ${th.background.image}`);
    }
  }

  if ((c.styles || []).length > 0 && !perms.has('ui:css')) err('contributes.styles requires permissions: ["ui:css"]');
  for (const rel of c.styles || []) {
    if (!relSafe(rel) || !fs.existsSync(path.join(t.dir, rel))) err(`missing style file: ${rel}`);
  }
  for (const rel of c.layouts || []) {
    if (!relSafe(rel) || !fs.existsSync(path.join(t.dir, rel))) err(`missing layout file: ${rel}`);
    else JSON.parse(fs.readFileSync(path.join(t.dir, rel), 'utf8'));
  }
  for (const rel of c.backgrounds || []) {
    if (!relSafe(rel) || !fs.existsSync(path.join(t.dir, rel))) { err(`missing background file: ${rel}`); continue; }
    const bg = JSON.parse(fs.readFileSync(path.join(t.dir, rel), 'utf8'));
    for (const layer of bg.layers || []) {
      if (layer.kind === 'html' && !perms.has('background:sandbox-html')) {
        err(`${rel}: html background layer requires permissions: ["background:sandbox-html"]`);
      }
      if (layer.src && !layer.src.startsWith('http') && !fs.existsSync(path.join(t.dir, layer.src))) {
        err(`${rel}: missing layer src ${layer.src}`);
      }
    }
  }
  console.log(`✓ [${t.group}/${t.name}] v${m.version} (${m.license})`);
}

if (errors > 0) {
  console.error(`Validation failed: ${errors} error(s), ${warnings} warning(s)`);
  process.exit(1);
}
console.log(`Validation passed: ${targets.length} item(s), ${warnings} warning(s)`);
