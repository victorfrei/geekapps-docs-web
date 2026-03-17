"use client";

import type { Project } from "@/lib/mock-data";

const PREFIX = "geekapps:project:";

function key(orgId: string, projectId: string) {
  return `${PREFIX}${orgId}:${projectId}`;
}

export function saveProject(
  orgId: string,
  projectId: string,
  project: Project,
): void {
  try {
    localStorage.setItem(key(orgId, projectId), JSON.stringify(project));
  } catch {
    // localStorage unavailable (SSR, private mode, quota exceeded)
  }
}

export function loadProject(orgId: string, projectId: string): Project | null {
  try {
    const raw = localStorage.getItem(key(orgId, projectId));
    if (!raw) return null;
    return JSON.parse(raw) as Project;
  } catch {
    return null;
  }
}
