@AGENTS.md

# Quick Reference

AGENTS.md is the source of truth for architecture, routes and the design system. Snippets:

```tsx
<PageShell>
  <PageHeader eyebrow="The discography" title="Projects" subtitle="..." />
  <div data-reveal className="ds-glass p-6 md:p-8">...</div>
</PageShell>

<h2 className="ds-h2">Section Name</h2>
```

- Icons: `@heroicons/react/24/outline` only.
- Logo: edit only `src/components/layout/logo.tsx`.
- Scroll state: read `dream` from `src/components/dream/dream-store.ts`; never add per-frame CSS var writes on `<html>`.
