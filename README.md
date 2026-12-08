# Mark James Espinosa — Portfolio

A Nuxt 4 portfolio whose content lives in Firestore and is edited from a
single-user dashboard at `/admin`. Pages are server-rendered and cached; the
dashboard is the only place the Firebase web SDK loads.

## Stack

- **Nuxt 4** (Vue 3, TypeScript, Nitro)
- **Tailwind CSS** with a project-specific token set in `app/assets/css/main.css`
- **Firebase** — Authentication (Google), Firestore, Cloud Storage
- **@nuxt/image** for remote image optimisation
- **Vitest** + `@nuxt/test-utils` for unit tests

## Running locally

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```

Open `http://localhost:3000` (the dev server binds `0.0.0.0:3000`, set in
`nuxt.config.ts`). The public site renders from the bundled starter content in
`server/utils/seedContent.ts` until Firebase is configured, so a fresh clone
runs without any credentials.

To use the dashboard:

1. Fill in the `NUXT_PUBLIC_FIREBASE_*` and `NUXT_PUBLIC_ADMIN_EMAIL`
   variables from `.env.example` and restart the server.
2. Visit `/admin` and sign in with the admin Google account.
3. On the overview screen, press **Import starter content** to copy the bundled
   records into Firestore, then edit them from the sections in the sidebar.

If the public variables are missing, `/admin` shows a "Firebase is not
configured" screen instead of the sign-in button. If only
`NUXT_PUBLIC_ADMIN_EMAIL` is missing, it says no admin account is set.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production Nitro build into `.output` |
| `npm run generate` | Static build, deployable from `.output/public` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `vue-tsc` across the project |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |

`postinstall` runs `nuxt prepare` so `.nuxt` types exist after install.

## Testing

Tests are configured in `vitest.config.ts` and split by environment:

| Path | Environment | Covers |
|---|---|---|
| `test/server/` | `node` | `/api/content` fallback and ordering, `/api/seed-data`, sitemap and robots builders |
| `test/nuxt/` | `nuxt` | `usePortfolio`, `useFeaturedProjects`, `useActiveWork` |

```bash
npm test
```

Nuxt auto-imports are not available in the node environment, so server tests
stub them with `vi.stubGlobal` before importing a handler.

## How content flows

The public site never loads the Firebase web SDK. Pages fetch one cached JSON
payload from the server:

```
Visitor ──► Nuxt page ──► GET /api/content ──► Firebase Admin SDK ──► Firestore
                            (300s SWR cache)          │
                                                      └─► seedContent.ts (fallback)
```

`/api/content` falls back per collection: if Firestore has no documents for
`skills`, `experience`, `projects` or `certifications`, that section renders the
bundled starter data. `currentWork` is allowed to be empty and is not
substituted. If a read throws, the whole response is the seed content.

The dashboard is client-only (`/admin/**` is `ssr: false`), so Vite keeps the
Firebase SDK in chunks public visitors never download:

```
Admin ──► /admin (SPA) ──► Firebase Web SDK ──► Firestore + Storage
                              (Security Rules enforce admin-only writes)
```

Writes are authorised by Security Rules, not application code. Bypassing the UI
does not bypass the rules.

### Caching

Configured in `nuxt.config.ts`:

- Public pages (`/`, `/experience`, `/projects`, `/stack`, `/certifications`)
  use ISR with a 60-second revalidation window.
- `/api/content` is cached for 30 seconds with stale-while-revalidate, on top
  of the handler's own `defineCachedEventHandler` settings.
- The dashboard is excluded from SSR and from indexing.

After saving in the dashboard, the public site can lag by up to a minute
before the cached page regenerates.

## API routes and server endpoints

| Endpoint | Method | Returns |
|---|---|---|
| `/api/content` | GET | `PortfolioContent` — `personal` plus the five content collections, sorted by `order` |
| `/api/seed-data` | GET | The bundled starter dataset, so the dashboard can write it without shipping a duplicate copy in the client bundle |
| `/robots.txt` | GET | Generated from `shared/seo.ts`; allows the site, disallows `/admin`, points at the sitemap |
| `/sitemap.xml` | GET | Generated from `shared/seo.ts`; every public route, never `/admin` |

There is no upload endpoint — file uploads go straight from the browser to Cloud
Storage via the web SDK.

## Firestore collections

| Path | Written by | Contents |
|---|---|---|
| `config/site` | Admin | Name, title, summary, photo, email, LinkedIn, GitHub, resume URL, location, availability |
| `projects` | Admin | `title, description, image, tech[], demo, github, featured, order` |
| `experience` | Admin | `role, company, companyLogo, startDate, endDate, description, tech[], order` |
| `skills` | Admin | `name, category, icon, order` |
| `currentWork` | Admin | `title, description, image, active, order` |
| `certifications` | Admin | `title, issuer, issuerLogo, date, description, link, order` |

The field shapes are defined once in `shared/types.ts`. Every collection is
publicly readable and admin-only for writes; records are sorted by `order`,
which the dashboard manages with move up/down buttons.

### Storage

| Path | Accepts |
|---|---|
| `images/` | JPG, PNG, WebP, GIF — under 5 MB |
| `resume/` | PDF — under 10 MB |

Reads are public. Writes require the admin account, and the type and size limits
are enforced in `storage.rules` as well as checked client-side in
`app/composables/useUpload.ts`.

## Admin access

The dashboard has exactly one authorised account, matched by verified email.
There is no claim-on-first-sign-in step:

```
function isAdmin() {
  return request.auth != null
         && request.auth.token.email_verified == true
         && request.auth.token.email == 'jamesespinosamark@gmail.com';
}
```

The same function appears in `firestore.rules` and `storage.rules`. Any other
Google account can complete sign-in — Firebase Authentication has no concept of
this restriction — but every write to a content collection is rejected
server-side.

`app/composables/useAuth.ts` compares the signed-in email with
`NUXT_PUBLIC_ADMIN_EMAIL` as well, but only to show a friendly "this isn't your
account" screen. That check is UX, not security; the page's findings are
enforced by the rules, and the rules cannot read environment variables, which is
why the email is hardcoded in both files.

**To change the admin account:** update the email in `firestore.rules`,
`storage.rules` and `NUXT_PUBLIC_ADMIN_EMAIL`, then republish both rule files.
All three must match.

## Environment variables

Copy `.env.example` to `.env`; each variable there is annotated with where to
find its value.

**Public** — compiled into the client bundle, safe to expose because Security
Rules do the enforcing:

- `NUXT_PUBLIC_FIREBASE_API_KEY`
- `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NUXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NUXT_PUBLIC_FIREBASE_APP_ID`
- `NUXT_PUBLIC_ADMIN_EMAIL`

**Server-only** — the service account, never commit:

- `FIREBASE_CLIENT_EMAIL` — service account email
- `FIREBASE_PRIVATE_KEY` — service account PEM, quoted with `\n` escapes intact
- `FIREBASE_PROJECT_ID` — optional; falls back to
  `NUXT_PUBLIC_FIREBASE_PROJECT_ID`

**Site**

- `SITE_URL` — canonical URLs, Open Graph URLs, sitemap and robots output; also
  exposed to the client. Defaults to `http://localhost:3000`

### Do you need the service account?

`server/utils/firebaseAdmin.ts` returns `null` instead of throwing when the
service account is incomplete, so here is what changes:

| | With the service account | Without |
|---|---|---|
| Public pages | Render Firestore content | Render the bundled starter content — **dashboard edits never appear** |
| Dashboard | Works | Works — it uses the web SDK |
| Uploads | Work | Work — client-side, public bucket |
| `/sitemap.xml`, `/robots.txt` | Work | Work — they only need `SITE_URL` |

The site keeps building and rendering, which is the trap: it looks healthy while
quietly serving starter content. Set the two variables on any deployment where
you want your edits live.

## SEO

- `app/composables/usePageSeo.ts` sets the canonical URL, Open Graph and Twitter
  tags per page, defaulting the image to the profile photo and then
  `public/og-default.png`.
- `app/app.vue` adds a `Person` JSON-LD block built from the live content.
- `shared/seo.ts` is the single list of public routes, consumed by both the
  sitemap and robots endpoints, so a new page only needs one entry there.
- `/admin` is client-only, disallowed in `robots.txt` and marked `noindex`.

## Deployment

Vercel, Netlify and a plain Node host are covered in [DEPLOYMENT.md](./DEPLOYMENT.md).
The short version:

```bash
npm run build
node .output/server/index.mjs
```

Set every variable from `.env.example` in the host's environment settings, and
publish `firestore.rules` and `storage.rules` before signing in.

## Project layout

```
app/
  components/{admin,site,ui}/   UI, split by audience
  composables/                  data access and auth helpers
  layouts/                      default (public) and admin shells
  lib/firebase.ts               lazily built web SDK handles
  pages/                        public routes and /admin screens
  utils/techIcon.ts             maps tech tags to Stack icons
server/
  api/                          /api/content, /api/seed-data
  routes/                       /robots.txt, /sitemap.xml
  utils/                        Admin SDK init, starter content
shared/                         types and SEO builders used by both sides
test/                           Vitest suites (server and nuxt environments)
```
