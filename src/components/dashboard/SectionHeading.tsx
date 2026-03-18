/**
 * SectionHeading — clickable section title with trailing chevron.
 *
 * Design pattern:
 *  - text-sm font-semibold
 *  - Light: text-gray-900 · hover: text-gray-600
 *  - Dark:  text-white    · hover: text-white/70
 *  - ChevronRightIcon size-4, same color as text
 */

import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

interface SectionHeadingProps {
  label: string;
  href?: string;
}

export function SectionHeading({ label, href = "#" }: SectionHeadingProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-0.5 text-sm font-semibold text-gray-900 transition-colors hover:text-gray-600 dark:text-white dark:hover:text-white/70"
    >
      {label}
      <ChevronRightIcon className="size-4" />
    </Link>
  );
}
