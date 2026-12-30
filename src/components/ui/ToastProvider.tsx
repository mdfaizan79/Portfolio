"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { EASE_SIGNAL } from "@/lib/motion";
import { TOAST_EVENT, type ToastDetail } from "@/lib/toast";

const MAX_TOASTS = 3;
const AUTO_DISMISS_MS = 3200;

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastDetail[]>([]);
  const timers = useRef(new Map<number, number>());
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timersMap = timers.current;

    function dismiss(id: number) {
      setToasts((current) => current.filter((item) => item.id !== id));
      const timer = timersMap.get(id);
      if (timer) {
        window.clearTimeout(timer);
        timersMap.delete(id);
      }
    }

    function handle(event: Event) {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail?.message) return;
      setToasts((current) => [...current, detail].slice(-MAX_TOASTS));
      const timer = window.setTimeout(() => dismiss(detail.id), AUTO_DISMISS_MS);
      timersMap.set(detail.id, timer);
    }

    window.addEventListener(TOAST_EVENT, handle);
    return () => {
      window.removeEventListener(TOAST_EVENT, handle);
      timersMap.forEach((timer) => window.clearTimeout(timer));
      timersMap.clear();
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[140] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const Icon =
            item.tone === "error"
              ? AlertCircle
              : item.tone === "info"
                ? Info
                : CheckCircle2;
          return (
            <motion.div
              key={item.id}
              role="status"
              initial={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0.01 : 0.25, ease: EASE_SIGNAL }}
              className="pointer-events-auto flex max-w-[min(92vw,26rem)] items-center gap-2.5 rounded-button border border-border bg-surface px-4 py-2.5 text-sm font-medium text-fg shadow-[var(--shadow-panel)]"
            >
              <Icon
                aria-hidden="true"
                className={
                  item.tone === "error"
                    ? "h-4 w-4 text-[var(--danger)]"
                    : item.tone === "info"
                      ? "h-4 w-4 text-[var(--cyan)]"
                      : "h-4 w-4 text-[var(--success)]"
                }
              />
              <span>{item.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
