import { createDefaultDocConfig } from "./doc-site-defaults";
import type { DocSiteState } from "./doc-site-types";

const KEY_PREFIX = "geekapps-doc-site-v1-";

export function getStorageKey(projectId: string) {
  return `${KEY_PREFIX}${projectId}`;
}

function normalize(state: DocSiteState): DocSiteState {
  // Migrate from old loginButtonLabel/ctaButtonLabel schema to actionButtons
  const h = state.draft.header as Record<string, unknown>;
  if (!h.actionButtons) {
    h.actionButtons = [];
  }
  if (state.published) {
    const ph = state.published.header as Record<string, unknown>;
    if (!ph.actionButtons) ph.actionButtons = [];
  }
  return state;
}

export function loadDocSiteState(projectId: string): DocSiteState {
  if (typeof window === "undefined") {
    return { draft: createDefaultDocConfig(), published: null, lastSaved: null };
  }
  try {
    const raw = localStorage.getItem(getStorageKey(projectId));
    if (raw) {
      return normalize(JSON.parse(raw) as DocSiteState);
    }
  } catch {
    // ignore parse errors — fall through to default
  }
  return { draft: createDefaultDocConfig(), published: null, lastSaved: null };
}

export function saveDocSiteState(projectId: string, state: DocSiteState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getStorageKey(projectId), JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
