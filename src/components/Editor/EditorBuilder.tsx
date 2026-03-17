"use client";

import { useEditor } from "@/contexts/EditorManager";
import CodeBlock from "../Blocks/CodeBlock";
import HeadingBlock from "../Blocks/HeadingBlock";
import HrBlock from "../Blocks/HrBlock";
import LinkBlock from "../Blocks/LinkBlock";
import ListBlock from "../Blocks/ListBlock";
import QuoteBlock from "../Blocks/QuoteBlock";
import TextBlock from "../Blocks/TextBlock";

function renderBlock(block: ReturnType<typeof useEditor>["blocks"][number]) {
  if (block.type === "p") {
    return <TextBlock key={block.id} id={block.id} content={block.content} />;
  }
  if (block.type === "h1" || block.type === "h2" || block.type === "h3") {
    return (
      <HeadingBlock
        key={block.id}
        id={block.id}
        content={block.content}
        level={block.type}
      />
    );
  }
  if (block.type === "hr") {
    return <HrBlock key={block.id} id={block.id} />;
  }
  if (block.type === "quote") {
    return <QuoteBlock key={block.id} id={block.id} content={block.content} />;
  }
  if (block.type === "code") {
    return (
      <CodeBlock
        key={block.id}
        id={block.id}
        content={block.content}
        language={block.language}
      />
    );
  }
  if (block.type === "link") {
    return (
      <LinkBlock
        key={block.id}
        id={block.id}
        content={block.content}
        href={block.href}
      />
    );
  }
  if (block.type === "numbered-list" || block.type === "bullet-list") {
    return (
      <ListBlock
        key={block.id}
        id={block.id}
        items={block.items ?? [block.content]}
        ordered={block.type === "numbered-list"}
      />
    );
  }
  return null;
}

export default function EditorBuilder() {
  const { blocks } = useEditor();

  return (
    <div className="flex flex-col justify-start items-start max-w-4xl pt-5 pb-80 font-dm-sans caret-blue-500 mx-auto">
      {blocks.map((block) => {
        return (
          <div
            key={block.id}
            className="w-full rounded-lg transition-colors"
            style={{
              color: block.textColor || undefined,
              backgroundColor: block.bgColor || undefined,
            }}
          >
            {renderBlock(block)}
          </div>
        );
      })}
    </div>
  );
}
