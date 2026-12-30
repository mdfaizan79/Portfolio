/**
 * Lazily loads GSAP core + ScrollTrigger + CustomEase and registers the single
 * shared easing curve used across the site: cubic-bezier(0.22, 1, 0.36, 1).
 * Intended to be called only inside client-side effects.
 */
export const SIGNAL_EASE_ID = "mdf-signal";

let cached: {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").default;
  CustomEase: typeof import("gsap/CustomEase").default;
  ease: (value: number) => number;
} | null = null;

export async function loadGsap() {
  if (cached) return cached;

  const [gsapModule, easeModule, stModule] = await Promise.all([
    import("gsap"),
    import("gsap/CustomEase"),
    import("gsap/ScrollTrigger"),
  ]);

  const gsap = gsapModule.gsap;
  const CustomEase = easeModule.default;
  const ScrollTrigger = stModule.default;

  gsap.registerPlugin(CustomEase, ScrollTrigger);
  const ease = CustomEase.create(SIGNAL_EASE_ID, "0.22,1,0.36,1") as (
    value: number,
  ) => number;

  cached = { gsap, ScrollTrigger, CustomEase, ease };
  return cached;
}

export function prefersReducedMotionNow(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
