# GeekApps Docs

A documentation and API route editor for managing organizations, projects, and API endpoints. Built with Next.js App Router, React 19, and Tailwind CSS v4.

---

## Getting Started

### Prerequisites

- **Bun** 1.0+ — [bun.sh](https://bun.sh)

### Install

```bash
bun install
```

### Run in development

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Command | Description |
|---|---|
| `bun dev` | Start the development server |
| `bun run build` | Build for production |
| `bun run start` | Serve the production build |
| `bun run lint` | Lint and check formatting with Biome |
| `bun run format` | Auto-format all files with Biome |

---

## Dependencies

### Runtime

| Package | Version | Purpose |
|---|---|---|
| `next` | 16.1.6 | Framework (App Router) |
| `react` / `react-dom` | 19.2.3 | UI library |
| `motion` | ^12.35.1 | Animations (Framer Motion v12) |
| `gsap` | ^3.14.2 | Entry/mount animations |
| `radix-ui` | ^1.4.3 | Headless UI primitives |
| `lucide-react` | ^0.577.0 | Icons |
| `react-resizable-panels` | ^4.7.1 | Resizable panel layouts |
| `class-variance-authority` | ^0.7.1 | Variant-based className helper |
| `clsx` | ^2.1.1 | Conditional class merging |
| `tailwind-merge` | ^3.5.0 | Tailwind class deduplication |
| `tw-animate-css` | ^1.4.0 | Tailwind animation utilities |
| `shadcn` | ^4.0.0 | Component CLI |

### Dev

| Package | Version | Purpose |
|---|---|---|
| `@biomejs/biome` | 2.2.0 | Linter + formatter (replaces ESLint + Prettier) |
| `tailwindcss` | ^4 | CSS framework |
| `@tailwindcss/postcss` | ^4 | PostCSS plugin |
| `typescript` | ^5 | Type checking |
| `babel-plugin-react-compiler` | 1.0.0 | React Compiler support |

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                        # Root layout, theme detection script, TooltipProvider
│   ├── globals.css                       # Tailwind v4 config + CSS variables (no tailwind.config.js)
│   ├── page.tsx                          # Home — organization picker
│   ├── dashboard/page.tsx                # Sidebar shell (shadcn/ui demo)
│   └── organizations/
│       └── [organizationId]/
│           ├── page.tsx                  # Project picker for an org
│           └── projects/
│               └── [projectId]/page.tsx  # API Studio editor
├── components/
│   ├── project-api-studio.tsx            # Main route editor (all editing state lives here)
│   ├── app-sidebar.tsx                   # Dashboard sidebar
│   └── ui/                              # shadcn/ui components
└── lib/
    ├── mock-data.ts                      # All data + TypeScript types (no backend)
    └── utils.ts                          # cn() utility
```

---

## Developer Notes

**No backend.** All data (organizations, projects, routes) is defined in `src/lib/mock-data.ts` as static in-memory arrays. Edits made in the UI are lost on page reload. To add or change data, edit that file directly.

**Linter is Biome, not ESLint.** Do not add ESLint or Prettier configs. Use `npm run lint` to check and `npm run format` to fix. Biome also auto-organizes imports on format.

**Tailwind v4** — there is no `tailwind.config.js`. All theme tokens and CSS variables live in `src/app/globals.css`.

**React Compiler is enabled** via `reactCompiler: true` in `next.config.ts`. Avoid manual `useMemo`/`useCallback` unless there is a measured performance need.

**Entry animations** use GSAP targeting `[data-entry]` attribute selectors on component mount. New animated elements should have `data-entry` and `opacity-0` as initial classes.

**Path alias** — `@/` resolves to `src/`.

**Theme** — dark-only UI. System preference is read via an inline script in `layout.tsx` before hydration (`suppressHydrationWarning` is set on `<html>`).
