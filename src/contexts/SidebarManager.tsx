"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const KEY_EXPANDED = "sidebar-expanded";
const KEY_ORG = "sidebar-org";

type SidebarContextType = {
  expanded: boolean;
  setExpanded: (v: boolean | ((prev: boolean) => boolean)) => void;
  selectedOrgId: string | null;
  setSelectedOrgId: (orgId: string | null) => void;
};

const SidebarContext = createContext<SidebarContextType | null>(null);

export function SidebarManagerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [expanded, setExpandedState] = useState(true);
  const [selectedOrgId, setSelectedOrgIdState] = useState<string | null>(null);

  useEffect(() => {
    const savedExpanded = localStorage.getItem(KEY_EXPANDED);
    if (savedExpanded !== null) setExpandedState(savedExpanded === "true");

    const savedOrg = localStorage.getItem(KEY_ORG);
    if (savedOrg) setSelectedOrgIdState(savedOrg);
  }, []);

  const setExpanded = useCallback(
    (v: boolean | ((prev: boolean) => boolean)) => {
      setExpandedState((prev) => {
        const next = typeof v === "function" ? v(prev) : v;
        localStorage.setItem(KEY_EXPANDED, String(next));
        return next;
      });
    },
    [],
  );

  const setSelectedOrgId = useCallback((orgId: string | null) => {
    setSelectedOrgIdState(orgId);
    if (orgId) localStorage.setItem(KEY_ORG, orgId);
    else localStorage.removeItem(KEY_ORG);
  }, []);

  return (
    <SidebarContext.Provider
      value={{ expanded, setExpanded, selectedOrgId, setSelectedOrgId }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx)
    throw new Error("useSidebar must be used inside SidebarManagerProvider");
  return ctx;
}
