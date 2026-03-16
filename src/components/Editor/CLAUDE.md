# Editor Component Patterns

## Menu overlay structure

Both `BubbleMenu` and `HandleMenu` follow the same folder pattern:

```
Editor/
  BubbleMenu/
    Core.tsx     ← component implementation
    index.ts     ← re-exports default from Core
    primitives.tsx, constants.ts, ...  ← sub-components
  HandleMenu/
    Core.tsx
    index.ts
```

**index.ts** is always a single-line barrel:
```ts
export { default } from "./Core";
```

Consumers import via the folder name — `import HandleMenu from "./HandleMenu"` resolves to `index.ts`.

## Accessibility on overlay divs

Static `<div>` elements with interactive event handlers must declare a role to satisfy `a11y/noStaticElementInteractions`:

- Action pill / toolbar wrapping buttons → `role="toolbar"` + `aria-label`
- Pointer-capture overlay (drag surface) → `role="presentation"` + `aria-hidden="true"`
- Decorative/indicator divs with `pointer-events-none` → no role needed

## Block element pattern

Every block element that carries `data-id` must follow this base pattern (matching TextBlock):

```
relative w-full min-h-14 px-8 py-4 cursor-text
before:pointer-events-none before:absolute before:inset-0
before:flex before:items-center
before:text-foreground/30 before:transition-opacity before:duration-250
```

- `min-h-14` — guarantees a 56 px hover target for the HandleMenu even when empty
- `px-8` — extends the hover area to the sides so the handle is easy to trigger
- `py-4` — vertically centers the caret and text via symmetric padding (56 px − ~24 px line-height = 16 px each side)
- `before:inset-0 before:flex before:items-center` — centers the placeholder text using flex on the pseudo-element; this also centers it for empty caret position

Variants that modify the left padding (QuoteBlock with `pl-12`, HeadingBlock with `before:pl-8`) must update `before:pl-*` to match, so the placeholder aligns with the actual text indent.

## HandleMenu pill animation

The pill position is driven by inline `style={{ top, left }}`. Smooth movement between blocks is achieved with a CSS transition in the same style object:
```tsx
style={{ top: ..., left: ..., transition: "top 120ms ease, left 120ms ease" }}
```
No animation library needed — the pill is always mounted while a block is hovered, so the transition applies on every position change.

## Stable callbacks inside useEffect

`scheduleHide` and `cancelHide` are declared with `useCallback` and empty deps so they remain referentially stable. State they need to read at call time (e.g. `menuOpen`) is kept in a `useRef` that is synced via a separate `useEffect`. This avoids re-registering the `mousemove` listener on every render.

## HandleMenu "+" button

Calls `onAddBlock`, which mirrors the Enter key handler in `Editor.tsx`:
1. `addBlock({ type: "p", content: [{ text: "" }] })`
2. `requestAnimationFrame` → query new `[data-id]` element
3. `setCaret(el, 0)` + `window.getSelection()` range → places caret at start
4. `setSelectedBlock(newBlock.id)` → marks block as active

## HandleMenu block menu positioning

The `BlockMenu` uses CSS `right` (not `left`) for horizontal placement so it always appears to the **left** of the handle pill:

```ts
right: window.innerWidth - rect.left + 8
```

`rect.left` is the block's left edge in the viewport. Adding 8 px gives a small gap between the menu's right edge and the content area. The menu renders with `style={{ top, right }}` as a `position: fixed` element.

When the menu is open, `onMouseMove` returns early (`menuOpenRef.current`) so the handle pill stays frozen on the active block and does not follow the cursor.

## HandleMenu grip button

- **Click** (pointer moved < 5 px): opens `BlockMenu` context menu
- **Drag** (pointer moved ≥ 5 px): reorders blocks via `moveBlock`

Detection uses `startY` stored in `DragState` compared against current `y` in `onPointerUp`.

## Inline code style

`"code"` is a member of `InlineStyle` and is toggled via the BubbleMenu `Code2` button. Rendering in `renderInline.ts` wraps the text in a `<code>` element with inline styles (monospace font, muted background, small padding/radius). The `code` wrap is applied **before** `underline`/`italic`/`bold` so those styles nest inside it. Paste parsing in `parsePaste.ts` recognises `<code>` tags and pushes `"code"` into `nextStyles`.

## List block single-element pattern

`ListBlock` renders as a single `<p data-id={id} data-marker={…}>` instead of a `<div>` wrapper + inner `<p>`. The bullet/number marker is injected via a CSS `::before` pseudo-element driven by `attr(data-marker)` (defined in `globals.css`). This keeps the `data-id` on the outermost element so HandleMenu hover and caret placement work correctly. The placeholder uses `after:` (not `before:`) to avoid conflicting with the marker pseudo-element.

## Menu bounds checking

All floating menus (`BubbleMenu`, `SlashMenu`, `AiMenu`) clamp their `left` position so they never overflow the right edge of the viewport:

- `BubbleMenu`: `left = Math.max(10, Math.min(rect.left - 10, window.innerWidth - 320))`
- `SlashMenu`: smart flip — if `left + MENU_WIDTH > window.innerWidth - 8`, use `window.innerWidth - MENU_WIDTH - 8`
- `AiMenu`: `left: Math.min(left, window.innerWidth - 264)`

`BubbleMenu` also drops `window.scrollY` from `top` since it uses `position: fixed` (viewport-relative), not `position: absolute`.
