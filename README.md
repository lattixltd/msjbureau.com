# msjbureau.com

Website for MSJ Bureau De Change Ltd, built with [Astro](https://astro.build) and [Radix UI](https://www.radix-ui.com) primitives.
Everything on the site comes from files in `src/content/`, so most updates need no code changes.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321 (Astro picks the next free port if taken)
npm run build    # static site in dist/
npm run preview  # serve the built site
npm run check    # type and content checks
```

The build fails with a clear message if a content file is missing a required field. That's on purpose: it stops a broken page going live.

## Updating content

| What | File | Notes |
|---|---|---|
| **Today's rates** | `src/content/rates.json` | Set `buy`, `sell` and `updated` for each currency. Rates show on the site only when every rate is above 0 **and** `sample` is `false` (or removed). `per` is how many units the rate is for (CFA is per 1,000). |
| **Branches** | `src/content/branches.json` | One entry per branch. `hours` uses `"08:00-18:00"` or `null` for closed. `region` must match an id in `regions.json`. Add `location: { "lat": 13.45, "lng": -16.68 }` for exact directions. The branch count across the site updates automatically. |
| **Regions** | `src/content/regions.json` | `map.x` / `map.y` place the dot on the schematic map. |
| **Products** | `src/content/products/*.md` | One file per product. `category` must match `product-categories.json`. Optional `price` (dalasi), `image` (put the photo in `src/assets/images/` and use a relative path such as `../../assets/images/my-photo.jpg`), `featured`, and `availableAt` (list of branch ids; empty = every branch). Set `draft: true` to hide. |
| **Product categories** | `src/content/product-categories.json` | |
| **Services** | `src/content/services/*.md` | `short` is the label on branch cards. |
| **FAQs** | `src/content/faqs.json` | `topic` groups them on /help. `home: true` shows it on the home page. |
| **News** | `src/content/news/*.md` | `draft: true` hides a post. |
| **Jobs** | `src/content/jobs/*.md` | Copy `example-cashier.md` and set `open: true`. |
| **Team** | `src/content/team.json` | |
| **Testimonials** | `src/content/testimonials.json` | `published: false` hides one. |
| **Partners** | `src/content/partners.json` | |
| **Text pages** | `src/content/pages/*.md` | About, Careers, Safety, Terms, Privacy, Complaints. Any new file here becomes a page at `/<file-name>/`. |
| **Phone, WhatsApp, email, address** | `src/content/settings.json` | `whatsapp` is digits only, with country code. |

The schema for every collection is in `src/content.config.ts`.

## Languages (English, Wolof, Mandinka)

Every page exists in three languages: English at `/`, Wolof at `/wo/` and Mandinka at `/mnk/` (e.g. `/wo/branches/basse/`).
The language dropdown in the header (next to the menu button on phones) keeps you on the same page.
Anything not yet translated shows in English, and the page shows a small "translation coming soon" notice until that language is complete.

**Interface text** (menus, buttons, headings, form labels): `src/content/translations/en.json` is the master list.
Translate by adding the same keys to `wo.json` or `mnk.json` — any key you leave out stays in English. Keep `{placeholders}` as they are:

```json
{ "nav.rates": "…", "home.heroAccent": "… {count} …" }
```

**Page text** (services, text pages, news, products, jobs): create a file with the same name under
`src/content/translations/<lang>/<collection>/`, e.g. `src/content/translations/wo/services/exchange.md`.
Put only the text fields in the front matter (`title`, `summary`, `short`, `tag`, `eyebrow`, `name`, `imageAlt`, `location`) and the translated body below.
Images, prices and order come from the English file.

**JSON text** (FAQs, regions, product categories, partners, team roles, testimonials, rate names, site tagline/description): add an `i18n` block to the entry:

```json
{ "id": "collect-id", "question": "What do I need…?", "answer": "…", "i18n": { "wo": { "question": "…", "answer": "…" } } }
```

**Hide a language** until it is ready: set `listed: false` for it in `src/i18n/config.ts`. Its pages are still built but the switcher and search-engine links leave it out.

Translations must come from MSJ or a native speaker — don't machine-translate money and safety instructions.
WhatsApp messages sent to MSJ (`msg.*` keys) are translatable too; leave them in English if staff prefer to receive English.

## How it's built

- `src/pages/[...lang]/` — one file per route, built once per language. Branch, service, product and news pages are generated from content.
- `src/i18n/` — language list, translation lookup (`getT`) and content helpers (`getLocalizedCollection`, `loc`).
- `src/components/react/` — the few interactive parts, each a React island built on Radix primitives: `RatesCard` (Tabs, Select), `BranchFinder` (ToggleGroup, Toggle), `Faq` (Accordion), `MobileNav` (Dialog). Only these ship JavaScript.
- Everything else is static HTML.
- `src/lib/hours.ts` — "open now" logic (Gambia is GMT all year, so it uses UTC).
- Forms (business call-back, rate alerts) open WhatsApp with the message filled in — no server needed.
- Images in `src/assets/images/` are resized and converted to WebP at build time.

## UI components — one look everywhere

Static pages and React islands share one component layer, so a button, badge or field looks identical whether Radix renders it or plain HTML does.

- `src/styles/tokens.css` — Radix Colors scales (slate, green, amber, tomato) plus an MSJ navy scale as the accent, and numbered space / radius / font-size scales in the Radix Themes style.
- `src/styles/ui.css` — the components: `ui-button`, `ui-badge`, `ui-toggle`, `ui-card`, `ui-callout`, `ui-text-field`, `ui-select-trigger`, `ui-tabs-*`, `ui-accordion-*`, `ui-sheet`, `ui-table`, `ui-link`. States use the same attributes Radix sets (`data-state="on"`, `data-state="open"`, `data-highlighted`), so `<a class="ui-toggle" data-state="on">` matches a Radix `<Toggle pressed>`.
- Modifiers: colour `ui-amber` `ui-green` `ui-gray` `ui-tomato` `ui-white`; variant `ui-soft` `ui-outline` `ui-ghost` `ui-surface` `ui-solid`; size `ui-size-1` `ui-size-2`. Put `ui-dark` on a navy section and toggles/links switch to their on-dark look.
- `src/lib/ui.ts` — typed class builders (`button({ color: 'amber' })`, `badge(...)`) used by both Astro and React.
- `src/components/ui/` — Astro wrappers: `<Button>`, `<Badge>`, `<Callout>`.

New components belong in `ui.css` (look) with layout-only CSS next to the component that uses them.

## Deploying (static site)

`npm run build` writes plain HTML, CSS, JS and images to `dist/` — there is no server or database. Node 24 is used for the build.

**GitHub Pages** — `.github/workflows/deploy.yml` builds and publishes on every push to `main`.

> **Currently in preview mode:** the workflow builds for the project URL https://lattixltd.github.io/msjbureau.com/
> (`SITE_URL`, `BASE_PATH`) and adds a `noindex` tag (`PUBLIC_NOINDEX`) so the client can review it without search engines picking it up.
> When the domain goes live, delete those three `env` lines in `deploy.yml`, then follow step 2 below.
> In page code, always build internal links with `L()` / `localize()` (or `withBase()` for files) so they work under both addresses.
1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Custom domain: `public/CNAME` already contains `msjbureau.com`. Point DNS at GitHub Pages (A records to GitHub's IPs, or a CNAME for `www` to `lattixltd.github.io`) and tick "Enforce HTTPS".

**DigitalOcean App Platform** — `.do/app.yaml` describes a static site (build `npm ci && npm run build`, output `dist`, 404 page, domains).
- Dashboard: Create App → GitHub → this repo; it picks up the spec. Or: `doctl apps create --spec .do/app.yaml`.
- Static sites on App Platform are on the free tier (up to 3).

Pick one host. If you use DigitalOcean, delete the GitHub workflow (or vice versa) so both don't claim the domain. `public/CNAME` is harmless on DigitalOcean.
