# Contributing to Nomi Themes / 贡献主题指南

Welcome! Adding a theme takes **one directory and zero dependencies** (Node ≥ 22, no `npm install` needed).

## Quick Start / 快速上手

1. Scaffold your theme from one of the 3 starter templates:
   ```bash
   node scripts/init.mjs com.yourname.theme.nord --template palette
   # Or: --template workbench-suite | --template sandboxed-pro
   ```
2. Edit `plugins/com.yourname.theme.nord/themes/theme.json` (and `manifest.json`, `preview.svg`).
3. Validate locally (checks schema, 60-token whitelist, SafeColor, WCAG contrast, license, and permissions):
   ```bash
   npm run validate
   ```
4. Pack and test directly in Nomi (**Settings → Plugin Marketplace → Import local plugin**; imported theme plugins auto-enable and activate, and can be managed under **Settings → Appearance**):
   ```bash
   npm run pack plugins/com.yourname.theme.nord
   ```
5. Open a Pull Request modifying **only your `plugins/<id>/` folder** — do **not** commit `dist/` or `*.nomiplugin`. CI validates automatically and publishes `catalog.json` on merge to `main`.

## 三档模板说明

- `palette`（入门 · `TierSafe`）：纯色板双模主题（支持 `variants` 跟随系统 + 相对路径壁纸 `plugin://`）。
- `workbench-suite`（进阶 · `TierSafe`）：配色 + 布局预设 + 内置 Shader 动态背景（免权限一键启用）。
- `sandboxed-pro`（专业 · `TierSandboxed`）：自定义 CSS 片段 + 沙箱 HTML 背景场景（需用户确认授权）。
