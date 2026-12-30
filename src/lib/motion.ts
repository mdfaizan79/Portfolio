/** Shared motion tokens (mirrors the CSS custom properties in globals.css). */
export const EASE_SIGNAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_SIGNAL_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

export const DURATION = {
  feedback: 0.15,
  hover: 0.25,
  layout: 0.45,
} as const;

export const MQ = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(pointer: fine)",
} as const;
