import type {
  InlineNode,
  InlineStyle,
  RenderNode,
} from "@/contexts/EditorManager";

export function splitNode(node: InlineNode, offset: number): InlineNode[] {
  if (offset <= 0 || offset >= node.text.length) return [node];

  return [
    { text: node.text.slice(0, offset), styles: node.styles },
    { text: node.text.slice(offset), styles: node.styles },
  ];
}

export function mergeNodes(nodes: InlineNode[]): InlineNode[] {
  const result: InlineNode[] = [];

  for (const node of nodes) {
    const prev = result[result.length - 1];

    const sameStyles =
      prev &&
      JSON.stringify(prev.styles ?? []) === JSON.stringify(node.styles ?? []) &&
      (prev.color ?? null) === (node.color ?? null) &&
      (prev.highlight ?? null) === (node.highlight ?? null) &&
      (prev.href ?? null) === (node.href ?? null);

    // Não merge se qualquer um dos dois contém \n
    const hasBreak = prev?.text.includes("\n") || node.text.includes("\n");

    if (sameStyles && !hasBreak) {
      prev.text += node.text;
    } else {
      result.push({ ...node });
    }
  }

  return result;
}

export function findNodeAtOffset(nodes: InlineNode[], offset: number) {
  let acc = 0;

  for (let i = 0; i < nodes.length; i++) {
    const end = acc + nodes[i].text.length;

    if (offset <= end) {
      return {
        index: i,
        localOffset: offset - acc,
      };
    }

    acc = end;
  }

  if (nodes.length === 0) return { index: 0, localOffset: 0 };

  return {
    index: nodes.length - 1,
    localOffset: nodes[nodes.length - 1].text.length,
  };
}

export function insertText(
  nodes: InlineNode[],
  offset: number,
  text: string,
): InlineNode[] {
  if (nodes.length === 0) return mergeNodes([{ text }]);

  const { index, localOffset } = findNodeAtOffset(nodes, offset);

  const node = nodes[index];
  const split = splitNode(node, localOffset);

  const newNodes = [
    ...nodes.slice(0, index),
    ...split,
    ...nodes.slice(index + 1),
  ];

  const insertIndex = index + (localOffset > 0 ? 1 : 0);

  newNodes.splice(insertIndex, 0, {
    text,
    styles: node.styles,
  });

  return mergeNodes(newNodes);
}

export function selectionHasStyle(
  nodes: InlineNode[],
  start: number,
  end: number,
  style: InlineStyle,
): boolean {
  if (start >= end) return false;
  let acc = 0;

  for (const node of nodes) {
    const nodeStart = acc;
    const nodeEnd = acc + node.text.length;
    acc = nodeEnd;

    if (end <= nodeStart || start >= nodeEnd) continue;

    if (!(node.styles ?? []).includes(style)) return false;
  }

  return true;
}

export function applyStyle(
  nodes: InlineNode[],
  start: number,
  end: number,
  style: InlineStyle,
): InlineNode[] {
  const removing = selectionHasStyle(nodes, start, end, style);
  let acc = 0;
  const result: InlineNode[] = [];

  for (const node of nodes) {
    const nodeStart = acc;
    const nodeEnd = acc + node.text.length;

    if (end <= nodeStart || start >= nodeEnd) {
      result.push(node);
    } else {
      const before = node.text.slice(0, Math.max(0, start - nodeStart));
      const middle = node.text.slice(
        Math.max(0, start - nodeStart),
        Math.min(node.text.length, end - nodeStart),
      );
      const after = node.text.slice(Math.max(0, end - nodeStart));

      if (before) result.push({ text: before, styles: node.styles });

      if (middle) {
        const newStyles = removing
          ? (node.styles ?? []).filter((s) => s !== style)
          : [...new Set([...(node.styles ?? []), style])];
        result.push({
          text: middle,
          styles: newStyles.length ? newStyles : undefined,
        });
      }

      if (after) result.push({ text: after, styles: node.styles });
    }

    acc = nodeEnd;
  }

  return mergeNodes(result);
}

export function applyMeta(
  nodes: InlineNode[],
  start: number,
  end: number,
  meta: {
    color?: string | null;
    highlight?: string | null;
    href?: string | null;
  },
): InlineNode[] {
  let acc = 0;
  const result: InlineNode[] = [];

  for (const node of nodes) {
    const nodeStart = acc;
    const nodeEnd = acc + node.text.length;

    if (end <= nodeStart || start >= nodeEnd) {
      result.push(node);
    } else {
      const before = node.text.slice(0, Math.max(0, start - nodeStart));
      const middle = node.text.slice(
        Math.max(0, start - nodeStart),
        Math.min(node.text.length, end - nodeStart),
      );
      const after = node.text.slice(Math.max(0, end - nodeStart));

      if (before) result.push({ ...node, text: before });

      if (middle) {
        const updated: InlineNode = { ...node, text: middle };
        if ("color" in meta) updated.color = meta.color ?? undefined;
        if ("highlight" in meta)
          updated.highlight = meta.highlight ?? undefined;
        if ("href" in meta) updated.href = meta.href ?? undefined;
        result.push(updated);
      }

      if (after) result.push({ ...node, text: after });
    }

    acc = nodeEnd;
  }

  return mergeNodes(result);
}

export function deleteRange(
  nodes: InlineNode[],
  start: number,
  end: number,
): InlineNode[] {
  if (start >= end) return nodes;

  let acc = 0;
  const result: InlineNode[] = [];

  for (const node of nodes) {
    const nodeStart = acc;
    const nodeEnd = acc + node.text.length;

    if (end <= nodeStart || start >= nodeEnd) {
      result.push(node);
    } else {
      const before = node.text.slice(0, Math.max(0, start - nodeStart));
      const after = node.text.slice(
        Math.min(node.text.length, end - nodeStart),
      );
      const remaining = before + after;
      if (remaining) result.push({ ...node, text: remaining });
    }

    acc = nodeEnd;
  }

  return mergeNodes(result.length ? result : [{ text: "" }]);
}

export function deleteBackward(
  nodes: InlineNode[],
  offset: number,
): InlineNode[] {
  if (offset === 0) return nodes;

  let acc = 0;

  const result: InlineNode[] = [];

  for (const node of nodes) {
    const start = acc;
    const end = acc + node.text.length;

    if (offset > start && offset <= end) {
      const local = offset - start;

      const newText = node.text.slice(0, local - 1) + node.text.slice(local);

      if (newText) {
        result.push({ ...node, text: newText });
      }
    } else {
      result.push(node);
    }

    acc = end;
  }

  return mergeNodes(result.length ? result : [{ text: "" }]);
}

export function selectionHref(
  nodes: InlineNode[],
  start: number,
  end: number,
): string | null {
  if (start >= end) return null;
  let acc = 0;
  let href: string | null = null;

  for (const node of nodes) {
    const nodeStart = acc;
    const nodeEnd = acc + node.text.length;
    acc = nodeEnd;

    if (end <= nodeStart || start >= nodeEnd) continue;

    if (!node.href) return null;
    if (href === null) href = node.href;
    else if (href !== node.href) return null;
  }

  return href;
}

export function setCaret(elem: HTMLElement, targetOffset: number) {
  const selection = window.getSelection();
  if (!selection) return;

  let remaining = targetOffset;

  const walk = (node: Node): boolean => {
    // Conta <br> como 1 caractere
    if (node.nodeName === "BR") {
      if (remaining === 0) {
        const range = document.createRange();
        // Posiciona depois do <br>, no início da nova linha
        range.setStartAfter(node);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        return true;
      }
      remaining -= 1;
      return false;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      const len = node.textContent?.length ?? 0;
      if (remaining <= len) {
        const range = document.createRange();
        range.setStart(node, remaining);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        return true;
      }
      remaining -= len;
      return false;
    }

    for (const child of Array.from(node.childNodes)) {
      if (walk(child)) return true;
    }

    return false;
  };

  walk(elem);
}

export function expandNodes(content: InlineNode[]): RenderNode[] {
  const result: RenderNode[] = [];

  // Verifica se o último node termina com \n (trailing real)
  const lastNode = content[content.length - 1];
  const hasTrailingBreak = lastNode?.text.endsWith("\n");

  for (const node of content) {
    const segments = node.text.split("\n");

    segments.forEach((segment, i) => {
      result.push({
        text: segment,
        styles: node.styles,
        color: node.color,
        highlight: node.highlight,
        href: node.href,
      });

      if (i < segments.length - 1) {
        result.push({ type: "br" });
      }
    });
  }

  // Adiciona <br> extra só se realmente termina com \n e não há conteúdo depois
  if (hasTrailingBreak) {
    result.push({ type: "br" });
  }

  return result;
}

// Substitui o preRange.toString().length
export function getOffsetWithBreaks(
  elem: HTMLElement,
  targetContainer: Node,
  targetOffset: number,
): number {
  let offset = 0;

  const walk = (node: Node): boolean => {
    if (node.nodeName === "BR") {
      offset += 1; // conta \n
      return false;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      if (node === targetContainer) {
        offset += targetOffset;
        return true;
      }
      offset += node.textContent?.length ?? 0;
      return false;
    }

    for (const child of Array.from(node.childNodes)) {
      if (walk(child)) return true;
    }

    return false;
  };

  walk(elem);
  return offset;
}
