import { MapPin } from "lucide-react";
import { experience } from "@/content/experience";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VModel } from "./VModel";

export function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="section"
    >
      <div className="container-page">
        <SectionHeading
          id="experience-heading"
          eyebrow="Experience · 01"
          title="Safety-critical embedded software, from requirement to verification."
          description="At TCS I work on FADEC control systems across the V-model: requirement analysis, embedded software design and model-based development, C generation, MIL/PIL testing, and verification."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch">
          <div className="panel flex flex-col justify-between gap-5 p-6 sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="tag tag-mono">Sept 2025 — Present</span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                  {experience.location}
                </span>
              </div>
              <h3 className="mt-4 font-display text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">
                {experience.role}
                <span className="text-muted"> · </span>
                <span className="text-amber">{experience.company}</span>
              </h3>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                {experience.summary}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-3 border-t border-border/60 pt-4">
              <div>
                <dt className="mono-label text-[9.5px]">Focus</dt>
                <dd className="mt-1 font-display text-sm font-medium text-fg">
                  FADEC control systems
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[9.5px]">Toolchain</dt>
                <dd className="mt-1 font-display text-sm font-medium text-fg">
                  MATLAB · Simulink
                </dd>
              </div>
              <div>
                <dt className="mono-label text-[9.5px]">Assurance</dt>
                <dd className="mt-1 font-display text-sm font-medium text-fg">
                  DO-178C Level A
                </dd>
              </div>
            </dl>
          </div>

          <ul className="flex flex-col justify-center gap-3">
            {experience.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-3 rounded-[12px] border border-border/70 bg-surface/50 px-4 py-3.5 text-[14.5px] leading-relaxed text-fg sm:text-[15px]"
              >
                <span
                  aria-hidden="true"
                  className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-amber"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              The V-model, stage by stage
            </h3>
            <p className="text-xs text-muted">
              Select a stage to trace the signal and see the work.
            </p>
          </div>
          <VModel stages={experience.stages} />
        </div>

        <div className="mt-8">
          <h3 className="mono-label">Verification rails</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {experience.constraints.map((constraint) => (
              <li
                key={constraint.label}
                className="rounded-[12px] border border-border/70 bg-surface/40 px-4 py-3.5"
              >
                <p className="font-display text-[15px] font-medium tracking-tight text-fg">
                  {constraint.label}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {constraint.detail}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">{experience.note}</p>
        </div>
      </div>
    </section>
  );
}
