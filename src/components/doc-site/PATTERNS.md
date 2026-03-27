# Doc-Site System — Patterns & Architecture

## Overview

The doc-site system provides a Mintlify-style documentation editor and viewer.
It has two modes: **editor** (draft editing) and **viewer** (published read-only).

---

## Routes

| Route | Component | Purpose |
|---|---|---|
| `/organizations/[orgId]/projects/[projectId]` | `DocSiteEditorPage` | Draft editor |
| `/organizations/[orgId]/projects/[projectId]/preview` | `DocSiteViewerPage` | Published viewer |

---

## Data Flow

```
localStorage
  └─ key: "geekapps-doc-site-v1-[projectId]"
       └─ DocSiteState { draft, published, lastSaved }

DocSiteContext (DocSiteProvider)
  ├─ state.draft  → passed as `config` to all editor components
  ├─ state.published → passed as `config` to all viewer components
  └─ mutations → mutateDraft() → 800ms debounce → saveDocSiteState()

publish()
  └─ sets published = draft → immediately saves (no debounce)
```

---

## Data Model

```typescript
DocSiteState {
  draft: DocSiteConfig        // always up-to-date
  published: DocSiteConfig | null   // only after Publish click
  lastSaved: string | null
}

DocSiteConfig {
  logoSrc: string | null      // base64 from file upload
  logoText: string
  baseSlug: string            // e.g. "docs"
  header: {
    tabs: { id, label, href }[]
    loginButtonLabel: string
    ctaButtonLabel: string
  }
  navbar: DocNavSection[]     // ordered list of sections
  pages: Record<pageId, DocPage>  // keyed by UUID
  footer: DocFooterConfig
}

DocNavSection {
  id: string
  title: string
  icon?: LucideIconName
  pages: DocNavPage[]
}

DocNavPage {
  id: string
  slug: string
  title: string
  icon?: LucideIconName
}

DocPage {
  id: string
  slug: string
  title: string
  blocks: EditorBlock[]       // same format as the block editor
}
```

---

## Component Architecture

### Layout components

| Component | File | Receives |
|---|---|---|
| `DocHeader` | `DocHeader.tsx` | `config: DocSiteConfig`, `mode`, `onUpdate`, `onLogoUpdate` |
| `DocNavbar` | `DocNavbar.tsx` | `config`, `mode`, `selectedPageId`, callbacks |
| `DocFooter` | `DocFooter.tsx` | `config: DocFooterConfig`, `mode`, `onUpdate` |
| `DocOnThisPage` | `DocOnThisPage.tsx` | `blocks: EditorBlock[]` |

### Page-level wrappers

| Component | File | Purpose |
|---|---|---|
| `DocSiteEditorPage` | `DocSiteEditorPage.tsx` | Client boundary; wraps Provider + Editor |
| `DocSiteViewerPage` | `DocSiteViewerPage.tsx` | Client boundary; wraps Provider + Viewer |
| `DocSiteEditor` | `DocSiteEditor.tsx` | Full editor layout |
| `DocSiteViewer` | `DocSiteViewer.tsx` | Full viewer layout |

### Utilities

| Component | File | Purpose |
|---|---|---|
| `DocBlockRenderer` | `DocBlockRenderer.tsx` | Read-only block renderer (viewer only) |
| `DocEditorSync` | `DocEditorSync.tsx` | Syncs EditorManager blocks → DocSiteContext |
| `IconPicker` | `IconPicker.tsx` | Modal grid for picking Lucide icons |

---

## Editing Patterns

### ⭐ InlineEdit — the site-wide standard

**File**: `src/components/doc-site/InlineEdit.tsx`

Use `InlineEdit` everywhere a short text value needs to be edited in-place.
**Never use a modal just to edit a label or a short string.**

```tsx
import { InlineEdit } from "@/components/doc-site/InlineEdit";

<InlineEdit
  value={col.title}
  onSave={(v) => patch((c) => ({ ...c, title: v }))}
  className="text-sm text-white/40"
  placeholder="Título"
/>
```

Rules:
- `val` is reset to the current `value` on edit start (prevents stale value)
- `onSave(val)` is called on both blur **and** Enter
- Escape cancels without saving
- The `className` applies to both the `<button>` (display) and `<input>` (editing) states

### Single click / Double click pattern (`DocHeader` tabs)

When a single element has two distinct edit targets:
- **Single click** → edit the secondary value (e.g. the URL/slug/href)
- **Double click** → edit the primary label

Implementation via a 250 ms click timer (see `TabItem` in `DocHeader.tsx`):
```tsx
const clickTimer = useRef(null);
function handleClick() {
  if (clickTimer.current) {
    clearTimeout(clickTimer.current);
    clickTimer.current = null;
    setEditingLabel(true);           // double click → edit label
  } else {
    clickTimer.current = setTimeout(() => {
      clickTimer.current = null;
      setEditingHref(true);          // single click → edit href
    }, 250);
  }
}
```

### Inline hover controls pattern

For lists of items (tab list, link list, column list):
- Wrap each item in `<div className="group ...">`
- Show delete/edit controls with `className="opacity-0 group-hover:opacity-100"`
- Controls include a `<TrashIcon>` button with `hover:text-red-400`

### Modal editing

Only use a modal when editing involves **multiple interdependent fields** that don't fit inline,
or when the action is destructive and needs confirmation.
Header tabs and button labels do NOT qualify — use `InlineEdit` instead.

---

## Editor–Context Bridge (`DocEditorSync`)

The block editor (`EditorManagerProvider`) and the doc-site context are separate React trees.
`DocEditorSync` lives inside `EditorManagerProvider` and syncs `blocks` back up:

```tsx
export function DocEditorSync({ pageId }) {
  const { blocks } = useEditor();
  const { updatePageBlocks } = useDocSite();
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) { mountedRef.current = true; return; } // skip first render
    updatePageBlocks(pageId, blocks);
  }, [blocks, pageId, updatePageBlocks]);

  return null;
}
```

**Critical**: The `mountedRef` skip prevents overwriting the loaded `initialBlocks` on first render.

---

## Page Switching

```tsx
// In DocSiteEditor — key forces remount, resetting editor state
<EditorManagerProvider key={selectedPageId} initialBlocks={activePage.blocks}>
  <DocEditorSync pageId={selectedPageId} />
  <Editor />
</EditorManagerProvider>

// Page title also resets on switch
<input key={selectedPageId} defaultValue={activePage.title} onBlur={...} />
```

**Rule**: Use `key={selectedPageId}` on both the provider and the title input so they remount when the selected page changes.

---

## `initialBlocks` in EditorManager

`EditorManagerProvider` was extended with an `initialBlocks` prop:

```tsx
const [blocks, setBlocks] = useState<EditorBlock[]>(initialBlocks ?? []);
const hadInitialBlocks = useRef((initialBlocks?.length ?? 0) > 0);

useEffect(() => {
  // Only auto-add empty block when there were no initial blocks
  if (blocks.length <= 0 && !hadInitialBlocks.current) {
    addBlock({ type: "p", content: [{ text: "" }] });
  }
}, [blocks.length]);
```

---

## Auto-save & Publish

- Every call to `mutateDraft()` sets `isDirty = true`.
- A `useEffect` on `[state, isDirty]` triggers a 800ms debounced `saveDocSiteState`.
- `updatePageBlocks` calls `setState` directly (bypassing `mutateDraft`) to avoid heavy debounce on each keystroke — still sets `isDirty = true`.
- `publish()` sets `published = draft` and calls `saveDocSiteState` immediately (no debounce).

---

## localStorage Initialization Guard

`loadDocSiteState` is called **once** per provider mount using a `useRef` cache.
This prevents two different default configs (with different UUIDs) from being created:

```tsx
const initRef = useRef<{ s: DocSiteState; pid: string | null } | null>(null);
if (!initRef.current) {
  const s = loadDocSiteState(projectId);
  initRef.current = { s, pid: s.draft.navbar[0]?.pages[0]?.id ?? null };
}
const [state, setState] = useState<DocSiteState>(initRef.current.s);
const [selectedPageId, setSelectedPageId] = useState<string | null>(initRef.current.pid);
```

---

## Icon System

`src/lib/doc-site-icons.tsx` exports:
- `ICON_MAP: Record<LucideIconName, ComponentType>` — 38 Lucide icons
- `DocIcon({ name, className, size })` — safe renderer (returns null for unknown names)
- `ALL_ICONS: LucideIconName[]` — for the picker grid

`LucideIconName` is a string union defined in `src/lib/doc-site-types.ts`.

---

## Block Renderer (Viewer)

`DocBlockRenderer` renders `EditorBlock[]` read-only using `renderInlineHTML`:

```tsx
function InlineEl({ tag, content, className }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = renderInlineHTML(content);
  }, [content]);
  return React.createElement(tag, { ref, className });
}
```

**Rule**: Never render inline content via JSX — always use `innerHTML` via `renderInlineHTML` to match the editor's output exactly.

**Rule**: `ListItem` must be a separate component (not inline in `.map()`) because it calls `useRef` + `useEffect`.

---

## Creation Buttons

Every entity type has an explicit creation button (no implicit actions):

| Entity | Button label | Location |
|---|---|---|
| Header tab | "Nova aba" | Inline in header tabs row (always visible in editor mode) |
| Section | "Nova seção" | Bottom of `DocNavbar` |
| Page | "Adicionar página" | Bottom of each section in `DocNavbar` |
| Footer column | "Nova coluna" | End of columns row in `DocFooter` |
| Footer link | "Novo link" | Bottom of each column in `DocFooter` |
| Footer legal link | "Novo link legal" | End of legal links row in `DocFooter` |

**Rule**: Every creation button must be **directly visible** in the UI — never hidden behind a modal.
Clicking "Nova aba" creates the tab immediately with a default value; the user then edits inline.

---

## Viewer Behavior

- If `published === null`: shows a centered "Nenhuma versão publicada" message with a link back to the editor.
- If `published` is set: renders the full Mintlify-style viewer with header, left nav, content, right ToC, prev/next navigation, and footer.
- The viewer always uses `published`, never `draft`.
