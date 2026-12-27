# nomi-agents/nomi-themes

[![CI](https://github.com/nomi-agents/nomi-themes/actions/workflows/ci.yml/badge.svg)](https://github.com/nomi-agents/nomi-themes/actions/workflows/ci.yml)
[![Catalog Release](https://img.shields.io/github/v/release/nomi-agents/nomi-themes?label=catalog&style=flat)](https://github.com/nomi-agents/nomi-themes/releases/tag/catalog)
[![License: MIT](https://img.shields.io/github/license/nomi-agents/nomi-themes?style=flat)](LICENSE)
[![Website](https://img.shields.io/badge/website-withnomi.app-FB9466?style=flat)](https://withnomi.app)

Official standalone marketplace for **[Nomi · 诺米](https://withnomi.app)** workbench themes, dynamic visual suites, and starter templates (`.nomiplugin`).  
Nomi 官方工作台主题、动态视觉套装与三档创作者模板仓库。

> Default federated catalog URL: `https://github.com/nomi-agents/nomi-themes/releases/download/catalog/catalog.json`

## Included Themes & Templates · 收录内容

| ID | Type | Description |
| --- | --- | --- |
| `com.nomi.theme.aurora-glass` | Visual Suite | Adaptive palette with aurora shader and floating glass layout |
| `com.nomi.theme.charcoal` | Theme Pack | Warm Charcoal dark palette |
| `com.nomi.theme.crystal` | Theme Pack | Daylight Crystal light palette |
| `com.nomi.theme.sunset` | Theme Pack | Sunset Orange accent theme |
| `template.theme.palette` | Starter Template | Minimal design-token color palette theme |
| `template.theme.workbench-suite` | Starter Template | Full theme with wallpaper, shader, and workbench layout |
| `template.theme.sandboxed-pro` | Starter Template | Advanced sandboxed interactive visual theme |

## Zero-Conflict PR Quickstart · 零冲突贡献流程

No `dist/` archives or generated `catalog.json` are committed to Git; GitHub Actions validates every PR and automatically publishes the `catalog` Release after merge.

```bash
# 1. Scaffold a new theme plugin (Node >= 22, zero dependencies)
npm run init -- my-theme

# 2. Validate manifest, CSS tokens, and license
npm run validate

# 3. Open a pull request — see CONTRIBUTING.md for details
```

Test locally in **Nomi Desktop → Settings → Themes / Plugins → Import local `.nomiplugin`** (after running `npm run pack`).  
在 Nomi 客户端中进入 **设置 → 个性化 / 插件市场 → 导入本地 `.nomiplugin`** 即可预览（先运行 `npm run pack`）。

See [CONTRIBUTING.md](./CONTRIBUTING.md) for full specs and guidelines.

## Nomi Ecosystem · 生态仓库

| Repository | Description |
| --- | --- |
| [`nomi-agents/nomi`](https://github.com/nomi-agents/nomi) | Main desktop & mobile app, unified local gateway, Agent Board & Swarm |
| [`nomi-agents/nomi-characters`](https://github.com/nomi-agents/nomi-characters) | Desktop character plugins & templates |
| [`nomi-agents/nomi-themes`](https://github.com/nomi-agents/nomi-themes) | Workbench themes, visual suites & starter templates (this repo) |
| [`nomi-agents/nomi-plugins`](https://github.com/nomi-agents/nomi-plugins) | Declarative model-provider plugins & starter template |
