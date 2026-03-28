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

## Org dashboard design system (`src/components/docs/`)

The `/{organizationId}` dashboard uses a **dark-only** theme. All components in `src/components/docs/` must use hardcoded dark classes — never CSS variables like `text-foreground`, `bg-card`, `border-border`, etc.

### Dark design tokens

| Token | Class |
|---|---|
| Page background | `bg-[#0a0a0b]` |
| Sidebar background | `bg-[#0f0f10]` |
| Card surface | `bg-white/4` or `bg-white/3` |
| Card border | `border-white/6` |
| Sunken surface (log panels, inputs) | `bg-black/20` |
| Text primary | `text-white/90` or `text-white/85` |
| Text secondary | `text-white/70` |
| Text muted | `text-white/40` or `text-white/35` |
| Text dimmed | `text-white/25` |
| Hover surface | `hover:bg-white/5` |
| Active surface | `bg-white/7` |
| Divider | `border-white/6` |

### Color accent palette

Use semantic color accents at meaningful UI points. Do not use color for decoration only.

| Color | Semantic use |
|---|---|
| `indigo-400` / `indigo-500` | Primary CTAs, active nav (Overview), file badges, API keys link, Plan badge |
| `emerald-400` / `emerald-500` | Published status, success state, CheckCircle icons, security toggles, sparklines |
| `amber-400` | Draft status, pending state, admin role badge, warnings |
| `sky-400` | Activity tab active nav, user avatar backgrounds |
| `violet-400` | Analytics tab active nav |
| `red-400` | Danger zone, delete actions, error state |

### Section header pattern

Do **not** use the `<SectionHeader>` helper (uses CSS variables). Write inline:

```tsx
<div>
  <h2 className="text-base font-semibold text-white/90">{title}</h2>
  <p className="text-xs text-white/40 mt-0.5">{description}</p>
</div>
```

### Status badge pattern

```tsx
// Published / success
"text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
// Draft / pending
"text-amber-400 bg-amber-500/10 border border-amber-500/20"
// Error / failed
"text-red-400 bg-red-500/10 border border-red-500/20"
```

---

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
| `Sidebar` | `Sidebar.tsx` | Adaptive nav strip. **Default mode** (org pages): `sticky top-0 h-screen`, collapses `w-12` ↔ expands `w-52` via `motion.aside`, icon-only ↔ icon+label, toggle chevron at bottom. **Project-pages mode** (`navContent` prop provided): always `w-52`, no toggle. Top: logo (`h-14 border-b`) → project name + env pill (`border-b`) → `navContent` (`flex-1`) → border-t footer with bell, help, back link (`ChevronLeft`), user `<Avatar>` with dropdown. Props: `navContent`, `projectName`, `projectEnv`, `backHref`, `backLabel`, `userName`, `userDisplayName`, `userEmail`. |
| `EditorFloatingBar` | `EditorFloatingBar.tsx` | Fixed pill `bottom-6 left-1/2 -translate-x-1/2`, dark `bg-gray-900 rounded-full`. Sections: stacked collaborator `<Avatar size={28}>` → divider → Publicar (`GlobeIcon`) → divider → `ThemeSwitch`. Used only in the project editor. |
| `ChecklistItem` | `ChecklistItem.tsx` | Custom button-checkbox (16 px), label strikes through when checked |
| `SectionHeading` | `SectionHeading.tsx` | `<a>` with trailing `ChevronRightIcon`, `text-sm font-semibold` |
| `OrgCard` | `OrgCard.tsx` | Grid tile `h-44`, colored icon badge cycles `PALETTE[]` by index, hover lifts shadow |
| `CreateCard` | `CreateCard.tsx` | Dashed-border tile `h-44`, centered `PlusIcon` + label, same grid slot as OrgCard |
| `SpaceCard` | `SpaceCard.tsx` | Fixed `h-32 w-44`, solid color bg (`bgClass` prop), white icon + white label |
| `FloatingBar` | `FloatingBar.tsx` | Fixed `bottom-6 left-1/2`, dark pill `bg-gray-900 rounded-full`, 3 icon buttons (org pages only) |
| `Avatar` | `Avatar.tsx` | Dicebear `adventurer-neutral` image. Three variants: **(1) plain** — just the image; **(2) image + dropdown** — pass `menuDisplayName`+`menuEmail`, image becomes a `<button>` that opens dropdown (Perfil, Preferências, Aparência, Sair); **(3) profile row** — pass `displayName`+`email`, renders `[img] \| name / email` as an interactive row that also opens the dropdown. `displayName`/`email` feed the dropdown header as fallback when `menuDisplayName`/`menuEmail` are not set. Props: `name`, `size` (px, default 40), `className`, `displayName`, `email`, `menuDisplayName`, `menuEmail`. |

### Layout structure

```
{/* Org pages (organizations/ and organizations/[id]/) */}
<div className="flex min-h-screen bg-white">
  <Sidebar />                   {/* sticky, w-12 collapsed / w-52 expanded */}
  <main className="flex-1 ..."> {/* no ml needed — sidebar is in flex flow */}
    Header (greeting + Upgrade + +)
    Search bar (full-width, rounded-xl)
    Get started (AnimatePresence hide, ChecklistItem × 3)
    Organizations grid (OrgCard[] + CreateCard)
    Recent spaces (SpaceCard × n)
  </main>
  <FloatingBar />                {/* fixed bottom center */}
</div>

{/* Project editor (organizations/[id]/projects/[id]/) — NO header */}
<div className="flex h-full">
  <Sidebar                      {/* project-pages mode: always w-52 */}
    navContent={<PageNav ... />}
    projectName="My Project"
    projectEnv="Production"
    backHref="/organizations/[id]"
    backLabel="Org Name"
    userName="victor"
    userDisplayName="Victor"
    userEmail="victor@geekapps.dev"
  />
  <main className="flex-1 overflow-hidden" />  {/* editor fills 100% */}
  <EditorFloatingBar collaborators={["jose", "teresa", "bruno"]} />
</div>
```

### Conventions

- **Backdrop close button**: use `<button type="button" aria-label="...">` not `<div onClick>` to satisfy a11y linting.
- **Label association**: always pair `<label htmlFor="id">` with `<input id="id">`.
- **Icon badge palette**: `OrgCard` cycles through `PALETTE` array by `index % PALETTE.length` so colors auto-distribute.
- **Imports**: Biome enforces sorted imports — dashboard components go after external libs, sorted alphabetically.

## Database layer

### Stack

- **Prisma ORM** + **PostgreSQL** — schema em `prisma/schema.prisma`
- Client singleton em `src/lib/prisma.ts` — nunca instanciar `PrismaClient` diretamente em outros arquivos
- Funções de acesso a dados em `src/lib/data/` — server-only, sempre `async`
- Tipos puros compartilhados (usados em Client Components) em `src/lib/types.ts`

### Nomenclatura e schema

- Tabelas no plural no DB: `Organizations`, `Documents`, `Pages`
- O modelo antigo `Project` foi renomeado para `Document` (tipo `Project` em `src/lib/types.ts` mantido para compatibilidade com API Studio)
- `Documents.config` (Json) — `DocSiteConfig` completo (navbar, header, footer, actionButtons)
- `Pages.content` (Json) — `EditorBlock[]` draft (atualizado a cada save)
- `Pages.published` (Json) — snapshot dos blocos no último publish
- Arquivo de acesso: `src/lib/data/documents.ts`

### Roteamento de documentos

- **Dashboard editor**: `/{organizationId}/documents/{documentId}` — busca por `organizationId` + `documentId`
- **Subdomínio**: `core-api.geekapps.dev` → rewrite para `/s/core-api` → busca por `Document.subdomain` (sem `organizationId`)
- **Domínio customizado**: `docs.cliente.com` → detectado no proxy → busca por `Document.domain`
- Um `Document` pode existir sem `domain`/`subdomain` (campos opcionais) enquanto não for publicado

### Regras de migration

- **NUNCA** criar ou editar arquivos em `prisma/migrations/` manualmente
- Para criar/alterar modelos: edite `prisma/schema.prisma` e rode `bunx prisma migrate dev --name=<nome-descritivo>`
- Para produção: `bunx prisma migrate deploy` (aplica migrations pendentes, nunca cria novas)
- Após mudanças no schema: `bunx prisma generate` (roda automaticamente após `migrate dev`)

### Scripts

```bash
bun run db:migrate   # prisma migrate dev (cria migration + aplica)
bun run db:seed      # prisma db seed (popula banco com dados iniciais)
bun run db:studio    # prisma studio (GUI do banco)
bun run db:generate  # prisma generate (regenera client)
```

### Seed

- Arquivo: `prisma/seed.ts`
- Usa `upsert` com IDs estáveis (ex: `"org-geekapps"`, `"doc-core-api"`) — idempotente, pode ser re-executado
- Rodar com: `bun run db:seed`

### Server Actions

- `src/lib/actions/pages.ts` — `savePageContent(pageId, blocks)`: salva draft de uma page no DB, retorna `{ savedAt }`
- `src/lib/actions/documents.ts` — `publishDocument(documentId)`: copia `content → published` em todas as pages; `updateDocumentConfig(documentId, config)`: salva config do documento

### DocSiteContext (`src/contexts/DocSiteContext.tsx`)

- Recebe `initialData: DocSiteInitialData` via props do Server Component (dados do DB)
- Sem localStorage — estado inicial sempre do banco
- `updatePageBlocks(pageId, blocks)`: atualiza local imediatamente + debounce 800ms → chama `savePageContent`
- `isSaving: boolean` — indica aguardando confirmação do DB
- `lastSaved: string | null` — ISO string do último save confirmado pelo DB
- `publishState: "idle" | "publishing" | "published"` — estado do botão publicar
- `publish()` — chama `publishDocument`, seta estado para loading, depois "published" por 3s

### Convenções de acesso a dados

- Funções DAL retornam `null` quando não encontrado (padrão Prisma `findUnique`/`findFirst`) — o caller chama `notFound()`
- Nunca importar `prisma` em Client Components (`"use client"`)
- Para lookup por subdomínio: `getDocumentBySubdomain(subdomain)` em `src/lib/data/documents.ts`
- Para lookup por domínio customizado: `getDocumentByDomain(domain)` em `src/lib/data/documents.ts`
- `DocSiteInitialData.pageDbIds` — mapa `navPageId → dbPageId` (chave: ID usado no navbar/config, valor: ID da row no banco)
