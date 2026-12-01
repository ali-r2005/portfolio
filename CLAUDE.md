@AGENTS.md

# Quick Reference

AGENTS.md is the source of truth for architecture, routes, and design rules. This file only keeps the snippets used most often.

## Page Container
```tsx
<div className="mx-auto max-w-6xl p-8">
```

## Page Header
```tsx
<div className="mb-8 border-b border-border pb-8">
  <h1 className="text-4xl font-semibold text-foreground">Page Title</h1>
  <p className="mt-2 text-base text-muted-foreground">Subtitle or description</p>
</div>
```

## Section Label (used on the home page)
```tsx
<h2 className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
  <span className="h-3.5 w-3.5 rounded-full bg-primary" />
  Section Name
</h2>
```

## Icons
- Use `@heroicons/react/24/outline` only. Do not add lucide-react or other icon libraries, and do not use inline SVGs or emojis, except for the GitHub and LinkedIn brand logos.
- Icons in headers: at least `h-4 w-4`. Icon containers: `h-10 w-10` or larger.

## Spacing
- Grid gaps: `gap-6` minimum.
- Card padding: `p-6` minimum, `p-8` preferred.
- Sections separated by `mb-8`.
