Read this before previewing, merging, or publishing, or when a deploy or preview fails.

# Deploy and previews

This is a static site. There is no build step. Publish the repository root. There is no GitHub Actions workflow in this repo.

The live site is hosted on Netlify as the site `alveslimited` (`https://alveslimited.netlify.app/`). Response headers show `server: Netlify`.

As of 29 December 2026, Netlify project `alveslimited` is linked to this repo. The publish directory is `.`. Every pull request gets a Deploy Preview at `https://deploy-preview-<pr-number>--alveslimited.netlify.app`. Merging to `main` auto-deploys production.

Production must only be published from `main`. After the PM bot says yes, merge to `main`. Netlify then publishes production from `main`. Check the public URL.

Do not deploy to production with `netlify deploy`, drag-and-drop, or the CLI.

Deploys from `/Users/lucasalves/Desktop/02 Alves Limited/Website builds/` and the old `alves-site-deploy-*` folders must stop. If a change exists only in those folders, push it to this repo first.

Local check: serve the repo root as static files and open the changed pages.

Changing site settings or the Git link needs Lucas, because that is a hosting account change.
