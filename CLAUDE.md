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

**Exception:** `src/app/organizations/page.tsx` uses a **light theme** (`bg-white`, `text-gray-900`, indigo accents) — it is a standalone dashboard shell that does not share the dark theme.

## Dashboard design system (`src/components/dashboard/`)

Reusable components for the Organizations home page. All use **light theme**.

### Design tokens

| Token | Value |
|---|---|
| Background | `bg-white` |
| Surface border | `border-gray-100` / `border-gray-200` |
| Text primary | `text-gray-900` |
| Text secondary | `text-gray-400` |
| Accent (buttons, focus) | `indigo-600` / `indigo-100` / `indigo-50` |
| Card shadow | `shadow-sm` → `shadow-md` on hover |
| Radius | `rounded-xl` for cards, `rounded-lg` for inputs/badges, `rounded-full` for pills |

### Component catalog

| Component | File | Pattern |
|---|---|---|
| `Sidebar` | `Sidebar.tsx` | Fixed left strip, `w-12`, icon-only nav, bell with red dot, user avatar |
| `ChecklistItem` | `ChecklistItem.tsx` | Custom button-checkbox (16 px), label strikes through when checked |
| `SectionHeading` | `SectionHeading.tsx` | `<a>` with trailing `ChevronRightIcon`, `text-sm font-semibold` |
| `OrgCard` | `OrgCard.tsx` | Grid tile `h-44`, colored icon badge cycles `PALETTE[]` by index, hover lifts shadow |
| `CreateCard` | `CreateCard.tsx` | Dashed-border tile `h-44`, centered `PlusIcon` + label, same grid slot as OrgCard |
| `SpaceCard` | `SpaceCard.tsx` | Fixed `h-32 w-44`, solid color bg (`bgClass` prop), white icon + white label |
| `FloatingBar` | `FloatingBar.tsx` | Fixed `bottom-6 left-1/2`, dark pill `bg-gray-900 rounded-full`, 3 icon buttons |

### Layout structure

```
<div className="flex min-h-screen bg-white">
  <Sidebar />                   {/* fixed, w-12 */}
  <main className="ml-12 ...">  {/* offset by sidebar width */}
    Header (greeting + Upgrade + +)
    Search bar (full-width, rounded-xl)
    Get started (AnimatePresence hide, ChecklistItem × 3)
    Organizations grid (OrgCard[] + CreateCard)
    Recent spaces (SpaceCard × n)
  </main>
  <FloatingBar />                {/* fixed bottom center */}
</div>
```

### Conventions

- **Backdrop close button**: use `<button type="button" aria-label="...">` not `<div onClick>` to satisfy a11y linting.
- **Label association**: always pair `<label htmlFor="id">` with `<input id="id">`.
- **Icon badge palette**: `OrgCard` cycles through `PALETTE` array by `index % PALETTE.length` so colors auto-distribute.
- **Imports**: Biome enforces sorted imports — dashboard components go after external libs, sorted alphabetically.
