/**
 * Returns "_blank" for external/absolute URLs, `undefined` for anchor-only
 * links (`href="#"`). Use alongside `rel="noopener noreferrer"` whenever the
 * return value is "_blank".
 */
export function linkTarget(href?: string): "_blank" | undefined {
  return href && href !== "#" ? "_blank" : undefined;
}
