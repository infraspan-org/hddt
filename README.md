# HDDT International website

Website for HDDT (horizontal directional drilling specialists) at **hddt.co**, the international hub for Australia, Thailand and Guyana. Built with Next.js (App Router), Sanity as the CMS, and [Chakra UI](https://chakra-ui.com/docs) as the component library.

## Read this first: workflow

- **Open pull requests against `release/mvp1` only. Never open one against `main`.**
- Merging to `release/mvp1` triggers a Vercel preview deployment: <https://hddt-git-release-mvp1-infraspan-org.vercel.app/>
- **Merging to `main` deploys to production (hddt.co).** We only merge `release/mvp1` into `main` once the whole MVP is finished and reviewed.
- Until then, **hddt.co must keep showing only the single maintenance page.** Don't merge anything to `main` that changes that.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values (ask for the Sanity project ID)
npm run dev                  # http://localhost:3000
npm run lint
npm run format               # prettier (also runs automatically on staged files at commit, via husky)
npm run build                # run this before opening a PR
```

Without `NEXT_PUBLIC_SANITY_PROJECT_ID` the site still runs and falls back to hardcoded text, with no CMS content.

> This is Next.js 16 and differs from older versions (for example `proxy.ts` replaces `middleware.ts`, and `cacheComponents` is on). Read the docs in `node_modules/next/dist/docs/` before writing code.

## Things to know

### Routing and locales

- Every page lives under `app/[lang]/`. Supported locales: `en-au` (default), `en-th`, `th-th`, `en-gy` (always lowercase). The list is in `lib/i18n.ts`.
- `proxy.ts` redirects paths without a locale (e.g. `/projects`) to the best one: saved `NEXT_LOCALE` cookie, then Vercel's country header, then `Accept-Language`, then `en-au`.
- A locale has two parts: the language (`en`, `th`) and the market (`AU`, `TH`, `GY`). Text is stored per language. Content visibility is per market (`marketOf("th-th")` is `TH`).
- `/studio` and `/api` are excluded from the proxy.

### Old Thailand site (hddthailand.com)

- The proxy redirects `hddthailand.com` (permanent 308) to `hddt.co/en-th` or `/th-th`, keeping the path where an equivalent page exists. The old-to-new URL map is `mapLegacyPath` in `lib/routes.ts`. Add old URLs there when the full list is available.
- The old site is already indexed by Google, so keep redirects correct and don't switch the domain until the Thai pages have real content.

### Content (Sanity)

- Editors work in Sanity Studio at `/studio`. Sanity provides the login, so there's no auth code to write.
- Schemas are in `sanity/schemaTypes/`. Type and field names (the keys) are snake_case. Page text is per language (`en`, `th`). Use `localize(field, lang)` from `sanity/lib/localize.ts` for news and project content, which falls back to English.
- News posts and projects have a required **Show in markets** field. Always query through `sanity/lib/queries.ts`, which filters on `$market in markets`, so Thai-only content never shows on other countries' routes.
- Menu labels and page headings come from the "Site text" document, which has one tab per page. Read them with `getSiteText()` and `t(siteText, key, lang)` from `sanity/lib/siteText.ts`. There's no fallback text: an empty value, or a failed Sanity request, shows the key (e.g. `nav_home`). To add a key, add the field with a `description` (where it appears on the page) and its tab in `site_text.ts`, and add the key to `SiteTextKey`.
- Fetches use the `sanity` cache tag. A Sanity webhook calls `/api/revalidate` (header `x-revalidate-secret`) on publish.
- If you add a page that depends on a market, also keep the sitemap (`app/sitemap.ts`) and `hreflang` alternates in sync. Only list the locales where the page exists, using `localeAlternates` and `localesForMarkets` in `lib/routes.ts`.

### UI and theming (Chakra UI)

- We use **Chakra UI v3**. Docs: <https://chakra-ui.com/docs>. Build UI with its components and style props rather than custom CSS.
- Colours, fonts and radii are defined in `theme/`: `colors.ts` (brand, secondary, accent and gray scales), `fonts.ts` (`next/font` setup) and `system.ts` (tokens and semantic tokens). Use `colorPalette="brand"` (primary), `"secondary"` or `"accent"` on components instead of hardcoded hex values.
- The design is boxy: all radii are `0`.
- Dark mode is supported through `next-themes`. Use semantic tokens (`bg`, `fg`, `brand.solid`, `brand.fg`) so both modes work. The light/dark toggle is in the navbar (`app/[lang]/nav-bar.tsx`). Icons come from `react-icons` (Lucide set, `react-icons/lu`).
- Chakra components that use hooks or state need `'use client'`.

### Text that stays in the repo

Fixed strings (aria-labels, validation messages, error pages) should not be hardcoded in English. Put them in per-locale dictionaries in the repo and look them up by `lang`. Anything the client might want to reword goes in Sanity.

### Next.js caching

`cacheComponents` is enabled, so anything that fetches data or reads `params` must be inside `<Suspense>`. Follow the pattern in `app/[lang]/news/page.tsx`.

## Environment variables

See `.env.example`. Set these in Vercel for preview and production:

| Variable                        | Purpose                                  |
| ------------------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project                           |
| `NEXT_PUBLIC_SANITY_DATASET`    | Dataset, normally `production`           |
| `SANITY_REVALIDATE_SECRET`      | Shared secret for the revalidate webhook |

## Project layout

```
app/[lang]/        pages (home, projects, contact-us, gallery, news, news/[slug])
app/studio/        embedded Sanity Studio
app/api/revalidate Sanity webhook endpoint
app/sitemap.ts     sitemap with per-market hreflang
components/ui/     Chakra provider and Emotion SSR registry
components/        shared components (logo link)
theme/             Chakra theme: colours, fonts, radii
lib/i18n.ts        locales and locale detection
lib/routes.ts      nav items, hreflang helpers, legacy URL map
proxy.ts           locale redirects and the hddthailand.com redirect
sanity/            Sanity env, schemas and fetch helpers
sanity.config.ts   Studio configuration
```
