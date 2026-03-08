# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev           # Start dev server (Next.js)
bun run build     # Production build
bun run lint      # Biome check (lint + format check)
bun run format    # Biome format with auto-fix
```

No test suite is configured.

## Architecture

This is a **Next.js 16 App Router** project called **GeekApps Docs** — an API documentation viewer/editor. The UI is in Portuguese (pt-BR).

### Routing structure

```
/                                                          # Organization picker
/organizations/[organizationId]                            # Project picker for an org
/organizations/[organizationId]/projects/[projectId]       # API Studio editor
/dashboard                                                 # Sidebar shell (shadcn demo, not part of the main flow)
```

### Data layer

All data lives in `src/lib/mock-data.ts` as in-memory static arrays. The shape is:

```
Organization → Project[] → ProjectRoute[]
```

`getOrganization(id)` and `getProject(orgId, projectId)` are the only data access helpers. There is no backend — everything is client-side state that resets on page reload.

### Key component

`src/components/project-api-studio.tsx` is the main editor UI. It holds all route editing state locally with `useState`, including inline-editable fields via a custom `Editable` (contentEditable span) component.

### UI stack

- **shadcn/ui** components in `src/components/ui/` (Radix primitives + Tailwind)
- **Tailwind CSS v4** — no `tailwind.config.js`; configured via CSS in `src/app/globals.css`
- **motion/react** (Framer Motion v12) for list/tab animations
- **GSAP** for entry animations using `[data-entry]` attribute selectors on mount
- **Biome** (not ESLint/Prettier) for linting and formatting — 2-space indents, imports auto-organized
- Path alias `@/*` maps to `src/*`
- React Compiler (`reactCompiler: true`) is enabled in `next.config.ts`

### Theme

Dark-only UI (`bg-[#0a0a0b]` / `bg-[#0f0f10]`). System dark/light preference is detected via an inline script injected in `src/app/layout.tsx` before hydration using `suppressHydrationWarning`.
