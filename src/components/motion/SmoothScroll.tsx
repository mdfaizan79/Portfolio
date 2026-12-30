"use client";

import { useEffect } from "react";

/**
 * Lenis smooth scrolling for desktop fine-pointer devices only. Disabled for
 * touch input and reduced-motion users. Pauses while overlays are open and
 * stays in sync with GSAP ScrollTrigger through the shared ticker.
 */
export function SmoothScroll() {
  useEffect(() => {
    let disposed = false;
    let lenis: import("lenis").default | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    let gsapInstance: typeof import("gsap").gsap | null = null;
    let removeOverlayListener: (() => void) | null = null;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");

    function destroy() {
      removeOverlayListener?.();
      removeOverlayListener = null;
      if (tickerFn && gsapInstance) {
        gsapInstance.ticker.remove(tickerFn);
      }
      tickerFn = null;
      gsapInstance = null;
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      window.__lenis = null;
    }

    async function init() {
      if (disposed || lenis || reduceQuery.matches || !fineQuery.matches) return;

      const [{ default: Lenis }, { loadGsap }] = await Promise.all([
        import("lenis"),
        import("@/lib/gsap"),
      ]);
      if (disposed || lenis || reduceQuery.matches || !fineQuery.matches) return;

      const { gsap, ScrollTrigger } = await loadGsap();
      if (disposed) return;

      const instance = new Lenis({
        autoRaf: false,
        lerp: 0.1,
        wheelMultiplier: 0.95,
        smoothWheel: true,
        syncTouch: false,
      });

      lenis = instance;
      gsapInstance = gsap;
      window.__lenis = instance;

      instance.on("scroll", ScrollTrigger.update);

      const tick = (time: number) => {
        instance.raf(time * 1000);
      };
      tickerFn = tick;
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const onOverlay = (event: Event) => {
        const open = Boolean(
          (event as CustomEvent<{ open?: boolean }>).detail?.open,
        );
        if (open) instance.stop();
        else instance.start();
      };
      window.addEventListener("app:overlay", onOverlay);
      removeOverlayListener = () =>
        window.removeEventListener("app:overlay", onOverlay);

      ScrollTrigger.refresh();
    }

    void init();

    const onPreferenceChange = () => {
      if (reduceQuery.matches || !fineQuery.matches) destroy();
      else void init();
    };
    reduceQuery.addEventListener("change", onPreferenceChange);
    fineQuery.addEventListener("change", onPreferenceChange);

    return () => {
      disposed = true;
      reduceQuery.removeEventListener("change", onPreferenceChange);
      fineQuery.removeEventListener("change", onPreferenceChange);
      destroy();
    };
  }, []);

  return null;
}
