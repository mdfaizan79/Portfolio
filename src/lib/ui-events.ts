export const OPEN_PALETTE_EVENT = "app:open-palette";
export const OPEN_CHAT_EVENT = "app:open-chat";

/** Decoupled triggers so header/footer/palette can open shared overlays. */
export function openPalette(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT));
}

export function openChat(prompt?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<string | undefined>(OPEN_CHAT_EVENT, { detail: prompt }),
  );
}
