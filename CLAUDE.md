# Claude Code

This repo is the single source of truth for alveslimitedgroup.com. The repo is public: never commit secrets, API keys, or customer data.

Work on a branch. Claude design branches are named `design/<short-name>`. Open a PR with a clear description and screenshots if possible. Wait for the Deploy Preview and PM approval. Merging to `main` publishes.

Never deploy directly with `netlify deploy`, drag-and-drop, or the CLI. Never edit the old Mac folders (`alves-site-deploy-*`).

Do not break forms or redirects. Say so clearly in the PR before changing form names, field names, `data-netlify`, honeypot, redirects, or security headers.

## Read when needed

- [docs/deploy-and-previews.md](docs/deploy-and-previews.md)
- [docs/forms.md](docs/forms.md)
- [docs/redirects-and-headers.md](docs/redirects-and-headers.md)
- [docs/design-guidelines.md](docs/design-guidelines.md)
- [docs/pm-workflow.md](docs/pm-workflow.md)
- [docs/site-map.md](docs/site-map.md)
- [docs/who-we-are.md](docs/who-we-are.md)
- [AGENTS.md](AGENTS.md) and [OPS.md](OPS.md)
