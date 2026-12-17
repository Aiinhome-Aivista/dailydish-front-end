# MyDishWizard – Audit Report (Phase 1: Project Analysis + Prioritized Action Plan)

Date: 2026-12-17 · Scope inspected: `dailydish-front-end` (this repo) and the live site https://mydishwizard.com/
Not inspected: **backend source and database** (not in this workspace; the API is a separate service). Nothing below about the backend, DB schema, rate limiting, password hashing, CORS or SQL injection can be claimed until that code is provided.
Status legend: ✅ done this session · 🔧 recommended · ⛔ needs external access/decision. No item here has been deployed.

## 1. Architecture (discovered from source)

| Area | Finding |
|---|---|
| Frontend | React 19 + TypeScript, Vite 7, Tailwind 4, react-router-dom 7, framer-motion, PrimeReact, lucide-react. ~113 TS/TSX files. Client-side-rendered SPA; code-split with `React.lazy`. |
| Structure | `src/features/{auth,chat,community,landingpage,pantry,admin,splashscreen}`, `components`, `routes`, `shared`, `lib`, `config`, `legal`, `support`. |
| Build | `vite build && node scripts/generate-route-html.mjs` – the script writes per-route HTML (meta tags), `sitemap.xml`, `sitemap-blog.xml`, `robots.txt`. ✅ Now also server-renders 14 public pages into the HTML (see §3). |
| Hosting | LiteSpeed (Apache-compatible `.htaccess`). API host in `.env` is a separate domain (nginx). |
| Backend API | ~35 endpoints called from `src/config/endpoints.ts`: auth (`/login`, `/register`, `/google-auth`, OTP password reset, `/captcha`), AI (`/generate-recipe`, `/generate-recipe-details`, `/generate-dish-image`, `/doctor-foody/chat`), saved menus/meals, community feed/posts, admin (`/admin/*`, including `/admin/llm-config`). Backend language/DB unknown. |
| AI | Provider is configured server-side through an admin "LLM config" screen (Ollama/Groq/others selectable). Prompts/validation logic live in the backend → not reviewed. |
| Auth | Email+password, Google OAuth (`@react-oauth/google`), captcha, Bearer JWT-style token kept in `localStorage` (`token`, `user_id`, `username`, `token_timestamp`); separate `admin_token`. |
| Analytics | GTM container loaded in `index.html`. No GA4 events found in code (only a `gtag` stub). |
| Tests | **None** (no test runner or test files). `npm run lint` fails: 131 errors, 14 warnings. |

## 2. Findings

### Critical / High
| ID | Category | Sev | Evidence | Recommended fix | Status |
|---|---|---|---|---|---|
| SEO-01 | Crawlability | Critical | Live HTML `<body>` was only a hidden `<h1>`; all content needed JS. | Pre-render public pages at build time. | ✅ implemented, **not deployed** |
| SEO-02 | Sitemap | Critical | `/sitemap-blog.xml` returned `index.html` (HTTP 200 soft 404). | Generate real XML at build. | ✅ implemented, not deployed |
| SEO-03 | Duplicate host | High | `https://www.mydishwizard.com/` returned 200 (canonicals are non-www). | 301 www → non-www in `.htaccess`. | ✅ implemented, not deployed |
| SEC-01 | Dependencies | High | `npm audit --omit=dev`: 19 vulns (1 critical, 17 high, 1 moderate) incl. `axios`, `react-router-dom`/`react-router`, `react-dom`, `vite`, `prime-react`, `postcss`, `rollup`. Many are transitive via the unused-looking `prime-react` package. | Review each advisory; `npm audit fix`; remove `prime-react` (distinct from `primereact`) if unused; re-test. Note: several advisories affect dev-server/build only. | 🔧 |
| SEC-02 | Headers | High | Live response has **no** CSP, HSTS, X-Content-Type-Options, Referrer-Policy or Permissions-Policy. | Add via `.htaccess` (`mod_headers`). CSP must allow GTM, Google Fonts, Google OAuth, API host, image hosts → needs testing in report-only first. | 🔧 |
| SEC-03 | Token storage | High | JWT-like token and admin token in `localStorage` (`src/lib/axiosApi.ts`) – readable by any XSS. No `dangerouslySetInnerHTML`/`eval` found (good), but CSP is absent (SEC-02). | Prefer httpOnly+SameSite cookies (needs backend change); short-lived tokens; CSP. | 🔧 / ⛔ backend |
| SCH-01 | Schema accuracy | High | Community `Recipe` JSON-LD publishes `aggregateRating` with `ratingCount: '1'` derived from the post's single rating, and no ingredients/instructions/times/nutrition. Google's Recipe guidance requires real recipe data; a one-vote rating risks a structured-data policy issue. | Remove `aggregateRating`, or only emit `Recipe` when ingredients + instructions exist in the feed. | 🔧 |
| FUN-01 | Quality | High | No automated tests; AI/allergen/nutrition/auth flows unverified. | Needs backend access + test accounts to test properly (Phase 7). | ⛔ |

### Medium
| ID | Category | Evidence | Fix | Status |
|---|---|---|---|---|
| SEO-04 | Content/H1 | Explore page H1 had no keyword ("Mind Blowing Recipes Await"). | Now "Easy Homemade Recipes from Your Ingredients". | ✅ |
| SEO-05 | Duplicate URL | `/How-it-Works` mixed case; lowercase variant not redirected on Linux. | 301 `/how-it-works` → `/How-it-Works`. (Longer term: migrate to a lowercase canonical with 301 from the old URL – needs sitemap/links update.) | ✅ (redirect), 🔧 lowercase migration |
| SEO-06 | Duplicate URL | `/faq` and `/help-center` render the same page; static canonical `/faq`, runtime (`usePageSEO`) `/help-center`. | Pick one canonical (recommend `/help-center`), 301 the other, remove from sitemap, align script + component. | 🔧 |
| SEO-07 | Duplicate URL | `/signup` renders the homepage with canonical `/`. Acceptable, but not in robots/sitemap. | Leave, or 301 to `/`. | 🔧 |
| SEO-08 | Metadata | `meta keywords` ignored by Google; `og:image`/twitter image is static for all pages; Twitter card tags only partly updated at runtime. | Low value; keep. Per-page OG image only if meaningful. | 🔧 low |
| SEO-09 | Missing schema | Only `WebApplication` (home) and `Recipe` (posts) exist. No `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage`. | Add Organization+WebSite on home; FAQPage on Help Center only where the visible FAQ matches; breadcrumbs on `/blog/:slug`. | 🔧 |
| SEO-10 | Blog posts | `/blog/<slug>` not pre-rendered; page also depends on API. 4 posts exist now. | Pre-render at build from the API feed (needs a stable public API at build time) or server-side route. | 🔧 |
| SEO-11 | Alt text | 27 `<img>`; 8 have no `alt` on the same line (admin pages, community cards, app layout). | Review each; add meaningful alt (empty alt for decorative). | 🔧 |
| SEO-12 | llms.txt | Present. It is only a convenience file – no evidence it influences Google or AI answers. | Keep; do not rely on it. | – |
| PERF-01 | Headers | `cache-control: public, max-age=0` on HTML (fine). Static asset caching rules exist in `.htaccess`; not measured live. | Measure with Lighthouse/PageSpeed on the production URL. | 🔧 |
| PERF-02 | Bundle | Main chunk 446 kB (134 kB gzip), motion 131 kB; Material Symbols + Montserrat loaded from Google Fonts; both `motion` and `framer-motion` listed in deps. | Measure real CWV first; then remove duplicate animation lib, subset icon font. | 🔧 |
| TRUST-01 | Claims | Visible copy says "Join 50,000+ home chefs", "50K+ Recipes Created", "98% Satisfaction", "10k+ Active dr.Foodies". GA shows ~85 users/week. Unsupported statistics conflict with your own rule against fabricated stats and with Google/FTC-style trust guidance. | Replace with verified numbers or remove. **Needs your decision** – this is existing product copy, so I haven't changed it. | ⛔ decision |

### Low
| ID | Category | Evidence | Status |
|---|---|---|---|
| DEV-01 | Lint | 131 errors / 14 warnings from `eslint .` (mostly react-refresh/export rules, hooks rules). Not blocking the build. | 🔧 |
| DEV-02 | Logging | 42 `console.log/error` calls in `src`. | 🔧 |
| DEV-03 | Config | `BASE_URL` falls back to `http://127.0.0.1:5000` if `VITE_API_BASE_URL` is unset; `.env` is git-ignored and not tracked (verified), so no secrets are in the repo; it contains commented-out alternative API hosts. No localhost URL appears in SEO metadata. Make sure production builds always set `VITE_API_BASE_URL`. | 🔧 low |
| DEV-04 | Repo | `src/ssr-entry.tsx`, build-script changes, `.htaccess` and Carousel fix are uncommitted. | commit when you approve |

## 3. Work completed this session (all local, uncommitted, not deployed)
1. `scripts/generate-route-html.mjs`: real `sitemap-blog.xml` (empty-but-valid fallback), server-rendered body for `/` + 13 public routes.
2. `src/ssr-entry.tsx` (new), `Carousel.tsx` (`window` guard).
3. `public/.htaccess`: www → non-www 301; `/how-it-works` → `/How-it-Works` 301 (existing rules kept).
4. `ExploreRecipes.tsx`: keyword-bearing H1.
Validation: `npm run build` succeeded; the 14 generated HTML files each contain one `<h1>`, one `<title>`, the app script. **Not yet validated:** redirects (need a real Apache/LiteSpeed server), live Search Console behaviour, visual check of the pre-rendered pages.

## 4. Prioritized action plan
1. **Deploy** items in §3 (needs your approval) → verify with `curl`, then Search Console: resubmit both sitemaps, Request indexing for `/`, `/explore-recipes`.
2. **Quick, low-risk code fixes:** SCH-01 (remove one-vote `aggregateRating`), SEO-06 (`/faq` canonical decision), SEO-09 (Organization/WebSite schema; FAQPage on help center only if content matches), SEO-11 (alt text), SEC-01 (dependency updates + rebuild + smoke test).
3. **Security headers (SEC-02)** in report-only mode first, then enforce.
4. **TRUST-01:** decide what to do with unverified statistics.
5. **Need from you for Phases 7–9 & 13:** backend repo (+ DB schema), a staging environment/test accounts, and approval to run generation tests against the LLM provider (costs/rate limits).
6. **Measure** performance with PageSpeed Insights / Lighthouse on the live URL before any optimization (PERF-01/02). No CWV claims until then.
7. **Analytics (Phase 12):** GTM is present; GA4 event wiring (`signup`, `recipe_generation_*`, etc.) can be added through a small `track()` helper without sending ingredient text.

## 5. Scope notes on the master prompt
Phases 7 (functional/AI/allergen/nutrition/meal plan), 9 (backend security), parts of 10 (API/DB performance) and 13 cannot be honestly completed from the frontend alone. Reports 2–7 (Technical SEO, GEO/AEO, Security, Performance, Functional Test, Deployment Checklist) will be created as each phase is actually executed, containing only evidence gathered.
