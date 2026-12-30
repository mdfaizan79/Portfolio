"use client";

import { signalBezier } from "./easing";

interface LenisLike {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: {
      offset?: number;
      duration?: number;
      easing?: (t: number) => number;
      force?: boolean;
      lock?: boolean;
    },
  ) => void;
}

declare global {
  interface Window {
    __lenis?: LenisLike | null;
  }
}

export const HEADER_OFFSET = 84;

/** Smoothly scrolls to a section on the current page (Lenis-aware). */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id.replace(/^#/, ""));
  if (!target) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = window.__lenis;

  if (lenis && !reduce) {
    lenis.scrollTo(target, {
      offset: -HEADER_OFFSET,
      duration: 1.05,
      easing: signalBezier,
      force: true,
    });
  } else {
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, "", `#${id}`);
  }
}

export function scrollToTop(): void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = window.__lenis;
  if (lenis && !reduce) {
    lenis.scrollTo(0, { duration: 1.05, easing: signalBezier, force: true });
  } else {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}
