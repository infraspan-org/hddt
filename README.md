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

- Every page lives under `app/(site)/[lang]/`. Supported locales are languages only: `en` (default) and `th`. The list is in `lib/i18n.ts`.
- `proxy.ts` redirects paths without a locale (e.g. `/projects`) to the saved `NEXT_LOCALE` cookie, then `Accept-Language`, then `en`. No location detection is used; the browser only remembers the language (cookie) and the theme. Old `/en-au`-style URLs redirect to `/en` or `/th`.
- Countries are Sanity `country` documents, not routes. Each has a page at `/[lang]/locations/[slug]` and appears in the Locations menu, footer and home map. Editors can add more.
- `/studio` and `/api` are excluded from the proxy.

### Old Thailand site (hddthailand.com)

- The proxy redirects `hddthailand.com` (permanent 308) to `hddt.co/th`, keeping the path where an equivalent page exists. The old-to-new URL map is `mapLegacyPath` in `lib/routes.ts`. Add old URLs there when the full list is available.
- The old site is already indexed by Google, so keep redirects correct and don't switch the domain until the Thai pages have real content.

### Content (Sanity)

- Editors work in Sanity Studio at `/studio`. Sanity provides the login, so there's no auth code to write.
- Schemas are in `sanity/schemaTypes/`. Type and field names (the keys) are snake_case. Page text is per language (`en`, `th`). Use `localize(field, lang)` from `sanity/lib/localize.ts` for news and project content, which falls back to English.
- News is global. Each project picks exactly one **country**, and the featured ranks (#1 to #3) are unique across all projects. Query through `sanity/lib/queries.ts`.
- Menu labels and page headings come from the "Site Texts" document, which has one tab per page. Read them with `getSiteText()` and `t(siteText, key, lang)` from `sanity/lib/siteText.ts`. There's no fallback text: an empty value shows the key (e.g. `nav_home`), and a failed Sanity request (or a missing Site Texts document) shows Next.js's 500 page. `next dev` doesn't call Sanity unless `SANITY_IN_DEV=true` is set, and never shows the 500 page for site texts, so the layout can be checked with just the keys. Optional texts that a page leaves out when empty (the search & sharing ones) are read with `optionalText()` instead. To add a key, add the field with a `description` (where it appears on the page) and its tab in `site_text.ts`, and add the key to `SiteTextKey`. Non-text fields (images, and the footer's social media links, which are plain URLs shared by every language) are typed separately on `SiteText`.
- Fetches use the `sanity` cache tag. A Sanity webhook calls `/api/revalidate` (header `x-revalidate-secret`) on publish.
- If you add a page, also add it to the sitemap (`app/sitemap.ts`) and use `pageMetadata` so `hreflang` alternates stay in sync.

### UI and theming (Chakra UI)

- We use **Chakra UI v3**. Docs: <https://chakra-ui.com/docs>. Build UI with its components and style props rather than custom CSS.
- Colours, fonts and radii are defined in `theme/`: `colors.ts` (brand, secondary, accent and gray scales), `fonts.ts` (`next/font` setup) and `system.ts` (tokens and semantic tokens). Use `colorPalette="brand"` (primary), `"secondary"` or `"accent"` on components instead of hardcoded hex values.
- The design is boxy: all radii are `0`.
- Dark mode is supported through `next-themes`. Use semantic tokens (`bg`, `fg`, `brand.solid`, `brand.fg`) so both modes work. The light/dark toggle is in the navbar (`components/layout/nav-bar.tsx`). Icons come from `react-icons` (Lucide set, `react-icons/lu`).
- Chakra components that use hooks or state need `'use client'`.

### Text that stays in the repo

Fixed strings (aria-labels, validation messages, error pages) should not be hardcoded in English. Put them in per-locale dictionaries in the repo and look them up by `lang`. Anything the client might want to reword goes in Sanity.

### Next.js caching

`cacheComponents` is enabled, so anything that fetches data or reads `params` must be inside `<Suspense>`. Follow the pattern in `app/(site)/[lang]/news/page.tsx`.

## Environment variables

See `.env.example`. Set these in Vercel for preview and production:

| Variable                        | Purpose                                  |
| ------------------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project                           |
| `NEXT_PUBLIC_SANITY_DATASET`    | Dataset, normally `production`           |
| `SANITY_REVALIDATE_SECRET`      | Shared secret for the revalidate webhook |

## Project layout

`app/` only holds routes (`page.tsx`, `layout.tsx`, `route.ts`). Everything else lives in the root folders below.

```
app/(site)/[lang]/       pages: one folder per URL (projects, news/[slug], ...)
app/studio/              embedded Sanity Studio
app/api/revalidate       Sanity webhook endpoint
app/sitemap.ts           sitemap with hreflang
components/ui/           generic building blocks (Section, CardCarousel, CmsImage, ...) and the Chakra provider
components/layout/       site chrome on every page: nav, footer, page header, scroll helpers
components/home/         home page sections and their skeletons
components/<page>/       components used by one page: about, capabilities, fleet, news, projects
hooks/                   shared React hooks
theme/                   Chakra theme: colours, fonts, radii
lib/                     helpers: i18n, routes, metadata, news formatting, images
proxy.ts                 locale redirects and the hddthailand.com redirect
sanity/                  Sanity env, schemas and fetch helpers
sanity.config.ts         Studio configuration
```
