"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageOff,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import type { GalleryItem } from "@/content/schemas";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useScrollLock } from "@/hooks/useScrollLock";
import { EASE_SIGNAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface GalleryLightboxProps {
  items: GalleryItem[];
  projectName: string;
  projectKicker: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

/**
 * Case-study gallery with an accessible zoom lightbox. Both the tiles and the
 * lightbox handle pending screenshots honestly by showing a labelled
 * illustrative placeholder instead of a fake image.
 */
export function GalleryLightbox({
  items,
  projectName,
  projectKicker,
}: GalleryLightboxProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const isOpen = openIndex !== null;
  const item = openIndex !== null ? items[openIndex] : undefined;
  const count = items.length;

  useScrollLock(isOpen);
  const close = useCallback(() => setOpenIndex(null), []);
  useFocusTrap(panelRef, isOpen, {
    onEscape: close,
    initialFocusRef: closeRef,
  });

  const openAt = useCallback((index: number) => {
    setZoom(1);
    setOpenIndex(index);
  }, []);

  const goTo = useCallback(
    (direction: 1 | -1) => {
      setZoom(1);
      setOpenIndex((current) => {
        if (current === null || count === 0) return current;
        return (current + direction + count) % count;
      });
    },
    [count],
  );

  const zoomIn = useCallback(
    () => setZoom((current) => Math.min(MAX_ZOOM, Number((current + ZOOM_STEP).toFixed(2)))),
    [],
  );
  const zoomOut = useCallback(
    () => setZoom((current) => Math.max(MIN_ZOOM, Number((current - ZOOM_STEP).toFixed(2)))),
    [],
  );

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(-1);
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomIn();
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomOut();
      } else if (event.key === "0") {
        event.preventDefault();
        setZoom(1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, isOpen, zoomIn, zoomOut]);

  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((entry, index) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => openAt(index)}
              className="group block w-full rounded-[14px] text-left"
            >
              <span className="sr-only">
                Open image {index + 1} of {count}: {entry.caption}
                {entry.src ? "" : " — screenshot pending, illustrative placeholder"}
              </span>
              <div
                aria-hidden="true"
                className="poster relative aspect-[4/3] w-full overflow-hidden rounded-[14px] border border-border/80 transition-[border-color,box-shadow] duration-250 ease-signal group-hover:border-amber/60 group-hover:shadow-[0_18px_48px_-28px_var(--amber)]"
              >
                {entry.src ? (
                  <img
                    src={entry.src}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-450 ease-signal group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-4 text-center">
                    <ImageOff aria-hidden="true" className="h-6 w-6 text-muted" />
                    <span className="font-display text-[15px] font-medium text-fg">
                      {projectName}
                    </span>
                    <span className="rounded-[4px] border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber">
                      Screenshot pending
                    </span>
                  </span>
                )}
                <span className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-border/70 bg-bg/65 text-fg backdrop-blur-sm transition-colors duration-150 group-hover:border-amber/60 group-hover:text-amber">
                  <Expand aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <span className="pointer-events-none absolute left-3 top-3 rounded-[4px] border border-border/70 bg-bg/60 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
                  {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="mt-2 flex items-start justify-between gap-2 px-1"
              >
                <span className="text-[13px] leading-snug text-muted transition-colors duration-150 group-hover:text-fg">
                  {entry.caption}
                </span>
                {entry.src ? null : (
                  <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                    Placeholder
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {isOpen && item ? (
          <motion.div
            key="gallery-lightbox"
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.2, ease: EASE_SIGNAL }}
          >
            <motion.div
              aria-hidden="true"
              onClick={close}
              className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-md"
            />

            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${projectName} gallery image viewer`}
              tabIndex={-1}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: reduceMotion ? 0.01 : 0.25, ease: EASE_SIGNAL }}
              className="panel relative z-10 flex h-[min(92dvh,860px)] w-full max-w-5xl flex-col overflow-hidden outline-none"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-cyan">
                    {projectKicker} · {projectName}
                  </p>
                  <p
                    id="lightbox-caption"
                    className="mt-0.5 truncate font-display text-[15px] font-medium tracking-tight text-fg"
                  >
                    {item.caption}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="hidden rounded-[4px] border border-border/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:inline">
                    {String((openIndex ?? 0) + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                  </span>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={close}
                    aria-label="Close image viewer"
                    className="icon-btn border border-border/70 bg-bg/40"
                  >
                    <X aria-hidden="true" className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden bg-bg">
                {item.src ? (
                  <img
                    key={item.id}
                    src={item.src}
                    alt={item.alt}
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none object-contain p-2 transition-transform duration-200 ease-signal sm:p-4"
                    style={{ transform: `scale(${zoom})` }}
                  />
                ) : (
                  <div
                    className="poster absolute inset-0 flex items-center justify-center overflow-hidden"
                    style={{ transform: `scale(${zoom})`, transition: "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  >
                    <div className="relative z-10 mx-4 flex max-w-md flex-col items-center gap-3 rounded-[16px] border border-dashed border-control/70 bg-bg/55 px-6 py-8 text-center backdrop-blur-sm">
                      <ImageOff aria-hidden="true" className="h-8 w-8 text-amber" />
                      <p className="font-display text-xl font-semibold tracking-tight text-fg">
                        Screenshot pending
                      </p>
                      <p className="text-sm leading-relaxed text-muted">
                        {item.alt}
                      </p>
                      <span className="rounded-[4px] border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber">
                        Illustrative placeholder · not a real screenshot
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-surface px-3 py-2.5 sm:px-5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goTo(-1)}
                    disabled={count < 2}
                    aria-label="Previous image"
                    className="icon-btn border border-border/70 bg-bg/40 disabled:opacity-40"
                  >
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    disabled={count < 2}
                    aria-label="Next image"
                    className="icon-btn border border-border/70 bg-bg/40 disabled:opacity-40"
                  >
                    <ChevronRight aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <span className="ml-1 hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted md:inline-flex">
                    <kbd className="kbd">←</kbd>
                    <kbd className="kbd">→</kbd>
                    navigate
                  </span>
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label="Zoom controls">
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    className="icon-btn border border-border/70 bg-bg/40 disabled:opacity-40"
                  >
                    <Minus aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-12 text-center font-mono text-[11px] tabular text-fg"
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Zoom in"
                    className="icon-btn border border-border/70 bg-bg/40 disabled:opacity-40"
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    disabled={zoom === 1}
                    aria-label="Reset zoom"
                    className={cn(
                      "icon-btn border border-border/70 bg-bg/40 disabled:opacity-40",
                    )}
                  >
                    <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
