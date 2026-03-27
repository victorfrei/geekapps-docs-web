import type { ActionButtonColor } from "@/lib/doc-site-types";

export const PRESET_COLORS: {
  name: string;
  value: ActionButtonColor;
  cls: string;
}[] = [
  { name: "Esmeralda", value: "emerald", cls: "bg-emerald-500" },
  { name: "Azul", value: "blue", cls: "bg-blue-500" },
  { name: "Violeta", value: "violet", cls: "bg-violet-500" },
  { name: "Rosa", value: "rose", cls: "bg-rose-500" },
  { name: "Âmbar", value: "amber", cls: "bg-amber-500" },
  { name: "Branco", value: "white", cls: "bg-white border border-gray-300" },
];

export function colorClass(color?: ActionButtonColor): string {
  switch (color) {
    case "emerald":
      return "bg-emerald-600 hover:bg-emerald-500 text-white";
    case "blue":
      return "bg-blue-600 hover:bg-blue-500 text-white";
    case "violet":
      return "bg-violet-600 hover:bg-violet-500 text-white";
    case "rose":
      return "bg-rose-600 hover:bg-rose-500 text-white";
    case "amber":
      return "bg-amber-500 hover:bg-amber-400 text-white";
    case "white":
      return "bg-white hover:bg-gray-100 text-gray-900";
    default:
      return "border border-gray-300 dark:border-white/15 text-gray-700 dark:text-white/70 hover:border-gray-400 dark:hover:border-white/25 hover:bg-gray-50 dark:hover:bg-white/5";
  }
}
