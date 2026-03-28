"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import type { EditorBlock } from "@/contexts/EditorManager";
import { publishDocument, updateDocumentConfig } from "@/lib/actions/documents";
import { savePageContent } from "@/lib/actions/pages";
import type {
  DocFooterConfig,
  DocNavPage,
  DocNavSection,
  DocPage,
  DocSiteConfig,
  LucideIconName,
} from "@/lib/doc-site-types";

// ── Pure helpers for recursive DocNavPage tree operations ─────────────────────

function updateNavPageRecursive(
  pages: DocNavPage[],
  pageId: string,
  data: Partial<Pick<DocNavPage, "title" | "slug" | "icon">>,
): DocNavPage[] {
  return pages.map((p) => {
    if (p.id === pageId) return { ...p, ...data };
    if (p.children?.length) {
      return {
        ...p,
        children: updateNavPageRecursive(p.children, pageId, data),
      };
    }
    return p;
  });
}

function addChildToNavPage(
  pages: DocNavPage[],
  parentId: string,
  child: DocNavPage,
): DocNavPage[] {
  return pages.map((p) => {
    if (p.id === parentId)
      return { ...p, children: [...(p.children ?? []), child] };
    if (p.children?.length) {
      return { ...p, children: addChildToNavPage(p.children, parentId, child) };
    }
    return p;
  });
}

function getAllDescendantIds(page: DocNavPage): string[] {
  if (!page.children?.length) return [];
  return page.children.flatMap((c) => [c.id, ...getAllDescendantIds(c)]);
}

function removeNavPageRecursive(
  pages: DocNavPage[],
  pageId: string,
): { pages: DocNavPage[]; removedIds: string[] } {
  const removedIds: string[] = [];
  const filtered: DocNavPage[] = [];
  for (const p of pages) {
    if (p.id === pageId) {
      removedIds.push(pageId, ...getAllDescendantIds(p));
    } else if (p.children?.length) {
      const result = removeNavPageRecursive(p.children, pageId);
      removedIds.push(...result.removedIds);
      filtered.push({ ...p, children: result.pages });
    } else {
      filtered.push(p);
    }
  }
  return { pages: filtered, removedIds };
}

function reorderChildPages(
  pages: DocNavPage[],
  parentId: string,
  orderedIds: string[],
): DocNavPage[] {
  return pages.map((p) => {
    if (p.id === parentId) {
      const childMap = Object.fromEntries(
        (p.children ?? []).map((c) => [c.id, c]),
      );
      return {
        ...p,
        children: orderedIds
          .map((id) => childMap[id])
          .filter(Boolean) as DocNavPage[],
      };
    }
    if (p.children?.length) {
      return {
        ...p,
        children: reorderChildPages(p.children, parentId, orderedIds),
      };
    }
    return p;
  });
}

// ── Types ──────────────────────────────────────────────────────────────────────

export type PublishState = "idle" | "publishing" | "published";

/** Initial data fed from Server Component via DB query. */
export interface DocSiteInitialData {
  config: DocSiteConfig;
  /** pageId → page DB id (needed to call savePageContent) */
  pageDbIds: Record<string, string>;
  lastPublishedAt: string | null;
}

interface DocSiteContextType {
  projectId: string;
  draft: DocSiteConfig;
  lastSaved: string | null;
  selectedPageId: string | null;
  isSaving: boolean;
  publishState: PublishState;

  selectPage: (pageId: string) => void;
  updateLogo: (src: string | null, text: string) => void;
  updateHeader: (header: DocSiteConfig["header"]) => void;
  addSection: () => void;
  removeSection: (sectionId: string) => void;
  updateSection: (
    sectionId: string,
    data: Partial<Pick<DocNavSection, "title" | "icon">>,
  ) => void;
  addPage: (sectionId: string) => void;
  removePage: (pageId: string) => void;
  updatePageMeta: (
    pageId: string,
    data: Partial<Pick<DocNavPage, "title" | "slug" | "icon">>,
  ) => void;
  reorderPages: (sectionId: string, orderedPageIds: string[]) => void;
  addSubPage: (parentPageId: string) => void;
  reorderSubPages: (parentPageId: string, orderedChildIds: string[]) => void;
  updatePageBlocks: (pageId: string, blocks: EditorBlock[]) => void;
  updateFooter: (footer: DocFooterConfig) => void;
  publish: () => Promise<void>;
}

const DocSiteContext = createContext<DocSiteContextType | null>(null);

export function DocSiteProvider({
  projectId,
  initialData,
  children,
}: {
  projectId: string;
  initialData: DocSiteInitialData;
  children: React.ReactNode;
}) {
  const [draft, setDraft] = useState<DocSiteConfig>(initialData.config);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(
    initialData.config.navbar[0]?.pages[0]?.id ?? null,
  );
  const [lastSaved, setLastSaved] = useState<string | null>(
    initialData.lastPublishedAt,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [publishState, setPublishState] = useState<PublishState>("idle");

  // pageId → DB page id mapping (for savePageContent calls)
  const pageDbIds = useRef<Record<string, string>>(initialData.pageDbIds);

  // Debounce refs per pageId
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Debounce ref for config (navbar/header/footer) saves
  const configSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ref to always have latest draft for the config save callback
  const draftRef = useRef<DocSiteConfig>(initialData.config);

  const mutateDraft = useCallback(
    (fn: (d: DocSiteConfig) => DocSiteConfig) => {
      setDraft((prev) => {
        const next = fn(prev);
        draftRef.current = next;
        return next;
      });
      // Debounce config save — 800ms after last mutation
      if (configSaveTimer.current) clearTimeout(configSaveTimer.current);
      configSaveTimer.current = setTimeout(async () => {
        setIsSaving(true);
        try {
          await updateDocumentConfig(projectId, draftRef.current);
          setLastSaved(new Date().toISOString());
        } finally {
          setIsSaving(false);
        }
      }, 800);
    },
    [projectId],
  );

  const selectPage = useCallback((id: string) => setSelectedPageId(id), []);

  const updateLogo = useCallback(
    (src: string | null, text: string) => {
      mutateDraft((d) => ({ ...d, logoSrc: src, logoText: text }));
    },
    [mutateDraft],
  );

  const updateHeader = useCallback(
    (header: DocSiteConfig["header"]) => {
      mutateDraft((d) => ({ ...d, header }));
    },
    [mutateDraft],
  );

  const addSection = useCallback(() => {
    const id = crypto.randomUUID();
    mutateDraft((d) => ({
      ...d,
      navbar: [
        ...d.navbar,
        {
          id,
          title: "Nova seção",
          icon: "Folder" as LucideIconName,
          pages: [],
        },
      ],
    }));
  }, [mutateDraft]);

  const removeSection = useCallback(
    (sectionId: string) => {
      mutateDraft((d) => {
        const sec = d.navbar.find((s) => s.id === sectionId);
        const ids = new Set(
          sec?.pages.flatMap((p) => [p.id, ...getAllDescendantIds(p)]) ?? [],
        );
        const pages = { ...d.pages };
        for (const id of ids) delete pages[id];
        return {
          ...d,
          navbar: d.navbar.filter((s) => s.id !== sectionId),
          pages,
        };
      });
    },
    [mutateDraft],
  );

  const updateSection = useCallback(
    (id: string, data: Partial<Pick<DocNavSection, "title" | "icon">>) => {
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) => (s.id === id ? { ...s, ...data } : s)),
      }));
    },
    [mutateDraft],
  );

  const addPage = useCallback(
    (sectionId: string) => {
      const pageId = crypto.randomUUID();
      const slug = `pagina-${pageId.slice(0, 6)}`;
      const navPage: DocNavPage = { id: pageId, slug, title: "Nova página" };
      const docPage: DocPage = {
        id: pageId,
        slug,
        title: "Nova página",
        blocks: [
          {
            id: crypto.randomUUID(),
            type: "p" as const,
            content: [{ text: "" }],
          },
        ],
      };
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) =>
          s.id === sectionId ? { ...s, pages: [...s.pages, navPage] } : s,
        ),
        pages: { ...d.pages, [pageId]: docPage },
      }));
      setSelectedPageId(pageId);
    },
    [mutateDraft],
  );

  const removePage = useCallback(
    (pageId: string) => {
      mutateDraft((d) => {
        let removedIds: string[] = [];
        const newNavbar = d.navbar.map((s) => {
          const result = removeNavPageRecursive(s.pages, pageId);
          removedIds = [...removedIds, ...result.removedIds];
          return { ...s, pages: result.pages };
        });
        const pages = { ...d.pages };
        for (const id of removedIds) delete pages[id];
        return { ...d, navbar: newNavbar, pages };
      });
      setSelectedPageId((prev) => (prev === pageId ? null : prev));
    },
    [mutateDraft],
  );

  const updatePageMeta = useCallback(
    (
      pageId: string,
      data: Partial<Pick<DocNavPage, "title" | "slug" | "icon">>,
    ) => {
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) => ({
          ...s,
          pages: updateNavPageRecursive(s.pages, pageId, data),
        })),
        pages: {
          ...d.pages,
          [pageId]: d.pages[pageId]
            ? { ...d.pages[pageId], ...data }
            : d.pages[pageId],
        },
      }));
    },
    [mutateDraft],
  );

  const reorderPages = useCallback(
    (sectionId: string, orderedPageIds: string[]) => {
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) => {
          if (s.id !== sectionId) return s;
          const pageMap = Object.fromEntries(s.pages.map((p) => [p.id, p]));
          return {
            ...s,
            pages: orderedPageIds
              .map((id) => pageMap[id])
              .filter(Boolean) as DocNavPage[],
          };
        }),
      }));
    },
    [mutateDraft],
  );

  const addSubPage = useCallback(
    (parentPageId: string) => {
      const childId = crypto.randomUUID();
      const slug = `sub-${childId.slice(0, 6)}`;
      const navPage: DocNavPage = {
        id: childId,
        slug,
        title: "Nova sub-página",
      };
      const docPage: DocPage = {
        id: childId,
        slug,
        title: "Nova sub-página",
        blocks: [
          {
            id: crypto.randomUUID(),
            type: "p" as const,
            content: [{ text: "" }],
          },
        ],
      };
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) => ({
          ...s,
          pages: addChildToNavPage(s.pages, parentPageId, navPage),
        })),
        pages: { ...d.pages, [childId]: docPage },
      }));
      setSelectedPageId(childId);
    },
    [mutateDraft],
  );

  const reorderSubPages = useCallback(
    (parentPageId: string, orderedChildIds: string[]) => {
      mutateDraft((d) => ({
        ...d,
        navbar: d.navbar.map((s) => ({
          ...s,
          pages: reorderChildPages(s.pages, parentPageId, orderedChildIds),
        })),
      }));
    },
    [mutateDraft],
  );

  const updatePageBlocks = useCallback(
    (pageId: string, blocks: EditorBlock[]) => {
      // Update local state immediately for fluid UX
      setDraft((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [pageId]: prev.pages[pageId]
            ? { ...prev.pages[pageId], blocks }
            : prev.pages[pageId],
        },
      }));

      // Debounce DB save — 800ms after last keystroke
      if (saveTimers.current[pageId]) clearTimeout(saveTimers.current[pageId]);
      saveTimers.current[pageId] = setTimeout(async () => {
        const dbId = pageDbIds.current[pageId];
        if (!dbId) return;
        setIsSaving(true);
        try {
          const result = await savePageContent(dbId, blocks);
          setLastSaved(result.savedAt);
        } finally {
          setIsSaving(false);
        }
      }, 800);
    },
    [],
  );

  const updateFooter = useCallback(
    (footer: DocFooterConfig) => {
      mutateDraft((d) => ({ ...d, footer }));
    },
    [mutateDraft],
  );

  const publish = useCallback(async () => {
    setPublishState("publishing");
    // Cancel any pending config debounce — we'll save immediately
    if (configSaveTimer.current) {
      clearTimeout(configSaveTimer.current);
      configSaveTimer.current = null;
    }
    try {
      // Save config first, then publish pages
      await updateDocumentConfig(projectId, draftRef.current);
      await publishDocument(projectId);
      setLastSaved(new Date().toISOString());
      setPublishState("published");
      setTimeout(() => setPublishState("idle"), 3000);
    } catch {
      setPublishState("idle");
    }
  }, [projectId]);

  return (
    <DocSiteContext.Provider
      value={{
        projectId,
        draft,
        lastSaved,
        selectedPageId,
        isSaving,
        publishState,
        selectPage,
        updateLogo,
        updateHeader,
        addSection,
        removeSection,
        updateSection,
        addPage,
        removePage,
        updatePageMeta,
        reorderPages,
        addSubPage,
        reorderSubPages,
        updatePageBlocks,
        updateFooter,
        publish,
      }}
    >
      {children}
    </DocSiteContext.Provider>
  );
}

export function useDocSite() {
  const ctx = useContext(DocSiteContext);
  if (!ctx) throw new Error("useDocSite must be inside DocSiteProvider");
  return ctx;
}
