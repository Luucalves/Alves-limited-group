Read this before changing any form, field, honeypot, or form submit handler.

# Forms

Do not change Netlify Forms names or field names, or form attributes (`data-netlify`, honeypot), without saying so clearly in the PR.

Every published Netlify form uses `method="POST"`, `data-netlify="true"`, `netlify-honeypot="bot-field"`, a hidden `bot-field`, and a hidden `form-name` matching the form `name`. Keep those attributes. Netlify strips `data-netlify` and the honeypot attribute on publish; keep them in the repo source.

Contact and lead forms are reported as not working. Leave that for a dedicated issue. Do not submit real customer enquiries while testing.

`catalog/studio.html` has a form with no Netlify name. It is not a Netlify Form.

## Form names and fields

| Form name | Pages | Fields |
|---|---|---|
| `aconnect-home` | `index.html`, `pt.html`, `es.html` | `form-name`, `subject`, `bot-field`, `name`, `company`, `email`, `phone`, `message`, `consent` |
| `connect-quote` | `connect.html` | `bot-field`, `form-name`, `name`, `company`, `email`, `phone_code`, `phone`, `country`, `services`, `message`, `consent` |
| `vsf-contact` | `vsf.html` | `bot-field`, `form-name`, `name`, `whatsapp`, `email`, `subject`, `message`, `consent` |
| `vsf-booking` | `vsf.html` | `bot-field`, `form-name`, `name`, `email`, `phone_code`, `phone`, `service`, `availability`, `consent` |
| `study-abroad-en` | `study-abroad.html` | `bot-field`, `form-name`, `name`, `email`, `phone_code`, `phone`, `country`, `level`, `destinations`, `message`, `consent` |
| `study-abroad-pt` | `estudar-no-estrangeiro.html` | same as `study-abroad-en` |
| `study-abroad-es` | `estudiar-en-el-extranjero.html` | same as `study-abroad-en` |
| `propath-profile` | `propath.html` | `bot-field`, `form-name`, `name`, `whatsapp`, `email`, `interest`, `age`, `message`, `consent` |
| `propath-contact` | `propath.html`, `summer-camps-england.html`, `acampamento-futebol-inglaterra.html`, `campamento-futbol-inglaterra.html`, `pre-season-europe.html`, `pre-temporada-europa.html`, `pretemporada-europa.html` | `propath.html` also has `phone_code`; the other pages use `name`, `email`, `phone`, `subject`, `consent` plus honeypot and `form-name` |
| `demo-request` | `menu.html`, `cartao.html` (hidden) | `bot-field`, `form-name`, `source`, `name`, `business`, `email`, `phone`, `city`, `consent` |

Homepage `subject` values differ by language page: English `New enquiry from the A·Connect website`, Portuguese `... (Portuguese page)`, Spanish `... (Spanish page)`.
