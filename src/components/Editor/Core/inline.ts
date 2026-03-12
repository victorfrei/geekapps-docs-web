import type { InlineNode, InlineStyle } from "@/contexts/EditorManager";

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

    if (
      prev &&
      JSON.stringify(prev.styles ?? []) === JSON.stringify(node.styles ?? [])
    ) {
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

export function applyStyle(
  nodes: InlineNode[],
  start: number,
  end: number,
  style: InlineStyle,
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

      if (before) result.push({ text: before, styles: node.styles });

      if (middle)
        result.push({
          text: middle,
          styles: [...(node.styles ?? []), style],
        });

      if (after) result.push({ text: after, styles: node.styles });
    }

    acc = nodeEnd;
  }

  return mergeNodes(result);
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

  return mergeNodes(result);
}
