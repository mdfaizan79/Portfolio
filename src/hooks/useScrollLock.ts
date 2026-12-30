"use client";

import { useEffect } from "react";

/**
 * Locks page scrolling while an overlay (menu, palette, chat, lightbox) is
 * open and tells Lenis to pause. Restores the previous state on close.
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("app:overlay", { detail: { open: true } }));

    return () => {
      root.style.overflow = previousOverflow;
      window.dispatchEvent(
        new CustomEvent("app:overlay", { detail: { open: false } }),
      );
    };
  }, [active]);
}
