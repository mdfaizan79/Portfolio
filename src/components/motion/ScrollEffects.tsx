"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface Cleanup {
  revert: () => void;
}

/**
 * Global GSAP ScrollTrigger effects:
 *  - top scroll-progress line scrubbed to page scroll
 *  - one-time line draws for every SVG path marked `data-draw` (inside an
 *    optional `data-draw-scope` element)
 * Re-arms on route changes so case-study schematics draw too.
 */
export function ScrollEffects() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let ctx: Cleanup | null = null;

    void (async () => {
      const { loadGsap } = await import("@/lib/gsap");
      const { gsap, ScrollTrigger, ease } = await loadGsap();
      if (disposed) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      ctx = gsap.context(() => {
        const bar = barRef.current;
        if (bar && !reduce) {
          gsap.set(bar, { scaleX: 0 });
          gsap.to(bar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "max",
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          });
        }

        const paths = gsap.utils.toArray<SVGGeometryElement>("[data-draw]");
        for (const path of paths) {
          if (typeof path.getTotalLength !== "function") continue;
          const length = path.getTotalLength();
          if (!length) continue;

          if (reduce) {
            gsap.set(path, {
              strokeDasharray: length,
              strokeDashoffset: 0,
              opacity: 1,
            });
            continue;
          }

          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
            opacity: 1,
          });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.5,
            ease,
            scrollTrigger: {
              trigger: path.closest("[data-draw-scope]") ?? path,
              start: "top 82%",
              once: true,
            },
          });
        }
      });

      ScrollTrigger.refresh();
    })();

    return () => {
      disposed = true;
      ctx?.revert();
    };
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}
