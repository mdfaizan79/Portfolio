"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which section currently crosses the middle band of the viewport.
 * Returns null while above the first section (hero) or when disabled.
 */
export function useActiveSection(ids: string[], enabled: boolean): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);
  const idsKey = ids.join("|");

  useEffect(() => {
    if (!enabled) {
      setActiveId(null);
      return;
    }

    const sections = idsKey
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        const ordered = idsKey.split("|").filter((id) => visible.has(id));
        setActiveId(ordered[0] ?? null);
      },
      {
        rootMargin: "-42% 0px -52% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [enabled, idsKey]);

  return activeId;
}
