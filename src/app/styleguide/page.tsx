import type { Metadata } from "next";
import { ArrowRight, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const palette = [
  { name: "Background", dark: "#0E1A2B", light: "#F3F7FB", token: "--bg" },
  { name: "Surface", dark: "#16263D", light: "#FFFFFF", token: "--surface" },
  { name: "Border", dark: "#2A4060", light: "#C9D7E6", token: "--border" },
  { name: "Text", dark: "#E8EEF5", light: "#0E1A2B", token: "--text" },
  { name: "Muted", dark: "#9DB0C7", light: "#4A5D75", token: "--muted" },
  { name: "Amber", dark: "#FFB547", light: "#8A5300", token: "--amber" },
  { name: "Cyan", dark: "#5CC8E8", light: "#0B6E8F", token: "--cyan" },
  { name: "Success", dark: "#5FD38D", light: "#0B6B43", token: "--success" },
  { name: "Warning", dark: "#F4C152", light: "#7A4A00", token: "--warning" },
  { name: "Danger", dark: "#FF8A8A", light: "#B42318", token: "--danger" },
];

export default function StyleguidePage() {
  return (
    <main id="main-content" className="relative z-10 pb-20 pt-28 lg:pt-36">
      <div className="container-page">
        <span className="eyebrow">Internal · Noindex</span>
        <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
          Design system
        </h1>
        <p className="body-copy mt-4">
          Tokens and components used across the portfolio. Toggle the theme to
          compare dark and light values.
        </p>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              Color tokens
            </h2>
            <ThemeToggle className="border border-border bg-surface" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {palette.map((color) => (
              <div key={color.token} className="panel p-3.5">
                <div
                  className="h-16 w-full rounded-[10px] border border-border"
                  style={{ background: `var(${color.token})` }}
                />
                <p className="mt-3 font-display text-sm font-medium">{color.name}</p>
                <p className="mt-0.5 font-mono text-[10.5px] text-muted">
                  {color.token}
                </p>
                <p className="font-mono text-[10.5px] text-muted">
                  dark {color.dark} · light {color.light}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Typography
          </h2>
          <div className="panel mt-4 space-y-4 p-6">
            <div>
              <p className="mono-label">Eyebrow</p>
              <span className="eyebrow mt-2">Section · 01</span>
            </div>
            <div>
              <p className="mono-label">Heading 2</p>
              <p className="h2-display mt-2">Signal over noise.</p>
            </div>
            <div>
              <p className="mono-label">Body</p>
              <p className="body-copy mt-2">
                Body copy uses Inter at 16–18px with a comfortable line height
                and a maximum measure of around 68 characters.
              </p>
            </div>
            <div>
              <p className="mono-label">Mono label</p>
              <p className="mt-2 font-mono text-xs tracking-[0.14em] text-muted">
                ILLUSTRATIVE SIMULATION
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Buttons &amp; controls
          </h2>
          <div className="panel mt-4 flex flex-wrap items-center gap-3 p-6">
            <Button variant="primary">
              Primary action
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <Button variant="primary" aria-busy="true" className="min-w-[184px]">
              <span className="spinner" aria-hidden="true" />
              Sending…
            </Button>
            <CopyEmailButton email="mdfaizan7707@gmail.com" />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Tags, states, forms
          </h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="panel space-y-4 p-6">
              <div className="flex flex-wrap gap-2">
                <span className="tag">React</span>
                <span className="tag tag-mono">Node.js</span>
                <span className="tag tag-mono">pending</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
                  <Info aria-hidden="true" className="h-3 w-3" />
                  Illustrative simulation
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-2">
                  <span className="status-dot" /> Operational
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--warning)]">
                  <Info aria-hidden="true" className="h-4 w-4" /> Warning
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--danger)]">
                  <Info aria-hidden="true" className="h-4 w-4" /> Error
                </span>
                <span className="inline-flex items-center gap-1.5 text-[var(--success)]">
                  <Check aria-hidden="true" className="h-4 w-4" /> Success
                </span>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[11px] text-muted">
                <span className="tag tag-mono">radius input 4</span>
                <span className="tag tag-mono">radius button 10</span>
                <span className="tag tag-mono">radius panel 16</span>
                <span className="tag tag-mono">ease 0.22, 1, 0.36, 1</span>
                <span className="tag tag-mono">150 / 250 / 450 ms</span>
              </div>
            </div>

            <div className="panel p-6">
              <div className="field">
                <input
                  id="styleguide-name"
                  className="field-input"
                  placeholder=" "
                  defaultValue="MD Faizan"
                />
                <label htmlFor="styleguide-name" className="field-label">
                  Floating label (filled)
                </label>
              </div>
              <div className="field mt-3">
                <input
                  id="styleguide-email"
                  className="field-input"
                  placeholder=" "
                  aria-invalid="true"
                  defaultValue="not-an-email"
                />
                <label htmlFor="styleguide-email" className="field-label">
                  Invalid state
                </label>
                <p className="mt-1 text-[12.5px] text-[var(--danger)]">
                  Enter a valid email address.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
