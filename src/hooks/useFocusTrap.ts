"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute("inert") &&
      element.getAttribute("aria-hidden") !== "true" &&
      (element.offsetWidth > 0 || element.offsetHeight > 0) &&
      getComputedStyle(element).visibility !== "hidden",
  );
}

interface FocusTrapOptions {
  onEscape?: () => void;
  /** Optional initial focus target; defaults to `[data-autofocus]` or the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Traps Tab/Shift+Tab focus inside `containerRef` while `active`, calls
 * `onEscape` for the Escape key, moves focus inside on open, and restores focus
 * to the previously focused element on close.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  options: FocusTrapOptions = {},
): void {
  const onEscapeRef = useRef(options.onEscape);
  const initialFocusRef = useRef(options.initialFocusRef);

  useEffect(() => {
    onEscapeRef.current = options.onEscape;
    initialFocusRef.current = options.initialFocusRef;
  }, [options.onEscape, options.initialFocusRef]);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      const root = containerRef.current;
      if (!root) return;
      const explicit = initialFocusRef.current?.current;
      const preferred = root.querySelector<HTMLElement>("[data-autofocus]");
      const first = getFocusable(root)[0];
      const target = explicit ?? preferred ?? first ?? root;
      target.focus({ preventScroll: true });
    }, 30);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onEscapeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;

      const root = containerRef.current;
      if (!root) return;
      const focusable = getFocusable(root);
      if (focusable.length === 0) {
        event.preventDefault();
        root.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (
          activeElement === first ||
          activeElement === root ||
          !root.contains(activeElement)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeElement === last || !root.contains(activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef]);
}
