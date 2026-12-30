export const TOAST_EVENT = "app:toast";

export type ToastTone = "success" | "info" | "error";

export interface ToastDetail {
  id: number;
  message: string;
  tone: ToastTone;
}

/** Fire a transient toast from anywhere in the client bundle. */
export function toast(message: string, tone: ToastTone = "success"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastDetail>(TOAST_EVENT, {
      detail: { id: Date.now() + Math.random(), message, tone },
    }),
  );
}
