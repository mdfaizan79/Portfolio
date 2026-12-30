import { GraduationCap, MapPin } from "lucide-react";
import { education } from "@/content/education";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Education() {
  return (
    <section id="education" aria-labelledby="education-heading" className="section">
      <div className="container-page">
        <SectionHeading
          id="education-heading"
          eyebrow="Education · 04"
          title="Electronics and computer engineering, foundation for both sides of the work."
          description="Formal grounding in hardware, embedded systems, and software before moving into safety-critical avionics at TCS."
        />

        <div className="panel relative mt-8 overflow-hidden p-6 sm:p-8" data-draw-scope>
          {/* faint engineering grid + schematic trace */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
          >
            <defs>
              <pattern
                id="education-grid"
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="var(--border)"
                  strokeOpacity="0.28"
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#education-grid)" />
            <path
              d="M 0 96 H 160 C 200 96 200 48 240 48 H 520"
              fill="none"
              stroke="var(--cyan)"
              strokeOpacity="0.35"
              strokeWidth="1.2"
              data-draw
            />
            <circle cx="520" cy="48" r="4" fill="var(--cyan)" fillOpacity="0.6" />
          </svg>

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="tag tag-mono">{education.periodLabel}</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                {education.location}
              </span>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
              <div>
                <div className="flex items-start gap-4">
                  <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-amber/50 bg-amber/10 text-amber">
                    <GraduationCap aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">
                      {education.institution}
                    </h3>
                    <p className="mt-1.5 text-[15.5px] leading-relaxed text-fg">
                      {education.degree}{" "}
                      <span className="text-muted">in</span> {education.field}
                    </p>
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-[12px] border border-border/70 bg-bg/35 px-4 py-3.5">
                <div>
                  <dt className="mono-label text-[9.5px]">{education.gradeLabel}</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold leading-none tabular text-amber">
                    {education.grade}
                  </dd>
                </div>
                <div>
                  <dt className="mono-label text-[9.5px]">Timeline</dt>
                  <dd className="mt-1 font-display text-[15px] font-medium leading-snug text-fg">
                    {education.start} — {education.end}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Compact timeline rail */}
            <ol
              aria-label="Education timeline"
              className="relative mt-8 flex items-center justify-between gap-4 border-t border-border/60 pt-5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted"
            >
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-cyan bg-cyan/30" />
                {education.start} · Started {education.degree}
              </li>
              <li
                aria-hidden="true"
                className="h-px min-w-6 flex-1 bg-gradient-to-r from-cyan/50 via-border to-amber/60"
              />
              <li className="flex items-center gap-2 text-right">
                {education.end} · Graduated
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-amber" />
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
