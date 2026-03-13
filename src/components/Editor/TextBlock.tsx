"use client";

import { useEditor, type InlineNode } from "@/contexts/EditorManager";
import { useCallback, useEffect, useRef } from "react";
import { expandNodes } from "./Core/inline";

type VNode =
  | { kind: "br" }
  | {
      kind: "span";
      text: string;
      styles?: string[];
      color?: string;
      highlight?: string;
      href?: string;
    };

const TextBlock = ({ id, content }: { id: string; content: InlineNode[] }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { selectedBlock } = useEditor();

  console.log(content);

  function buildVNodes(content: InlineNode[]): VNode[] {
    return expandNodes(content).map((eNode) => {
      if ("type" in eNode && eNode.type === "br") return { kind: "br" };
      const node = eNode as InlineNode;
      return {
        kind: "span",
        text: node.text,
        styles: node.styles ?? [],
        color: node.color,
        highlight: node.highlight,
        href: node.href,
      };
    });
  }

  function createDomNode(vnode: VNode): Node {
    if (vnode.kind === "br") return document.createElement("br");

    console.log(vnode);

    const span = document.createElement("span");
    const text = vnode.text.replace(/ $/, "\u00a0");

    let inner: Node = document.createTextNode(text);
    const wrap = (tag: string, child: Node, attrs?: Record<string, string>) => {
      const el = document.createElement(tag);
      if (attrs)
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      el.appendChild(child);
      return el;
    };

    if (vnode.styles?.includes("strikethrough")) inner = wrap("s", inner);
    if (vnode.styles?.includes("underline")) inner = wrap("u", inner);
    if (vnode.styles?.includes("italic")) inner = wrap("em", inner);
    if (vnode.styles?.includes("bold")) inner = wrap("strong", inner);
    if (vnode.href)
      inner = wrap("a", inner, {
        href: vnode.href,
        target: "_blank",
        rel: "noopener noreferrer",
      });

    if (vnode.color) span.className = `text-[${vnode.color}]`;
    if (vnode.highlight && vnode.highlight !== "transparent")
      span.style.backgroundColor = vnode.highlight;

    span.appendChild(inner);
    return span;
  }

  function vnodeKey(vnode: VNode): string {
    if (vnode.kind === "br") return "br";
    const text = vnode.text.replace(/ $/, "\u00a0");
    let h = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    if (vnode.styles?.includes("strikethrough")) h = `<s>${h}</s>`;
    if (vnode.styles?.includes("underline")) h = `<u>${h}</u>`;
    if (vnode.styles?.includes("italic")) h = `<em>${h}</em>`;
    if (vnode.styles?.includes("bold")) h = `<strong>${h}</strong>`;
    if (vnode.href) h = `<a href="${vnode.href}">${h}</a>`;
    return `${h}|${vnode.color ?? ""}|${vnode.highlight ?? ""}`;
  }

  const reconcile = (container: HTMLElement, vnodes: VNode[]) => {
    const existing = Array.from(container.childNodes);

    vnodes.forEach((vnode, i) => {
      const current = existing[i];

      if (vnode.kind === "br") {
        if (!current || current.nodeName !== "BR") {
          container.insertBefore(document.createElement("br"), current ?? null);
        }
        return;
      }

      const expectedKey = vnodeKey(vnode);
      const currentKey =
        current && current.nodeName === "SPAN"
          ? (() => {
              const el = current as HTMLElement;
              return `${el.innerHTML}|${el.style.color ?? ""}|${el.style.backgroundColor ?? ""}`;
            })()
          : null;

      if (currentKey === expectedKey) return; // já está correto, não toca

      const newNode = createDomNode(vnode);
      if (current) {
        container.replaceChild(newNode, current);
      } else {
        container.appendChild(newNode);
      }
    });

    // remove nós extras
    while (container.childNodes.length > vnodes.length) {
      container.removeChild(container.lastChild!);
    }
  };

  useEffect(() => {
    if (!ref.current) return;
    reconcile(ref.current, buildVNodes(content));
  }, [content]);

  return (
    <p
      ref={ref}
      data-id={id}
      className={`relative w-full py-4 cursor-text
    before:pointer-events-none before:absolute before:top-0 before:left-0 before:w-full
    before:py-4 before:text-foreground/30 before:transition-opacity before:duration-250
    ${
      selectedBlock === id && !content[0]?.text
        ? `before:content-["Write,_type_'/'_for_commands…"] before:opacity-100`
        : `before:content-["Write,_type_'/'_for_commands…"] before:opacity-0`
    }`}
    />
  );
};

export default TextBlock;
