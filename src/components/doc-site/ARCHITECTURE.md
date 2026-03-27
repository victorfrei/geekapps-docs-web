# Doc Site — Architecture

Mintlify-style documentation editor and viewer. Supports both an **editor mode** (full WYSIWYG editing) and a **viewer mode** (read-only public docs).

---

## File Structure

```
doc-site/
│
│  # Shared utilities
├── utils.ts                      linkTarget() helper
│
│  # Feature folders — each has an index.ts barrel
├── doc-header/
│   ├── index.ts                  re-exports DocHeader, DocHeaderProps
│   ├── DocHeader.tsx             sticky header: logo, tabs, action buttons, editor controls
│   ├── LogoArea.tsx              logo image upload + inline text edit
│   ├── ActionButtonColorPicker.tsx  color swatch popup + icon picker entry
│   └── colorUtils.ts             PRESET_COLORS array, colorClass() mapping
│
├── doc-navbar/
│   ├── index.ts                  re-exports DocNavbar, DocNavbarProps
│   ├── DocNavbar.tsx             left sidebar: search, sections list
│   ├── SectionRow.tsx            collapsible section with page list + DnD reorder
│   └── SubPageList.tsx           recursive nested sub-pages with DnD reorder
│
├── doc-footer/
│   ├── index.ts                  re-exports DocFooter, DocFooterProps
│   ├── DocFooter.tsx             footer: link columns, copyright, legal + social bar
│   ├── ColumnTitle.tsx           column section header with context menu
│   ├── SocialSvg.tsx             branded SVG icons (Twitter, GitHub, LinkedIn, Discord, YouTube)
│   └── SocialPicker.tsx          popup for selecting available social platforms to add
│
│  # Single-component files (no sub-splitting needed)
├── DocItem.tsx                   unified interactive item (tab / nav-page / footer-link / action-button)
├── DocBlockRenderer.tsx          renders EditorBlocks as HTML (h1-h3, quote, code, hr, lists, link, paragraph)
├── DocCommandMenu.tsx            Cmd+K global search dialog (Base UI Dialog)
├── DocEditorSync.tsx             syncs EditorManager blocks → DocSiteContext on change
├── DocOnThisPage.tsx             floating table of contents from h1/h2/h3 blocks
├── ContextMenu.tsx               portal right-click context menu + useContextMenu hook
├── IconPicker.tsx                icon selection grid with search (ALL_ICONS)
├── InlineEdit.tsx                click-to-edit inline text field
│
│  # Page-level wrappers (provide DocSiteContext)
├── DocSiteEditorPage.tsx         wraps DocSiteEditor with DocSiteProvider
├── DocSiteViewerPage.tsx         wraps DocSiteViewer with DocSiteProvider
│
│  # Layout orchestrators
├── DocSiteEditor.tsx             full editor layout: header + navbar + block editor + footer + command menu
└── DocSiteViewer.tsx             full viewer layout: header + navbar + block renderer + prev/next + footer
```

---

## Component Hierarchy

```
DocSiteEditorPage / DocSiteViewerPage   (context providers)
  └── DocSiteEditor / DocSiteViewer     (layout orchestrators)
        ├── DocHeader                   (feature folder)
        │     ├── LogoArea
        │     └── ActionButtonColorPicker
        ├── DocNavbar                   (feature folder)
        │     └── SectionRow
        │           └── SubPageList (recursive)
        ├── DocFooter                   (feature folder)
        │     ├── ColumnTitle
        │     ├── SocialSvg
        │     └── SocialPicker
        ├── DocCommandMenu
        ├── DocOnThisPage
        └── Editor / DocBlockRenderer
```

---

## Key Patterns

### Dual mode (`mode: "editor" | "viewer"`)
Every region component (`DocHeader`, `DocNavbar`, `DocFooter`) and item component (`DocItem`) accepts a `mode` prop. In **editor** mode, elements are interactive (inline edit, drag-and-drop, context menus, add/remove controls). In **viewer** mode, everything is read-only.

### `DocItem` — unified interactive item
The single `DocItem` component handles all four item types via the `variant` prop:
- `"tab"` — header navigation tab
- `"nav-page"` — sidebar navigation page
- `"footer-link"` — footer column link
- `"action-button"` — header CTA button

Interaction standard:
- 1 click → `onClick` (navigate/select)
- 2 clicks → inline label edit (editor mode)
- Icon area click → opens `IconPicker` (editor mode)
- Right-click → `ContextMenu` with edit/remove options

`SortableDocItem` wraps `DocItem` with `@dnd-kit/sortable` for drag-and-drop. The entire item is the drag handle (`activationConstraint.distance = 6` avoids interfering with clicks).

### Inline editing
`InlineEdit` — a reusable `button → input` swap component. Clicking the button activates an `<input>`, blur/Enter saves, Escape cancels. Used for: logo text, copyright, section titles, column titles, footer logo text.

`DocItem` uses its own built-in inline edit (`editingLabel` state) so it can combine label editing with icon area and href popup in the same row.

### Context menus
`useContextMenu()` returns `{ menuState, openMenu, closeMenu }`. `openMenu(event, items)` records cursor position and menu items. `ContextMenu` renders via a React portal, clamped to the viewport. Used in `SectionRow`, `ColumnTitle`, and `DocItem`.

### Drag-and-drop
Uses `@dnd-kit/core` + `@dnd-kit/sortable`. Each reorderable list wraps items in `DndContext` + `SortableContext`. On `DragEnd`, `arrayMove` reorders the array and the updated IDs are sent up via a callback prop.

Cross-column link dragging (footer) uses `DragOverlay` to show a ghost element while dragging.

### Global search (Cmd+K)
`DocCommandMenu` listens for `metaKey/ctrlKey + K` globally and opens a Base UI `Dialog`. In editor mode, the `DocNavbar` search box acts as a trigger button (passes `onSearchClick` → `setCommandOpen(true)` in `DocSiteEditor`). In viewer mode, the navbar has a live-filter input instead.

### Link targets
`linkTarget(href)` in `utils.ts` returns `"_blank"` for external/absolute URLs and `undefined` for anchor links (`#`). Always pair `target="_blank"` with `rel="noopener noreferrer"`.

### Action button colors
`colorUtils.ts` in `doc-header/` defines:
- `PRESET_COLORS` — 6 color options with display name, value, and Tailwind class
- `colorClass(color?)` — maps `ActionButtonColor` to full Tailwind button classes

Color `undefined` renders a neutral outlined button (default style).

### Footer logo sync
`DocFooter` receives `siteLogoText?: string` from the parent layout. The footer logo column displays `siteLogoText ?? config.logoText` as read-only text — it always mirrors the site name and cannot be edited independently.

### Dark mode
All components use light-mode defaults with `dark:` variants. The `dark` class is applied to `<html>` by a theme manager. Example mapping:

| Light | Dark |
|---|---|
| `bg-white` | `dark:bg-[#0a0a0b]` |
| `text-gray-900` | `dark:text-white` |
| `text-gray-400` | `dark:text-white/30` |
| `border-gray-200` | `dark:border-white/10` |
| `hover:bg-gray-100` | `dark:hover:bg-white/5` |

### Feature folder convention
Components with 3+ internal sub-components are organized into a folder:
- `doc-header/`, `doc-navbar/`, `doc-footer/`
- Each folder has an `index.ts` that re-exports the public surface
- Root-level barrel files (`DocHeader.tsx`, `DocNavbar.tsx`, `DocFooter.tsx`) re-export from the folder, so external import paths are unchanged
- Internal components stay private to their folder (not re-exported from `index.ts`)

---

## Data Flow

```
DocSiteContext (draft + published)
  ↓ draft config
DocSiteEditor
  ├── DocHeader    ← onUpdate patches header
  ├── DocNavbar    ← onAddPage / onRemovePage / onReorderPages / etc.
  ├── Editor       ← blocks edited live
  │     └── DocEditorSync → writes blocks back to context
  └── DocFooter    ← onUpdate patches footer

DocSiteContext.publish() → copies draft → published
DocSiteViewer reads published (or draft as fallback)
```
