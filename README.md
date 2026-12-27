# nomi-agents/nomi-themes

Official standalone repository for Nomi workbench themes, visual suites, and starter templates.

## Zero-Conflict PR Layout

- `plugins/<id>/` — One directory per theme plugin (no `dist/` committed in Git; CI builds & publishes automatically).
- `templates/` — Three runnable starter templates (`palette`, `workbench-suite`, `sandboxed-pro`).
- `scripts/` — Zero-dependency `init.mjs`, `validate.mjs`, `pack.mjs`, and `build-catalog.mjs`.

See [CONTRIBUTING.md](./CONTRIBUTING.md) to submit your own theme via PR!
