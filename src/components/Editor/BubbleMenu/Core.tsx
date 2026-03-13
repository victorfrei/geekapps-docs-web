import { useState, useRef, useEffect } from "react";
import { useEditor, type InlineStyle } from "@/contexts/EditorManager";
import {
  applyStyle,
  applyMeta,
  getOffsetWithBreaks,
  selectionHasStyle,
  setCaret,
} from "../Core/inline";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Link,
  MoreHorizontal,
} from "lucide-react";
import type { OpenMenu } from "./constants";
import { VDivider, ToolBtn } from "./primitives";
import { ImproveBtn } from "./ImproveBtn";
import { HeadingBtn } from "./HeadingBtn";
import { ColorBtn } from "./ColorBtn";
import { LinkPanel } from "./LinkPanel";
import { ColorPanel } from "./ColorPanel";
import { MoreMenu } from "./MoreMenu";

export default function BubbleMenu() {
  const { selectionRect, updateBlock, selectedBlock, blocks } = useEditor();

  const [heading, setHeading] = useState("Heading 1");
  const [headingOpen, setHeadingOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>("none");
  const [linkVal, setLinkVal] = useState("");
  const [textColor, setTextColor] = useState("#d4d4d4");
  const [highlight, setHighlight] = useState("transparent");
  const [activeStyles, setActiveStyles] = useState<Set<InlineStyle>>(new Set());

  const rootRef = useRef<HTMLDivElement>(null);
  const savedRange = useRef<{ start: number; end: number } | null>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenMenu("none");
        setHeadingOpen(false);
      }
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    if (!selectionRect) {
      setOpenMenu("none");
      setHeadingOpen(false);
      setActiveStyles(new Set());
      return;
    }

    if (!selectedBlock) return;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const blockElem = document.querySelector<HTMLElement>(
      `[data-id="${selectedBlock}"]`,
    );
    if (!blockElem) return;
    const start = getOffsetWithBreaks(
      blockElem,
      range.startContainer,
      range.startOffset,
    );
    const end = getOffsetWithBreaks(
      blockElem,
      range.endContainer,
      range.endOffset,
    );
    savedRange.current = { start, end };
    const block = blocks.find((b) => b.id === selectedBlock);
    if (!block) return;
    const styles: InlineStyle[] = [
      "bold",
      "italic",
      "underline",
      "strikethrough",
    ];
    const active = new Set<InlineStyle>(
      styles.filter((s) => selectionHasStyle(block.content, start, end, s)),
    );
    setActiveStyles(active);
  }, [selectionRect, selectedBlock, blocks]);

  if (!selectionRect) return null;

  const top = selectionRect.top + window.scrollY - 60;
  const left = selectionRect.left - 10;

  const applyFormat = (format: InlineStyle) => {
    if (!selectedBlock) return;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const blockElem = document.querySelector<HTMLElement>(
      `[data-id="${selectedBlock}"]`,
    );
    if (!blockElem) return;
    const start = getOffsetWithBreaks(
      blockElem,
      range.startContainer,
      range.startOffset,
    );
    const end = getOffsetWithBreaks(
      blockElem,
      range.endContainer,
      range.endOffset,
    );
    updateBlock(selectedBlock, (block) => ({
      content: applyStyle(block.content, start, end, format),
    }));
    requestAnimationFrame(() => {
      const elem = document.querySelector<HTMLElement>(
        `[data-id="${selectedBlock}"]`,
      );
      if (!elem) return;
      setCaret(elem, start);
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const r = sel.getRangeAt(0);
      r.collapse(true);
      // Extend the selection to end offset
      const extendTo = (node: Node, offset: number) => {
        let remaining = offset;
        const walk = (n: Node): boolean => {
          if (n.nodeName === "BR") {
            remaining -= 1;
            return remaining === 0;
          }
          if (n.nodeType === Node.TEXT_NODE) {
            const len = n.textContent?.length ?? 0;
            if (remaining <= len) {
              r.setEnd(n, remaining);
              return true;
            }
            remaining -= len;
            return false;
          }
          for (const child of Array.from(n.childNodes)) {
            if (walk(child)) return true;
          }
          return false;
        };
        walk(node);
      };
      extendTo(elem, end);
      sel.removeAllRanges();
      sel.addRange(r);
    });
  };

  const applyMetaToSelection = (meta: Parameters<typeof applyMeta>[3]) => {
    if (!selectedBlock || !savedRange.current) return;
    const { start, end } = savedRange.current;
    updateBlock(selectedBlock, (block) => ({
      content: applyMeta(block.content, start, end, meta),
    }));
  };

  const toggle = (m: OpenMenu) => {
    setOpenMenu((p) => (p === m ? "none" : m));
    setHeadingOpen(false);
  };

  return (
    <div ref={rootRef} style={{ top, left }} className="fixed z-50">
      <div className="flex items-center gap-0.5 px-1.5 rounded-full shadow-lg bg-background border border-border">
        <ImproveBtn
          active={openMenu === "improve"}
          onClick={() => toggle("improve")}
          onClose={() => setOpenMenu("none")}
        />
        <VDivider />
        <HeadingBtn
          heading={heading}
          open={headingOpen}
          onToggle={() => {
            setHeadingOpen((v) => !v);
            setOpenMenu("none");
          }}
          onSelect={(opt) => {
            setHeading(opt);
            setHeadingOpen(false);
          }}
        />
        <VDivider />
        <ToolBtn
          active={activeStyles.has("bold")}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("bold");
          }}
        >
          <Bold size={16} />
        </ToolBtn>
        <ToolBtn
          active={activeStyles.has("italic")}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("italic");
          }}
        >
          <Italic size={16} />
        </ToolBtn>
        <ToolBtn
          active={activeStyles.has("underline")}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("underline");
          }}
        >
          <Underline size={16} />
        </ToolBtn>
        <ToolBtn
          active={activeStyles.has("strikethrough")}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("strikethrough");
          }}
        >
          <Strikethrough size={16} />
        </ToolBtn>
        <ToolBtn
          active={false}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("code");
          }}
        >
          <Code size={16} />
        </ToolBtn>
        <ToolBtn active={openMenu === "link"} onClick={() => toggle("link")}>
          <Link size={16} />
        </ToolBtn>
        <ColorBtn
          active={openMenu === "color"}
          color={textColor}
          onClick={() => toggle("color")}
        />
        <VDivider />
        <ToolBtn active={openMenu === "more"} onClick={() => toggle("more")}>
          <MoreHorizontal size={16} />
        </ToolBtn>
      </div>

      {openMenu === "link" && (
        <LinkPanel
          linkVal={linkVal}
          setLinkVal={(val) => {
            setLinkVal(val);
            applyMetaToSelection({ href: val || null });
          }}
          onClose={() => setOpenMenu("none")}
        />
      )}

      {openMenu === "color" && (
        <ColorPanel
          textColor={textColor}
          setTextColor={(c) => {
            setTextColor(c);
            applyMetaToSelection({ color: c });
          }}
          highlight={highlight}
          setHighlight={(c) => {
            setHighlight(c);
            applyMetaToSelection({ highlight: c === "transparent" ? null : c });
          }}
        />
      )}

      {openMenu === "more" && <MoreMenu onClose={() => setOpenMenu("none")} />}
    </div>
  );
}
