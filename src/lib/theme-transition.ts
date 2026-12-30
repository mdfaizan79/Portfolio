"use client";

import { flushSync } from "react-dom";
import { applyTheme, getCurrentTheme, isTheme, THEME_EVENT, THEME_STORAGE_KEY, type Theme } from "./theme";

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
  updateCallbackDone: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

type PseudoKeyframeOptions = KeyframeAnimationOptions & {
  pseudoElement?: string;
};

/**
 * Commits a theme change. When the browser supports View Transitions and the
 * visitor has not asked for reduced motion, the new theme is revealed with a
 * circular clip-path expanding from the toggle origin. Otherwise the theme
 * switches instantly.
 */
export function setThemeWithTransition(
  next: Theme,
  origin?: { x: number; y: number },
): void {
  const commit = () => {
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode / blocked cookies) — ignore.
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: next } }));
  };

  const doc = document as DocumentWithViewTransition;
  const shouldReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof doc.startViewTransition !== "function" || shouldReduce) {
    commit();
    return;
  }

  const x = origin?.x ?? window.innerWidth - 48;
  const y = origin?.y ?? 36;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(commit);
    });

    void transition.ready
      .then(() => {
        const options: PseudoKeyframeOptions = {
          duration: 520,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        };
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          options,
        );
      })
      .catch(() => {
        // Transition was skipped — the theme has already been committed.
      });

    void transition.finished.catch(() => {
      // Ignore aborted transitions.
    });
  } catch {
    commit();
  }
}

export function toggleTheme(origin?: { x: number; y: number }): void {
  const next: Theme = getCurrentTheme() === "dark" ? "light" : "dark";
  setThemeWithTransition(next, origin);
}

export function setTheme(name: string, origin?: { x: number; y: number }): void {
  if (!isTheme(name)) return;
  setThemeWithTransition(name, origin);
}
