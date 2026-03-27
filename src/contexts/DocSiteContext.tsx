"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { EditorBlock } from "@/contexts/EditorManager";
import { loadDocSiteState, saveDocSiteState } from "@/lib/doc-site-storage";
import type {
  DocFooterConfig,
  DocNavPage,
  DocNavSection,
  DocPage,
  DocSiteConfig,
  DocSiteState,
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
      return { ...p, children: updateNavPageRecursive(p.children, pageId, data) };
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
    if (p.id === parentId) return { ...p, children: [...(p.children ?? []), child] };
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
      const childMap = Object.fromEntries((p.children ?? []).map((c) => [c.id, c]));
      return {
        ...p,
        children: orderedIds.map((id) => childMap[id]).filter(Boolean) as DocNavPage[],
      };
    }
    if (p.children?.length) {
      return { ...p, children: reorderChildPages(p.children, parentId, orderedIds) };
    }
    return p;
  });
}

// ── Context type ──────────────────────────────────────────────────────────────

interface DocSiteContextType {
  projectId: string;
  draft: DocSiteConfig;
  published: DocSiteConfig | null;
  lastSaved: string | null;
  selectedPageId: string | null;
  isDirty: boolean;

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
  publish: () => void;
}

const DocSiteContext = createContext<DocSiteContextType | null>(null);

export function DocSiteProvider({
  projectId,
  children,
}: {
  projectId: string;
  children: React.ReactNode;
}) {
  // Defer localStorage load to after mount to avoid SSR/client hydration mismatch.
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<DocSiteState>({
    draft: {
      logoSrc: null,
      logoText: "",
      baseSlug: "docs",
      header: { tabs: [], actionButtons: [] },
      navbar: [],
      pages: {},
      footer: {
        logoText: "",
        columns: [],
        socials: [],
        legalLinks: [],
        copyright: "",
      },
    },
    published: null,
    lastSaved: null,
  });
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const s = loadDocSiteState(projectId);
    setState(s);
    setSelectedPageId(s.draft.navbar[0]?.pages[0]?.id ?? null);
    setMounted(true);
  }, [projectId]);

  // Auto-save draft with 800ms debounce
  useEffect(() => {
    if (!isDirty) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const withTs: DocSiteState = {
        ...state,
        lastSaved: new Date().toISOString(),
      };
      saveDocSiteState(projectId, withTs);
      setState(withTs);
      setIsDirty(false);
    }, 800);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state, isDirty, projectId]);

  const mutateDraft = useCallback(
    (fn: (d: DocSiteConfig) => DocSiteConfig) => {
      setState((prev) => ({ ...prev, draft: fn(prev.draft) }));
      setIsDirty(true);
    },
    [],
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
        { id, title: "Nova seção", icon: "Folder" as LucideIconName, pages: [] },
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
            pages: orderedPageIds.map((id) => pageMap[id]).filter(Boolean) as DocNavPage[],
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
      const navPage: DocNavPage = { id: childId, slug, title: "Nova sub-página" };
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

  // updatePageBlocks uses setState directly to avoid triggering the mutateDraft
  // debounce on every keystroke — blocks auto-save via the same debounce path.
  const updatePageBlocks = useCallback(
    (pageId: string, blocks: EditorBlock[]) => {
      setState((prev) => ({
        ...prev,
        draft: {
          ...prev.draft,
          pages: {
            ...prev.draft.pages,
            [pageId]: prev.draft.pages[pageId]
              ? { ...prev.draft.pages[pageId], blocks }
              : prev.draft.pages[pageId],
          },
        },
      }));
      setIsDirty(true);
    },
    [],
  );

  const updateFooter = useCallback(
    (footer: DocFooterConfig) => {
      mutateDraft((d) => ({ ...d, footer }));
    },
    [mutateDraft],
  );

  const publish = useCallback(() => {
    const now = new Date().toISOString();
    setState((prev) => {
      const next: DocSiteState = {
        ...prev,
        published: prev.draft,
        lastSaved: now,
      };
      saveDocSiteState(projectId, next);
      return next;
    });
    setIsDirty(false);
  }, [projectId]);

  return (
    <DocSiteContext.Provider
      value={{
        projectId,
        draft: state.draft,
        published: state.published,
        lastSaved: state.lastSaved,
        selectedPageId,
        isDirty,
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
      {mounted ? children : null}
    </DocSiteContext.Provider>
  );
}

export function useDocSite() {
  const ctx = useContext(DocSiteContext);
  if (!ctx) throw new Error("useDocSite must be inside DocSiteProvider");
  return ctx;
}
