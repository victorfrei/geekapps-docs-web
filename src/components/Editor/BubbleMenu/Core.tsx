import {
  Bold,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Italic,
  Link,
  MoreHorizontal,
  Strikethrough,
  Trash2,
  Underline,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LANGUAGES } from "@/components/Blocks/CodeBlock";
import { type InlineStyle, useEditor } from "@/contexts/EditorManager";
import {
  applyMeta,
  applyStyle,
  getOffsetWithBreaks,
  selectionHasStyle,
  selectionHref,
  setCaret,
} from "../Core/inline";
import { ColorBtn } from "./ColorBtn";
import { ColorPanel } from "./ColorPanel";
import type { OpenMenu } from "./constants";
import { HeadingBtn } from "./HeadingBtn";
import { ImproveBtn } from "./ImproveBtn";
import { LinkPanel } from "./LinkPanel";
import { MoreMenu } from "./MoreMenu";
import { ToolBtn, VDivider } from "./primitives";

export default function BubbleMenu() {
  const {
    selectionRect,
    updateBlock,
    selectedBlock,
    blocks,
    removeBlock,
    setSelectionRect,
  } = useEditor();

  const [headingOpen, setHeadingOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>("none");
  const [linkVal, setLinkVal] = useState("");
  const [textColor, setTextColor] = useState("#d4d4d4");
  const [highlight, setHighlight] = useState("transparent");
  const [activeStyles, setActiveStyles] = useState<Set<InlineStyle>>(new Set());
  const [copied, setCopied] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  // Keep a ref to blocks so the selection effect doesn't re-run during streaming
  const blocksRef = useRef(blocks);
  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);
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
    const block = blocksRef.current.find((b) => b.id === selectedBlock);
    if (!block) return;
    const styles: InlineStyle[] = [
      "bold",
      "italic",
      "underline",
      "strikethrough",
      "code",
    ];
    const active = new Set<InlineStyle>(
      styles.filter((s) => selectionHasStyle(block.content, start, end, s)),
    );
    setActiveStyles(active);
    const href = selectionHref(block.content, start, end);
    if (href) setLinkVal(href);
    else setLinkVal("");
  }, [selectionRect, selectedBlock]);

  if (!selectionRect) return null;

  const selectedBlockData = blocks.find((b) => b.id === selectedBlock);
  const isCodeBlock = selectedBlockData?.type === "code";

  // Flip above/below based on available space
  const above = selectionRect.top - 50 < 10;
  const top = above ? selectionRect.bottom + 8 : selectionRect.top - 60;
  const left = Math.max(
    10,
    Math.min(selectionRect.left - 10, window.innerWidth - 320),
  );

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

  if (isCodeBlock) {
    const code = selectedBlockData?.content.map((n) => n.text).join("") ?? "";
    const currentLang = selectedBlockData?.language ?? "automatic";
    const displayLang = currentLang === "automatic" ? "auto" : currentLang;
    const handleCopy = () => {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };
    const handleDelete = () => {
      if (!selectedBlock) return;
      removeBlock(selectedBlock);
      setSelectionRect(null);
    };

    return (
      <div
        ref={rootRef}
        data-bubble-menu
        style={{ top, left }}
        className="fixed z-50"
      >
        <div className="relative flex items-center gap-0.5 px-1.5 rounded-full shadow-lg bg-background border border-border">
          {/* language picker */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setOpenMenu((p) => (p === "lang" ? "none" : "lang"));
            }}
            className="flex items-center gap-1 px-2 h-8 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {displayLang}
            <ChevronDown size={10} />
          </button>
          <VDivider />
          <ToolBtn onClick={handleCopy}>
            {copied ? (
              <Check size={16} className="text-green-400" />
            ) : (
              <Copy size={16} />
            )}
          </ToolBtn>
          <VDivider />
          <ToolBtn onClick={handleDelete}>
            <Trash2 size={16} className="text-red-400" />
          </ToolBtn>
        </div>
        {openMenu === "lang" && (
          <div
            className={`absolute left-0 z-50 bg-popover border border-border rounded-xl p-1 min-w-36 max-h-60 overflow-y-auto shadow-xl ${above ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"}`}
          >
            {LANGUAGES.map((lang) => (
              <button
                type="button"
                key={lang}
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (selectedBlock)
                    updateBlock(selectedBlock, { language: lang });
                  setOpenMenu("none");
                }}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors font-[inherit]
                  ${currentLang === lang ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                {lang}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-bubble-menu
      style={{ top, left }}
      className="fixed z-50"
    >
      <div className="flex items-center gap-0.5 px-1.5 rounded-full shadow-lg bg-background border border-border">
        <ImproveBtn
          active={openMenu === "improve"}
          onClick={() => toggle("improve")}
          onClose={() => setOpenMenu("none")}
        />
        <VDivider />
        <HeadingBtn
          blockType={blocks.find((b) => b.id === selectedBlock)?.type ?? "p"}
          open={headingOpen}
          onToggle={() => {
            setHeadingOpen((v) => !v);
            setOpenMenu("none");
          }}
          onSelect={(type) => {
            if (selectedBlock) updateBlock(selectedBlock, { type });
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
          active={activeStyles.has("code")}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat("code");
          }}
        >
          <Code2 size={14} />
        </ToolBtn>
        <ToolBtn
          active={openMenu === "link" || !!linkVal}
          onClick={() => toggle("link")}
        >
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
          above={above}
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
          above={above}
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

      {openMenu === "more" && (
        <MoreMenu above={above} onClose={() => setOpenMenu("none")} />
      )}
    </div>
  );
}
