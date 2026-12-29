# OPS

Standing instructions for every engineer run on the Alves Limited Group website.

This repo is the single source of truth. The repo is public: never commit secrets, API keys, or customer data. Work on a branch, open a PR, wait for the Deploy Preview and PM approval. Never deploy directly. Do not break forms or redirects.

Finished means live on www.alveslimitedgroup.com, not just merged. That hostname currently redirects to `https://alveslimitedgroup.com/`.

## Read when needed

- [docs/who-we-are.md](docs/who-we-are.md) — company, audience, brand
- [docs/pm-workflow.md](docs/pm-workflow.md) — PM issues, approval, done, when to ask Lucas
- [docs/deploy-and-previews.md](docs/deploy-and-previews.md) — Netlify, previews, production
- [docs/forms.md](docs/forms.md) — form names, fields, honeypot
- [docs/redirects-and-headers.md](docs/redirects-and-headers.md) — `netlify.toml`
- [docs/design-guidelines.md](docs/design-guidelines.md) — logo, languages, styles
- [docs/site-map.md](docs/site-map.md) — main pages and languages
- [CLAUDE.md](CLAUDE.md) — Claude Code workflow
- [AGENTS.md](AGENTS.md) — agent entry point
