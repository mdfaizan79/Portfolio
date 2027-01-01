# MD Faizan — Portfolio

Production-ready portfolio for MD Faizan, a Software Engineer building safety-critical embedded software (FADEC control systems at TCS) and full-stack AI applications.

The site is built around a cinematic "control system" aesthetic with dark and light themes, an interactive turbine simulation in the hero, a V-model experience section, a skills routing map, URL-synced project filters, full case-study pages, a streaming AI assistant, a command palette, and a hardened contact form.

All content is **fact-only**. Anything that has not been supplied yet is rendered as a clearly labelled placeholder rather than an invented URL, metric, screenshot, or paragraph. `npm run check:content` lists every pending input.

---

## Features

### Home page
- **Header** — monogram, section nav with sliding active indicator, command-palette button, theme toggle, and resume download. Transparent at the top, compact and blurred after scrolling. Below 1024px it becomes a full-screen, focus-trapped menu.
- **Hero** — `H1` "MD Faizan", value statement, summary, primary actions (View projects, Download resume, Contact me), socials, and a signature simulation panel: React Three Fiber turbine, throttle lever, N1/EGT gauges, and a response curve. Server-rendered text and a static poster are shown before 3D loads; the panel is explicitly labelled "Illustrative simulation".
- **Experience** — interactive six-stage V-model (requirements → design → implementation → unit/integration → verification → validation) linked to TCS work, tools, constraints, and a compliance note. No scroll pinning.
- **Projects** — two large alternating featured layouts for MockInterviewAI and Family Care with honest pending links/demo/code, URL-synced filters (`?filter=ai|fullstack|healthcare`; All removes the param), shared-element transition into the case study, and a GitHub repositories strip. The strip fetches public repos server-side (hourly revalidation) and shows a labelled fallback when `GITHUB_USERNAME` is not configured.
- **Skills** — searchable routing map across six lanes. Selecting a skill highlights the TCS role or the projects where it is used, or states "No mapped project or role" explicitly. Desktop connector trace and inline "Applied in" labels on mobile. No percentage bars.
- **Education** — compact VIT Chennai timeline.
- **Contact** — identity card plus form (Name, Email, Subject, Message) with floating labels, inline validation, stable-width loading state, success state, and copy-email button with a toast.
- **Footer** — back-to-top, last-updated date, section links, and a source-code placeholder until `profile.sourceUrl` is supplied.

### Case studies — `/projects/[slug]`
- Overview, Problem, My role, typed architecture diagram (generic renderer; quality strip only when facts are supplied), Key features, Challenges, Decisions, accessible gallery lightbox (zoom, keyboard, focus trap), previous/next navigation, and contact CTA.
- Missing narrative or assets render as labelled "detail pending" / "Screenshot pending" placeholders.
- Each page sets article metadata and `CreativeWork` + `Person`/`WebSite` JSON-LD.

### Overlays and assistant
- **Command palette** (`Ctrl/Cmd+K`) — jump to sections or case studies, switch theme, copy email, download resume, and open the assistant.
- **Ask about Faizan** — floating launcher and focus-trapped panel with suggested questions, streaming plain-text answers from Gemini, Stop (`AbortController`), Retry, rate limiting, and server-side API keys. It answers only from the typed portfolio content in `src/content`, acknowledges unknown topics, and resists prompt injection.

### Platform
- Next.js App Router, TypeScript strict, Tailwind CSS v4, Motion, GSAP ScrollTrigger (lazy-loaded), Lenis smooth scrolling, React Three Fiber, React `ViewTransition`, Zod, Resend, and Vercel Analytics + Speed Insights.
- Contact API (`POST /api/contact`): Zod validation, honeypot + timing trap, Upstash rate limiting (in-memory fallback), Resend delivery. Without Resend keys it logs + returns simulated success in development and `503` in production.
- Chat API (`POST /api/chat`): Zod validation, Upstash/in-memory rate limiting, Gemini REST SSE parsed server-side into a plain-text stream. Without `GEMINI_API_KEY` it returns `503` with a clear message.
- Security headers (`nosniff`, `X-Frame-Options: DENY`, referrer policy, permissions policy, COOP), `poweredByHeader: false`, `robots.txt`, `sitemap.xml`, web manifest, dynamic OG image and favicon, `/styleguide` (noindex), and a "Signal lost" 404 page.

---

## Tech stack

| Area | Choices |
| --- | --- |
| Framework | Next.js 16 (App Router, server components by default), React 19, TypeScript strict |
| Styling | Tailwind CSS v4, custom design tokens in `src/app/globals.css` (dark default, `[data-theme="light"]` overrides) |
| Motion | Motion, GSAP + ScrollTrigger, Lenis, React Three Fiber / Three.js, React `ViewTransition` |
| Content & validation | Typed content modules in `src/content`, Zod schemas |
| Services | Resend (contact email), Google Gemini REST (assistant), Upstash Redis (rate limiting), GitHub REST (repo strip) |
| Analytics | Vercel Analytics, Vercel Speed Insights |
| Quality | ESLint, `tsc --noEmit`, content checks (`scripts/check-content.ts`), Playwright + `@axe-core/playwright` |

---

## Getting started

**Requirements:** Node.js 22 or newer (see `package.json` `engines`), npm, and a modern browser. Node 22.23.4 was used during development.

```bash
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:3000>. No environment variables are required for local UI work: contact submissions are logged and simulated in development, the assistant explains that it is not connected, rate limiting uses an in-memory fallback, and the GitHub strip shows a labelled fallback.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:content` | Validates typed content, schemas, and lists pending inputs. Exits non-zero on failure. |
| `npm run test:e2e` | Playwright end-to-end, accessibility, and touch-target suite |
| `npm test` | `typecheck` → `lint` → `check:content` → `test:e2e` |

---

## Environment variables

Copy `.env.example` to `.env` and fill in what you have. Variables are read server-side only (none are exposed to the client).

| Variable | Required | Purpose | Behaviour when unset |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Public origin for canonical URLs, Open Graph, sitemap, robots, and JSON-LD. No trailing slash. | Falls back to `http://localhost:3000` |
| `RESEND_API_KEY` | Production | Sends contact-form messages through Resend | Development: logs + simulated success. Production: `503` |
| `CONTACT_FROM_EMAIL` | Production | Verified sender on your Resend domain, e.g. `MD Faizan <contact@yourdomain.com>` | Same as `RESEND_API_KEY` |
| `CONTACT_TO_EMAIL` | Optional | Destination inbox for contact messages | Defaults to `mdfaizan7707@gmail.com` |
| `GEMINI_API_KEY` | Optional / production | Enables the streaming "Ask about Faizan" assistant | `POST /api/chat` returns `503` with a helpful message |
| `GEMINI_MODEL` | Optional | Gemini model override (validated against `^[a-zA-Z0-9._-]+$`) | `gemini-2.5-flash` |
| `UPSTASH_REDIS_REST_URL` | Production recommended | Shared sliding-window rate limiting | Falls back to a per-instance in-memory limiter |
| `UPSTASH_REDIS_REST_TOKEN` | Production recommended | Token for the above | Same as above |
| `GITHUB_USERNAME` | Optional | Enables the GitHub repositories strip in Projects | Strip shows a labelled fallback; no repos are invented |
| `GITHUB_TOKEN` | Optional | Raises the GitHub API rate limit for server-side repo fetches | Unauthenticated GitHub requests |

> The in-memory limiter only covers one server instance. Configure Upstash for production so limits are shared across serverless instances.

Rate limits: contact `5` submissions per `10` minutes per IP; chat `20` requests per `1` minute per IP. Client IP is read from `x-forwarded-for`, then `x-vercel-forwarded-for`, then `x-real-ip`, then `"unknown"`.

---

## Editing content

All copy, facts, and mappings live in `src/content`:

| File | Contents |
| --- | --- |
| `profile.ts` | Name, role, value statement, summary, location, email, socials, resume URL, portrait, source URL |
| `experience.ts` | TCS role, six V-model stages, tools, constraints, compliance notes |
| `projects.ts` | Both project records: facts, features, architecture layers/nodes/edges, narrative, gallery, links |
| `skills.ts` | Skill lanes, skills, project-skill mapping, routing destinations |
| `education.ts` | Education timeline |
| `site.ts` | Site title, description, locale, `lastUpdated`, resolved URL |
| `schemas.ts` | Zod schemas for every content type and API payload |
| `chat-context.ts` | System prompt + grounding context built from the typed content |
| `missing-inputs.ts` | Pending-input report used by `npm run check:content` |

Rules of thumb:
- Keep facts verified. If you do not have a value, leave it `null`; the UI renders an honest placeholder.
- Update `site.lastUpdated` (currently `2026-12-30`) whenever content changes; it feeds the footer date and sitemap `lastmod`.
- Run `npm run check:content` after edits to catch schema or consistency errors and see what is still pending.

### Filling in a pending asset

1. **Portrait** — add the image under `public/` (e.g. `public/portrait.jpg`) and set `profile.portrait = { src: "/portrait.jpg", alt: "…" }` in `src/content/profile.ts`.
2. **Resume** — add the PDF under `public/` (e.g. `public/resume.pdf`) and set `profile.resumeUrl = "/resume.pdf"`. Until then every "Download resume" control explains that the PDF is pending instead of navigating.
3. **Screenshots** — add images under `public/projects/` and set each `gallery[].src` in `src/content/projects.ts` (e.g. `"/projects/mockinterviewai-upload.png"`). Update `alt` and `caption` to match the real screenshot. Tiles without `src` keep the labelled placeholder and still open in the lightbox.
4. **Links** — set `profile.socials.linkedin`, `profile.socials.github`, `profile.sourceUrl`, and each project's `links.demo` / `links.code`. URLs are validated by Zod.
5. **Case-study narrative** — in `src/content/projects.ts`, fill:
   - `narrative.problem` (string)
   - `narrative.role` (string)
   - `narrative.challenges` (string[])
   - `narrative.decisions` (`{ decision: string; rationale: string }[]`)

   Any field left `null` shows a "Detail pending" card.
6. **Site URL** — set `NEXT_PUBLIC_SITE_URL` in the deployment environment (and `.env` for local production builds).

### Adding a new project / case study

1. Add the new slug to `projectSlugSchema` in `src/content/schemas.ts` (e.g. `z.enum(["mockinterviewai", "family-care", "new-slug"])`).
2. Add a `projectSchema.parse({ ... })` entry to `projects` in `src/content/projects.ts`:
   - `slug`, `name`, `kicker`, `tagline`, `summary`, `overview`
   - `tags`: one or more of `"ai" | "fullstack" | "healthcare"` (add a new filter id to `projectFilterSchema` and `projectFilters` if needed)
   - `stack`, `features`, `quality` (only practices you can substantiate)
   - `architecture`: at least 2 `layers`, each with `nodes` (`client | service | ai | data | security | tooling`) and at least 1 `edge`; optional `infrastructure`
   - `narrative`, `gallery`, `links`
   - `visual`: use `"interviews"`, `"care"`, or add a new key + artwork in `src/components/projects/ProjectVisual.tsx`
3. Add the project's skills to `projectSkillMap` in `src/content/skills.ts` so the Skills routing map and Chat grounding pick them up.
4. If the new project uses a new skill, add it to `rawSkills` in `src/content/skills.ts` (choose an existing lane or add a lane to `skillLaneIdSchema` and `skillLanes`).
5. Add any gallery images to `public/projects/`.
6. Optional extras: add a project-specific quality strip by filling `quality`; add routing destinations in `routingDestinations` (`src/content/skills.ts`) if the project deserves its own routing target.
7. Run `npm run check:content`, `npm test`, and `npm run build`.

Case-study routes, sitemap entries, the command palette, and the projects section are all generated from `projects`, so no route files need editing.

---

## Project structure

```
src/
  app/
    api/chat/route.ts          Gemini streaming assistant (SSE → plain text)
    api/contact/route.ts       Resend contact endpoint
    projects/[slug]/page.tsx   Case-study pages (statically generated)
    page.tsx                   Home page (reads ?filter)
    layout.tsx                 Metadata, ViewTransition, theme bootstrap, analytics
    globals.css                Design tokens, Tailwind v4 layers, components
    icon.tsx, opengraph-image.tsx, manifest.ts, robots.ts, sitemap.ts
    not-found.tsx              "Signal lost" 404
    styleguide/page.tsx        Internal design-system page (noindex)
  components/
    home/                      Hero + simulation, Experience, Projects, Skills, Education, Contact
    layout/                    Header, MobileMenu, Footer, ThemeToggle, DownloadResume…
    overlays/                  CommandPalette
    projects/                  ProjectsExplorer, ArchitectureDiagram, GalleryLightbox, GithubRepos…
    chat/                      ChatWidget
    motion/                    SmoothScroll (Lenis), ScrollEffects (GSAP), Magnetic
    ui/                        Buttons, toast provider, social links, brand icons
  content/                     Typed, fact-checked content (single source of truth)
  hooks/                       Focus trap, scroll lock, active section
  lib/                         Rate limit, theme, motion, scroll, clipboard, JSON-LD, toast, GSAP loader
scripts/check-content.ts       Content validation + pending-input report
tests/e2e/                     Playwright specs (UI, APIs, a11y, touch targets, metadata)
```

---

## Testing

```bash
npm run test:e2e                                   # all Playwright specs
npx playwright test tests/e2e/quality.spec.ts     # accessibility + touch targets
npx playwright test tests/e2e/contact.spec.ts     # contact UI + API
npm test                                           # typecheck + lint + content + e2e
```

What the suite covers:
- **Home / Experience / Projects / Skills / Case studies** — above-the-fold positioning, theme toggle and token values, header condense, reduced-motion behavior (static turbine poster, no 3D canvas), V-model stages, URL filter sync + popstate + server-rendered filter, GitHub fallback, skills routing, case-study sections and placeholders, lightbox, prev/next.
- **Contact** — inline validation and focus management, trimmed payload + timing metadata, stable-width loading state, 422 handling, rate-limit/unconfigured/network banners, plus API tests for malformed JSON (400), validation (422), GET (405), honeypot/timing traps (silent `{ ok: true }`), simulated development success, and the 5-per-10-min IP limit.
- **Chat** — open from launcher, suggestions, streamed plain text, completed-history follow-ups, Stop + Retry semantics, error alert + Retry, plus API tests for GET (405), invalid payloads (422), missing key (503), and 20-per-minute IP limit.
- **Navigation** — command palette actions (keyboard jump, theme switch, copy email, resume-pending toast, open assistant, case study, back to a home section from a case study), Escape, desktop/mobile header breakpoints, mobile menu focus trap and section navigation, footer back-to-top.
- **Pages & metadata** — title/description/canonical/OG/Twitter, security headers, JSON-LD (`Person`, `WebSite`, `CreativeWork`), PNG dimensions for OG image and icon, manifest, robots, sitemap, 404 `noindex`, styleguide `noindex`.
- **Quality** — axe scans with WCAG 2.0/2.1/2.2 A/AA tags at 360/768/1024/1440 in dark and light, plus interaction states (filters, mobile menu, command palette, chat open/error, contact errors/success, lightbox); 44px touch-target checks on home, overlay, and case-study controls.

Test notes:
- Playwright runs Chromium at 1440×900 by default. Tests set viewports explicitly where needed.
- `playwright.config.ts` uses `http://localhost:${PORT:-3000}` and starts `npm run dev` automatically when no server is running (`reuseExistingServer` outside CI).
- API tests are written for the **unconfigured development state** (`.env` has no real keys): they expect simulated contact success and chat `503`. If you add real keys to `.env`, those specific assertions will need a separate test environment or mocks.
- API tests send unique `x-forwarded-for` values so rate-limit state does not bleed between tests.
- Reduced-motion is emulated in most UI tests so animation timing is deterministic.

### Accessibility and performance notes
- WCAG 2.2 AA targets: focus-visible styles, skip link, focus trapping and restoration in the mobile menu/command palette/chat/lightbox, live-region error/success announcements, `aria-expanded`/`aria-current` states, 44px touch targets, reduced-motion variants, and labelled placeholders.
- Hero text and the static turbine poster are server-rendered; the 3D canvas is deferred and replaced by the poster for reduced-motion or before mount.
- Fonts, GSAP, the command palette, and the chat widget are loaded on demand; the assistant and palette are client components isolated from the page shell.

---

## Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel. The default Next.js build settings work (`npm run build`, Node 22+).
2. Add environment variables in **Project → Settings → Environment Variables** for Production (and Preview as needed):
   - `NEXT_PUBLIC_SITE_URL` — final HTTPS domain, no trailing slash (e.g. `https://your-domain.com`). This is public and baked into the build, so set it before deploying and redeploy after changing it.
   - `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` — from Resend. Verify the sending domain in Resend first; `CONTACT_FROM_EMAIL` must be an address on that verified domain (e.g. `MD Faizan <contact@your-domain.com>`). `CONTACT_TO_EMAIL` is optional and defaults to `mdfaizan7707@gmail.com`.
   - `GEMINI_API_KEY` (required for the assistant), optional `GEMINI_MODEL`.
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (recommended for shared rate limiting).
   - `GITHUB_USERNAME` (optional, for the repositories strip) and `GITHUB_TOKEN` (optional).
3. Deploy. `NEXT_PUBLIC_SITE_URL` drives canonical URLs, Open Graph URLs, `sitemap.xml`, `robots.txt`, and JSON-LD.
4. Post-deploy checks:
   - `https://your-domain.com/robots.txt` and `/sitemap.xml` show the production origin.
   - `/opengraph-image` returns a 1200×630 PNG.
   - Submit a test message through the contact form and confirm it arrives at `CONTACT_TO_EMAIL`.
   - Open "Ask about Faizan", ask a question, and confirm streaming works.
   - Check the GitHub strip appears if `GITHUB_USERNAME` is configured.
   - Run a Lighthouse pass (target 95+) and verify no console errors.
5. Redeploy if you later change `NEXT_PUBLIC_SITE_URL` or `site.lastUpdated`.

Without Resend credentials, production intentionally returns `503` for contact submissions and the form tells visitors to email directly. Without `GEMINI_API_KEY`, the assistant returns a clear `503` message. With both configured, dev-only simulated modes are bypassed automatically.

---

## Pending inputs (25 as reported by `npm run check:content`)

The site is complete in structure and honest about what is still missing. Supply these to replace placeholders:

**Profile**
- LinkedIn URL → `profile.socials.linkedin`
- GitHub profile URL → `profile.socials.github`
- Resume PDF → add under `public/`, set `profile.resumeUrl`
- Portrait photo → add under `public/`, set `profile.portrait`
- Portfolio source repository URL → `profile.sourceUrl`

**MockInterviewAI**
- Case study: Problem, My role, Challenges, Decisions → `narrative.*`
- Live demo URL and source code URL → `links.demo`, `links.code`
- 3 project screenshots → `public/projects/` + `gallery[].src`

**Family Care**
- Case study: Problem, My role, Challenges, Decisions → `narrative.*`
- Live demo URL and source code URL → `links.demo`, `links.code`
- 3 project screenshots → `public/projects/` + `gallery[].src`

**Deployment**
- Final site URL → `NEXT_PUBLIC_SITE_URL`

**Services**
- `GEMINI_API_KEY` — enables the streaming assistant
- `RESEND_API_KEY` — enables real contact email delivery
- `CONTACT_FROM_EMAIL` — verified Resend sender
- Upstash Redis (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) — shared rate limiting
- `GITHUB_USERNAME` — shows the repositories strip

### One open content question
- **Family Care** — facts supplied so far are: React, Tailwind CSS, Node.js, MongoDB, REST APIs; appointment booking by date and time slot; patient records; doctor availability. Please confirm whether it used Express, authentication, or deployment details, and what "secure uploads" refers to (only MockInterviewAI currently claims secure uploads). These were intentionally left out of Family Care copy until confirmed.

---

## Notes and limitations
- Real Resend, Gemini, Upstash, and GitHub integrations have not been exercised against live credentials in this repository; they were developed against their documented protocols and tested for missing-configuration and validation paths. Add credentials and run the post-deploy checks above.
- The GitHub repositories strip caches for one hour (`next: { revalidate: 3600 }`), so new repos may take up to an hour to appear after a push.
- The contact and chat rate limiters fall back to a per-instance in-memory store when Upstash is not configured; use Upstash in production.
- `/styleguide` is a development reference page and is excluded from search engines via `noindex` and `robots.txt`.
