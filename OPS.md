# OPS

Standing instructions for every engineer run on the Alves Limited Group website.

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

This is a static site. There is no build step. The repository root is the publish directory (`netlify.toml`: `publish = "."`). There is no GitHub Actions workflow in this repo.

## How to deploy and preview

The live site is hosted on Netlify as the site `alveslimited` (`https://alveslimited.netlify.app/`). Response headers show `server: Netlify`.

**Production today.** The public site is serving files that are newer than this GitHub repo. The repo was imported on 28 November 2026. The live homepage, `/pt`, `/es`, and the `/home/` assets are a later A·Connect site that is missing from this repo. The live sitemap `lastmod` is 29 December 2026. GitHub shows no Netlify commit status on `main`. Treat a merge to `main` as unpublished until the public URL shows the change.

**Private preview.** When this repo is connected to that Netlify site with Deploy Previews on, a pull request gets a preview at `https://deploy-preview-<pr-number>--alveslimited.netlify.app`. Until that Git connection is confirmed, wait for a real preview URL before calling the work ready. A draft preview can also be made with `netlify deploy` after Netlify login. This environment is logged out of Netlify and has no Netlify token.

**Ship.** After the PM bot says yes, publish the change to the Netlify site and check the public URL. Connecting Git, changing site settings, or using a production deploy needs Lucas, because that is a hosting account change. Publishing the current `main` would replace the live homepage, so sync production into git first.

Local check: serve the repo root as static files and open the changed pages.

## Known issues (do not fix in unrelated work)

- Contact and lead forms are reported as not working. Leave that for a dedicated issue.
- This repo is behind the live site. Syncing production into git is a separate task.
