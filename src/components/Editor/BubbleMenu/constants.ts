import type { BlockType } from "@/contexts/EditorManager";

export const HEADING_OPTIONS: { label: string; type: BlockType }[] = [
  { label: "Text", type: "p" },
  { label: "Heading 1", type: "h1" },
  { label: "Heading 2", type: "h2" },
  { label: "Heading 3", type: "h3" },
  { label: "Heading 4", type: "h4" },
  { label: "Quote", type: "quote" },
  { label: "Code Block", type: "code" },
  { label: "Bullet List", type: "bullet-list" },
  { label: "Numbered List", type: "numbered-list" },
];

export const IMPROVE_ITEMS: ({ label: string; hasSubmenu?: boolean } | null)[] =
  [
    { label: "Adjust tone", hasSubmenu: true },
    { label: "Fix spelling & grammar" },
    { label: "Extend text" },
    { label: "Reduce text" },
    { label: "Simplify text" },
    { label: "Emojify" },
    null,
    { label: "Ask AI" },
    { label: "Complete sentence" },
    { label: "Summarize" },
    { label: "Translate", hasSubmenu: true },
  ];

export const TONE_OPTIONS = [
  "Academic",
  "Business",
  "Casual",
  "Childfriendly",
  "Confident",
  "Conversational",
  "Creative",
  "Emotional",
  "Excited",
  "Formal",
  "Friendly",
  "Funny",
  "Humorous",
  "Informative",
  "Inspirational",
  "Memeify",
  "Narrative",
  "Objective",
  "Persuasive",
  "Poetic",
];

export const TRANSLATE_LANGS = [
  "English",
  "Korean",
  "Chinese",
  "Japanese",
  "Spanish",
  "Russian",
  "French",
  "Portuguese",
  "German",
  "Italian",
  "Dutch",
  "Indonesian",
  "Vietnamese",
  "Turkish",
  "Arabic",
];

export const TEXT_COLORS = [
  "#d4d4d4",
  "#9ca3af",
  "#a16207",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#ef4444",
];

export const HIGHLIGHT_COLORS = [
  "transparent",
  "#374151",
  "#451a03",
  "#431407",
  "#422006",
  "#052e16",
  "#1e3a5f",
  "#3b0764",
  "#500724",
  "#450a0a",
];

export const RECENTLY_USED = ["#d4d4d4", "#1a1a1a", "#22c55e"];

export type OpenMenu = "none" | "improve" | "link" | "color" | "more" | "lang";
