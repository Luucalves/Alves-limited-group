# OPS

Standing instructions for every engineer run on the Alves Limited Group website. Design work from Claude Code follows [CLAUDE.md](CLAUDE.md).

## Who we are

Alves Limited Group (ALG), also named Alves Limited on the site, is based in Plasencia, Spain and São Paulo, Brazil. The public site is for prospective clients.

The homepage presents **A·Connect by Alves Limited**. It is written for companies going abroad: manufacturers, exporters, service companies, and founders. The site says A·Connect stands between the company and the market abroad, and that it connects, negotiates, and solves. The four services named there are internationalisation, export and import, AI consulting, and advisory. The homepage also points individuals who are moving themselves to Vivir Sin Fronteras, and it links Study A Broad.

The site is in English, Portuguese, and Spanish. Contact details published on the homepage: `contact@alveslimitedgroup.com` and WhatsApp `+34 662 000 361`.

Keep the ALG logo, wordmark, colours, and brand names intact.

## Standard rules

- Try every change on a private copy or preview first.
- Finished means live on www.alveslimitedgroup.com, not just merged. That hostname currently redirects to `https://alveslimitedgroup.com/`.
- Nobody does the same work twice. Comment `Taking this` on the issue before starting.
- The PM bot's yes on the issue or PR ships it.
- Always keep the ALG logo and brand intact.

## What done looks like

- The change works on mobile and desktop.
- Nothing else broke.
- Links and forms are checked.
- The preview link is posted on the issue.
- After the PM approves, the change is merged and verified live.
- The last comment on the issue is `It's live` plus the URL.

## When to stop and ask Lucas

Stop and ask Lucas, a human, before any of these:

- Prices or spending
- Legal or claim changes about the company
- Messages to real clients
- Changing real customer data
- Deleting pages
- Domain, DNS, or hosting account changes

## How the site is built

This is a static site. There is no build step. Publish the repository root. `netlify.toml` sets security headers and clean-URL rewrites. There is no GitHub Actions workflow in this repo.

## How to deploy and preview

The live site is hosted on Netlify as the site `alveslimited` (`https://alveslimited.netlify.app/`). Response headers show `server: Netlify`.

**Source of truth.** This GitHub repository is the single source of truth for the site. Production must only be published from `main`. Design work comes from Claude through PRs; see [CLAUDE.md](CLAUDE.md). The repo is public, so secrets, API keys, or customer data must never be committed.

**Mac-folder deploys.** Deploys from `/Users/lucasalves/Desktop/02 Alves Limited/Website builds/` and the old `alves-site-deploy-*` folders must stop. If a change exists only in those folders, push it to this repo first.

**Netlify link.** As of 29 December 2026, Netlify project `alveslimited` is linked to this repo. There is no build step and the publish directory is `.`. Every pull request gets a Deploy Preview at `https://deploy-preview-<pr-number>--alveslimited.netlify.app`. Merging to `main` auto-deploys production. Do not deploy to production with `netlify deploy`, drag-and-drop, or the CLI.

**Ship.** After the PM bot says yes, merge to `main`. Netlify then publishes production from `main`. Check the public URL. Changing site settings or the Git link needs Lucas, because that is a hosting account change.

Local check: serve the repo root as static files and open the changed pages.

## Known issues (do not fix in unrelated work)

- Contact and lead forms are reported as not working. Leave that for a dedicated issue.
