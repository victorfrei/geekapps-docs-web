import {
  useEditor,
  type InlineNode,
  type InlineStyle,
} from "@/contexts/EditorManager";

export default function BubbleMenu() {
  const { selectionRect, updateBlock, selectedBlock } = useEditor();

  if (!selectionRect) return null;

  const top = selectionRect.top + window.scrollY - 48; // 48px acima da seleção
  const left = selectionRect.left + selectionRect.width / 2; // centralizado

  const applyFormat = (format: InlineStyle) => {
    if (!selectedBlock) return;

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const blockElem = document.querySelector<HTMLElement>(
      `[data-id="${selectedBlock}"]`,
    );
    if (!blockElem) return;

    // posição da seleção relativa ao texto completo do bloco
    const fullText = blockElem.textContent ?? "";

    // cria um range do início do bloco até o início da seleção
    const preRange = document.createRange();
    preRange.setStart(blockElem, 0);
    preRange.setEnd(range.startContainer, range.startOffset);
    const start = preRange.toString().length;

    // cria um range do início do bloco até o fim da seleção
    const endRange = document.createRange();
    endRange.setStart(blockElem, 0);
    endRange.setEnd(range.endContainer, range.endOffset);
    const end = endRange.toString().length;

    // divide em 3 partes
    const before = fullText.slice(0, start); // texto antes da seleção
    const selected = fullText.slice(start, end); // texto selecionado
    const after = fullText.slice(end); // texto depois da seleção

    const newContent: InlineNode[] = [
      ...(before ? [{ text: before }] : []),
      { text: selected, styles: [format] },
      ...(after ? [{ text: after }] : []),
    ];

    updateBlock(selectedBlock, { content: newContent });
  };

  return (
    <div
      style={{ top, left, transform: "translateX(-50%)" }}
      className="fixed z-50 flex items-center gap-1 px-2 py-1 rounded-lg shadow-lg bg-popover border border-border"
    >
      <button
        onMouseDown={(e) => {
          e.preventDefault();
          applyFormat("bold");
        }}
        className="p-1 hover:bg-muted rounded text-sm font-bold"
      >
        B
      </button>

      <button
        onMouseDown={(e) => {
          e.preventDefault();
          applyFormat("italic");
        }}
        className="p-1 hover:bg-muted rounded text-sm italic"
      >
        I
      </button>

      <button
        onMouseDown={(e) => {
          e.preventDefault();
          applyFormat("underline");
        }}
        className="p-1 hover:bg-muted rounded text-sm underline"
      >
        U
      </button>

      <button
        onMouseDown={(e) => {
          e.preventDefault();
          applyFormat("strikethrough");
        }}
        className="p-1 hover:bg-muted rounded text-sm line-through"
      >
        S
      </button>
    </div>
  );
}
