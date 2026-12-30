import type { Metadata } from "next";
import { Home, RadioTower } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Signal lost — page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative z-10 flex flex-1 items-center pb-20 pt-32 lg:pt-36"
    >
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="eyebrow">404 · Signal lost</span>
          <h1 className="mt-5 font-display text-[clamp(3.25rem,10vw,5.75rem)] font-semibold leading-[0.94] tracking-[-0.035em]">
            Signal <span className="text-amber">lost.</span>
          </h1>
          <p className="body-copy mt-6 max-w-md">
            This frequency isn&apos;t carrying a page. Check the address, or
            head back to a known waypoint.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/">
              <Home aria-hidden="true" className="h-4 w-4" />
              Back home
            </ButtonLink>
            <ButtonLink href="/#projects" variant="secondary">
              View projects
            </ButtonLink>
          </div>
        </div>

        <div
          className="panel poster aspect-square w-full max-w-md overflow-hidden p-6 lg:ml-auto"
          aria-hidden="true"
        >
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">
                CH 01 · Carrier
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--danger)]">
                <RadioTower className="h-3.5 w-3.5" />
                No signal
              </span>
            </div>

            <svg
              viewBox="0 0 400 220"
              className="h-auto w-full"
              role="presentation"
            >
              <defs>
                <pattern
                  id="nf-grid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 25 0 L 0 0 0 25"
                    fill="none"
                    stroke="var(--border)"
                    strokeOpacity="0.55"
                    strokeWidth="0.75"
                  />
                </pattern>
              </defs>
              <rect width="400" height="220" fill="url(#nf-grid)" />
              <path
                d="M0 118 H92 L108 118 L118 92 L130 150 L144 60 L158 168 L170 108 L182 118 H232 L246 118 L256 104 L268 132 L280 118 H400"
                fill="none"
                stroke="var(--amber)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                data-draw
              />
              <path
                d="M0 118 H400"
                fill="none"
                stroke="var(--cyan)"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle cx="280" cy="118" r="5" fill="var(--amber)" />
              <circle
                cx="280"
                cy="118"
                r="11"
                fill="none"
                stroke="var(--amber)"
                strokeOpacity="0.4"
              />
            </svg>

            <div className="flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <span>0.00 MHz</span>
              <span>ERR · 404</span>
              <span>AMP 0.00</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
