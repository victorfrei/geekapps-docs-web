"use client";

import { useEffect, useRef } from "react";
import { renderInlineHTML } from "@/components/Blocks/renderInline";
import type { EditorBlock, InlineNode } from "@/contexts/EditorManager";

// Separate component so hooks aren't called inside map
function InlineEl({
  tag: Tag,
  content,
  className,
  id,
  href,
}: {
  tag: keyof React.JSX.IntrinsicElements;
  content: InlineNode[];
  className?: string;
  id?: string;
  href?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = renderInlineHTML(content);
  }, [content]);

  // @ts-expect-error dynamic tag + ref
  return <Tag ref={ref} id={id} href={href} className={className} />;
}

function ListItem({
  item,
  className,
}: {
  item: InlineNode[];
  className?: string;
}) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = renderInlineHTML(item);
  }, [item]);
  return <li ref={ref} className={className} />;
}

function headingId(content: InlineNode[]) {
  return content
    .map((n) => n.text)
    .join("")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

function RenderBlock({ block }: { block: EditorBlock }) {
  const hId = headingId(block.content);

  switch (block.type) {
    case "h1":
      return (
        <InlineEl
          tag="h2"
          content={block.content}
          id={hId}
          className="mt-8 mb-3 scroll-mt-20 text-[1.6rem] font-bold leading-tight text-white"
        />
      );
    case "h2":
      return (
        <InlineEl
          tag="h3"
          content={block.content}
          id={hId}
          className="mt-6 mb-2 scroll-mt-20 text-xl font-semibold text-white"
        />
      );
    case "h3":
      return (
        <InlineEl
          tag="h4"
          content={block.content}
          id={hId}
          className="mt-5 mb-2 scroll-mt-20 text-base font-semibold text-white/90"
        />
      );
    case "quote":
      return (
        <blockquote className="my-4 border-l-4 border-emerald-500/60 pl-4">
          <InlineEl
            tag="p"
            content={block.content}
            className="text-white/65 italic leading-7"
          />
        </blockquote>
      );
    case "code":
      return (
        <pre className="my-4 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#111113] px-5 py-4">
          <InlineEl
            tag="code"
            content={block.content}
            className="whitespace-pre font-mono text-sm text-emerald-300"
          />
        </pre>
      );
    case "hr":
      return <hr className="my-6 border-white/10" />;
    case "bullet-list":
      return (
        <ul className="my-3 list-disc space-y-1 pl-6">
          {(block.items ?? []).map((item, i) => (
            <ListItem
              key={String(i)}
              item={item}
              className="leading-6 text-white/75"
            />
          ))}
        </ul>
      );
    case "numbered-list":
      return (
        <ol className="my-3 list-decimal space-y-1 pl-6">
          {(block.items ?? []).map((item, i) => (
            <ListItem
              key={String(i)}
              item={item}
              className="leading-6 text-white/75"
            />
          ))}
        </ol>
      );
    case "link":
      return (
        <InlineEl
          tag="a"
          content={block.content}
          href={block.href ?? "#"}
          className="my-1 block text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
        />
      );
    default:
      return (
        <InlineEl
          tag="p"
          content={block.content}
          className="my-2 leading-7 text-white/75"
        />
      );
  }
}

export function DocBlockRenderer({ blocks }: { blocks: EditorBlock[] }) {
  if (!blocks?.length) {
    return (
      <p className="italic text-white/25">Nenhum conteúdo ainda.</p>
    );
  }
  return (
    <div className="space-y-0.5">
      {blocks.map((block) => (
        <RenderBlock key={block.id} block={block} />
      ))}
    </div>
  );
}
