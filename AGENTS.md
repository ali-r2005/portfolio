# Antigravity Agent Rules — Portfolio Project

This repository is a Next.js developer portfolio for Ali Rami with a top navbar layout (no sidebar), built with Next.js 16 (App Router), React 19, Tailwind CSS v4, and TypeScript.

---

## 1. Core Framework & Version Notices

- **Next.js 16 (App Router)**: Note that APIs, conventions, and file structures in Next.js 16 may differ from legacy training data.
  - Check `node_modules/next/dist/docs/` for relevant API guides when in doubt.
  - Heed deprecation notices and adhere strictly to App Router conventions (`src/app/`).
- **React 19**: Ensure proper usage of server components by default; add `"use client"` directive at the top of interactive client components.
- **TypeScript & Path Aliases**: Use `@/*` alias for all imports from `./src/*` (e.g. `@/components/ui/card`, `@/lib/utils`, `@/data/projects`).

### Current Site Structure

Routes (`src/app/`):
- `/` — Home (single scrolling portfolio page): banner, profile, About Me, Projects, Tech Stack, Experience, Latest Writing, Contact (form with anchor `#contact`, using `src/components/contact-form.tsx`). Built in `src/app/page.tsx`. Keep the tone neutral and showcase-oriented: no sales or freelancing pitch on the home page.
- `/projects` and `/projects/[slug]` — project list and detail pages.
- `/services` — freelance landing page (case studies, services, its own contact form via `src/components/landing-page.tsx`), styled with the same design system. Put sales and freelancing copy here, not on the home page.
- `/blog` and `/blog/[slug]` — posts read from Markdown files in `posts/` via `src/lib/posts.ts`.
- `not-found.tsx` — 404 page.

Removed routes (permanently redirected in `next.config.ts`): `/skills` and `/experience` → `/`, `/contact` → `/#contact`.

Data sources (`src/data/`): `projects.ts`, `experience.ts`, `skills.ts`. Home reads all of these directly, so edit the data files to change content rather than the page markup.

Navigation: `src/components/layout/navbar.tsx` holds the link list (Home, Projects, Services, Blog, plus a "Let's talk" button → `/#contact`) with a full-screen mobile menu; `footer.tsx` repeats it.

Server actions: `src/actions/contact.ts` (`sendContactEmail`, uses Resend). It is shared by the home page form and the `/services` form.

Keep `src/app/sitemap.ts` in sync when a route is added or removed.

---

## 2. Icon Requirements

- Use `@heroicons/react/24/outline` only. No other icon libraries, inline SVGs or emojis, except the GitHub/LinkedIn brand logos.

---

## 3. Design System ("Like Crazy" dream theme)

Single dark theme: no light mode, no theme toggle. The site is one night that turns to dawn as you scroll, with records, tracks and liner notes as the metaphor (sections are "Track 0X").

**Motion engine** (`src/components/dream/`):
- `DreamBackground` (rendered once in `layout.tsx`) owns the only rAF loop: it drives Lenis smooth scroll and writes `dream.depth` (0 at top → 1 at bottom), `dream.velocity` and `dream.lenis` into the shared store `dream-store.ts`. Read scroll state from that store; do not add scroll listeners that write CSS vars on `<html>` (restyling the whole page each frame is what made the old site lag). `--depth` lives only on `.dream-bg`.
- `DreamSky`: one canvas for all stars (twinkle, parallax, falling stars that speed up with scroll velocity, shooting stars). Fades as dawn comes.
- `dream.css`: night → dawn sky layers, aurora, dawn clouds, static grain. Animate only `transform`/`opacity`.
- `ThermalHands` + moon: home only, via `src/components/home/hands-layer.tsx` (dims after the hero so text stays legible).
- `ThermalFilter`: SVG gradient map, use `filter: url(#thermal)` to give any image the thermal look (album covers, blog thumbnails).
- Scroll reveal: add `data-reveal` (and optional `style={{"--i": n}}` for stagger) to any element; `RevealObserver` in the layout adds `.is-in`.

**Home** (`src/components/home/`): `SleepIntro` (falling-asleep intro, once per session, decided before paint by the boot script in `layout.tsx`), `Hero`, `ScrollWords`, `SectionHeading`, `AlbumShelf` (pinned horizontal coverflow on md+, snap scroll on mobile) and `AlbumSleeve` (project as a record sleeve with vinyl; also used on `/projects` and project detail).

**Shared layout components** (`src/components/layout/`):
- `PageShell`: page container (`max-w-6xl`, top padding clears the floating nav). Wrap every page's content in it.
- `PageHeader`: `eyebrow`, `title` (h1), optional `subtitle` and `children` (buttons), then the heat bar.
- `BackLink`: "Back to ..." link for detail pages.
- `Navbar` (floating glass pill, hides on scroll down, full-screen mobile menu) and `Footer` (giant outlined name at dawn): rendered once in `layout.tsx`.
- `Logo` / `LogoMark`: the sleeping-eye mark (closed lid with lashes, a star rising above) plus the "Ali Rami" wordmark; its gradients live in `ThermalFilter`. The favicon and app icons (`src/app/favicon.ico`, `icon0.svg`, `icon1.png`, `apple-icon.png`, `public/web-app-manifest-*.png`) are drawn from the same mark: change them together.

**Classes** (`globals.css`): `ds-display` (hero-size name), `ds-h1` (page title), `ds-h2` (section title), `ds-h3` (card/row title), `ds-eyebrow` (small caps label), `ds-lead` (intro paragraph), `ds-heat-text` (gradient text), `ds-heatbar` (gradient divider), `ds-glass` (glass panel), `ds-chip`, `ds-btn` (primary gradient pill), `ds-btn-ghost`, `ds-link` (underline grow), `ds-marquee`.

**Cards**: use `ds-glass` or the shadcn `Card` (glass blur applied via `[data-slot="card"]`). Padding `p-6 md:p-8`, gaps `gap-6` or more, home sections separated by generous vertical space.

**Tokens**: semantic tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `text-text-secondary`, `border-border`, `bg-primary` orange accent, `--violet`, `--heat-1..5`, `--heat` gradient, `--ease-dream`). No hardcoded hex in components except the moonlight gold `#ffd28a` used for small accents.

---

## 4. Typography

- Body: Onest (`font-sans`, `--font-body`), `text-base` minimum. `text-xs` only for dates/badges.
- Display and labels: Unbounded (`--font-unbounded`), thin/light uppercase for `ds-display`/`ds-h1`/`ds-h2`, `ds-eyebrow` for small labels.
- Do not bring back Geist, Inter, Jost or Syncopate.

---

## 6. Scope of Rules

Apply these guidelines to:
- ✅ All new pages in `src/app/*/page.tsx`
- ✅ Component creations and refactoring in `src/components/`
- ✅ Data structures and content updates in `src/data/` and `posts/`
- ✅ Any layout or style adjustments across the portfolio

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
