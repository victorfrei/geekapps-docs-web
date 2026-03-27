"use client";

import { useEffect, useRef } from "react";
import { useEditor } from "@/contexts/EditorManager";
import { useDocSite } from "@/contexts/DocSiteContext";

/**
 * Mounts inside <EditorManagerProvider> and syncs its blocks back to
 * DocSiteContext whenever the user edits content.
 * Skips the very first render so it doesn't overwrite the blocks we just loaded.
 */
export function DocEditorSync({ pageId }: { pageId: string }) {
  const { blocks } = useEditor();
  const { updatePageBlocks } = useDocSite();
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    updatePageBlocks(pageId, blocks);
  }, [blocks, pageId, updatePageBlocks]);

  return null;
}
