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

Navigation: `src/components/layout/navbar.tsx` holds the link list (Home, Projects, Services, Blog, Contact → `/#contact`) with a mobile menu; `footer.tsx` repeats it.

Server actions: `src/actions/contact.ts` (`sendContactEmail`, uses Resend). It is shared by the home page form and the `/services` form.

Keep `src/app/sitemap.ts` in sync when a route is added or removed.

---

## 2. Icon Requirements

- Use `@heroicons/react/24/outline` only. No other icon libraries, inline SVGs or emojis, except the GitHub/LinkedIn brand logos.

---

## 3. Design System ("Like Crazy" dream theme)

Single dark theme: no light mode, no theme toggle. Every page sits on the global `DreamBackground` (sky, stars, grain, rendered in `layout.tsx`). Only the home page adds the hands + moon layer (`.dream-layer` + `ThermalHands`).

**Shared layout components** (`src/components/layout/`):
- `PageShell`: page container (`max-w-6xl`, responsive padding). Wrap every page's content in it.
- `PageHeader`: `eyebrow` ("Vol. 0X / Name"), `title` (h1), optional `subtitle` and `children` (buttons), then the heat bar.
- `BackLink`: "Back to ..." link for detail pages.
- `Navbar` and `Footer`: rendered once in `layout.tsx`.
- `Logo`: the single swappable brand slot. Replace only this component when the real logo is ready. Favicon/app icons (`src/app/icon0.svg`, `apple-icon.png`, `public/web-app-manifest-*.png`) still use the old logo.

**Type classes** (`globals.css`): `ds-h1` (page title), `ds-h2` (section title, no dots), `ds-name` (hero), `ds-eyebrow` (small caps label), `ds-heatbar` (gradient divider).

**Cards**: use the shadcn `Card`; glass blur is applied globally via `[data-slot="card"]`. Every top-level card inside `<main>` dissolves into a star as it scrolls up (burning edge, dust vortex into a glowing heart, star birth) (`src/components/dream/dream-melt.tsx`); it is skipped while an input inside the card has focus and for reduced motion. Padding `p-6 md:p-8`, grid gaps `gap-6` or more, sections separated by `mb-16 md:mb-20`.

**Tokens**: use semantic tokens only (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `text-text-secondary`, `border-border`, `bg-primary` orange accent, `--heat-1..5`). No hardcoded hex in components.

---

## 4. Typography

- Body: Jost at weight 500 (`font-sans`), `text-base` minimum. `text-xs` only for dates/badges.
- Display: Jost thin uppercase (`ds-h1`/`ds-h2`/`ds-name`). Labels: Syncopate (`ds-eyebrow`).
- Card titles: `text-lg font-semibold text-foreground`.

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
