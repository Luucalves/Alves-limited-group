Read this before changing `netlify.toml`, clean URLs, or security headers.

# Redirects and headers

Do not change redirects or security headers in `netlify.toml` without saying so clearly in the PR.

`netlify.toml` sets security headers on `/*`:

- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=(), usb=()`
- A Content-Security-Policy that allows self, inline script/style, Google Tag Manager, Google Fonts, and Google Analytics/Ads hosts. `form-action` is `'self'`.

Clean-URL rewrites (`status = 200`) map each path to its `.html` file:

- `/pt` → `/pt.html`
- `/es` → `/es.html`
- `/visto-de-estudante-espanha` → `/visto-estudante-espanha.html`
- `/cartao` → `/cartao.html`
- `/menu` → `/menu.html`
- `/study-abroad` → `/study-abroad.html`
- `/estudar-no-estrangeiro` → `/estudar-no-estrangeiro.html`
- `/estudiar-en-el-extranjero` → `/estudiar-en-el-extranjero.html`
- `/candidatura-ucas` → `/candidatura-ucas.html`
- `/solicitud-ucas` → `/solicitud-ucas.html`
- `/pre-season-europe` → `/pre-season-europe.html`
- `/pre-temporada-europa` → `/pre-temporada-europa.html`
- `/pretemporada-europa` → `/pretemporada-europa.html`
- `/summer-camps-england` → `/summer-camps-england.html`
- `/acampamento-futebol-inglaterra` → `/acampamento-futebol-inglaterra.html`
- `/campamento-futbol-inglaterra` → `/campamento-futbol-inglaterra.html`
- `/privacidade` → `/privacidade.html`
- `/privacidad` → `/privacidad.html`
- `/privacy` → `/privacy.html`

There is no `_redirects` or `_headers` file. `www.alveslimitedgroup.com` redirects to `https://alveslimitedgroup.com/`.
