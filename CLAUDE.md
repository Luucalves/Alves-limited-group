# Claude Code

This repo is the single source of truth for alveslimitedgroup.com. Never deploy with `netlify deploy`, drag-and-drop, or the CLI to production. Never edit the old Mac folders (`alves-site-deploy-*`).

The repo is public, so secrets, API keys, or customer data must never be committed.

## Workflow

1. `git pull` on `main`.
2. Create a branch named `design/<short-name>`.
3. Make the design changes, commit, and push.
4. Open a PR with a clear description and screenshots if possible.
5. Netlify posts a Deploy Preview link. Lucas reviews it. Merging to `main` publishes it.

## Coordination with the Grok Bot team

The Alves Limited Group bot is the product manager and files GitHub issues labeled `PM`. An engineer routine fixes those issues.

Before starting, check open PRs and `PM` issues so nobody works on the same files twice. Mention the issue number in the PR if it is related.

Do not change Netlify Forms names or field names, form attributes (`data-netlify`, honeypot), redirects, or security headers in `netlify.toml` without saying so clearly in the PR.

## Site rules

This is a static site. There is no build step.

Keep the ALG logo cleanly in a corner on visuals. Keep EN, PT, and ES pages in sync when changing shared sections.

More detail: [OPS.md](OPS.md) and [AGENTS.md](AGENTS.md).
