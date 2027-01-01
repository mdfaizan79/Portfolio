"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  FolderCode,
  Minus,
  Search,
  X,
} from "lucide-react";
import type {
  ProjectSlug,
  Skill,
  SkillApplication,
  SkillLane,
} from "@/content/schemas";
import { EASE_SIGNAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Destination {
  id: "tcs" | ProjectSlug;
  kind: "role" | "project";
  label: string;
  caption: string;
  href: string;
}

interface SkillsMapProps {
  lanes: SkillLane[];
  skills: Skill[];
  applications: Record<string, SkillApplication>;
  destinations: readonly Destination[];
}

interface TraceLine {
  id: string;
  d: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
}

const DEFAULT_SKILL_ID = "react";

function normalise(value: string): string {
  return value.trim().toLowerCase();
}

/** Builds a short human sentence for the mobile inline "Applied in" note. */
function appliedInLabel(application: SkillApplication): string {
  const parts: string[] = [];
  if (application.role) parts.push("TCS role");
  for (const slug of application.projects) {
    parts.push(slug === "mockinterviewai" ? "MockInterviewAI" : "Family Care");
  }
  return parts.join(" · ");
}

export function SkillsMap({
  lanes,
  skills,
  applications,
  destinations,
}: SkillsMapProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(() => {
    const preferred = skills.find((skill) => skill.id === DEFAULT_SKILL_ID);
    return preferred?.id ?? skills[0]?.id ?? "";
  });
  const [lines, setLines] = useState<TraceLine[]>([]);
  const reduceMotion = useReducedMotion();

  const traceRef = useRef<HTMLDivElement>(null);
  const lanesRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathLayerRef = useRef<SVGSVGElement>(null);
  const measureFrame = useRef<number | null>(null);

  const normalisedQuery = normalise(query);

  const lanesWithMatches = useMemo(
    () =>
      lanes
        .map((lane) => ({
          lane,
          skills: skills.filter(
            (skill) =>
              skill.lane === lane.id &&
              (normalisedQuery.length === 0 ||
                skill.name.toLowerCase().includes(normalisedQuery)),
          ),
        }))
        .filter((entry) => entry.skills.length > 0),
    [lanes, skills, normalisedQuery],
  );

  const matchedCount = useMemo(
    () => lanesWithMatches.reduce((total, entry) => total + entry.skills.length, 0),
    [lanesWithMatches],
  );

  const selectedSkill = useMemo(
    () => skills.find((skill) => skill.id === selectedId) ?? skills[0],
    [skills, selectedId],
  );
  const selectedApplication = useMemo<SkillApplication>(
    () =>
      applications[selectedSkill?.id ?? ""] ?? {
        skillId: selectedSkill?.id ?? "",
        projects: [],
        role: false,
      },
    [applications, selectedSkill],
  );
  const selectedIsMapped =
    selectedApplication.projects.length > 0 || selectedApplication.role;

  const isDestinationApplied = useCallback(
    (destination: Destination): boolean => {
      if (destination.kind === "role") return selectedApplication.role;
      return selectedApplication.projects.includes(destination.id as ProjectSlug);
    },
    [selectedApplication],
  );

  const measure = useCallback(() => {
    const container = traceRef.current;
    const lanesNode = lanesRef.current;
    const panelNode = panelRef.current;
    if (!container || !lanesNode || !panelNode || !selectedSkill) {
      setLines([]);
      return;
    }
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setLines([]);
      return;
    }

    const source = lanesNode.querySelector<HTMLElement>(
      `[data-skill-id="${selectedSkill.id}"]`,
    );
    if (!source) {
      setLines([]);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const sourceRect = source.getBoundingClientRect();
    const sx = sourceRect.right - containerRect.left;
    const sy = sourceRect.top + sourceRect.height / 2 - containerRect.top;

    const nextLines: TraceLine[] = [];
    for (const destination of destinations) {
      if (!isDestinationApplied(destination)) continue;
      const target = panelNode.querySelector<HTMLElement>(
        `[data-destination-id="${destination.id}"]`,
      );
      if (!target) continue;
      const targetRect = target.getBoundingClientRect();
      const tx = targetRect.left - containerRect.left;
      const ty = targetRect.top + targetRect.height / 2 - containerRect.top;
      const dx = Math.max(32, (tx - sx) * 0.5);
      const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dx).toFixed(1)} ${sy.toFixed(1)}, ${(tx - dx).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      nextLines.push({
        id: `${selectedSkill.id}-${destination.id}`,
        d,
        sx,
        sy,
        tx,
        ty,
      });
    }

    setLines((previous) => {
      if (
        previous.length === nextLines.length &&
        previous.every(
          (line, index) =>
            line.id === nextLines[index]!.id && line.d === nextLines[index]!.d,
        )
      ) {
        return previous;
      }
      return nextLines;
    });
  }, [destinations, isDestinationApplied, selectedSkill]);

  const scheduleMeasure = useCallback(() => {
    if (measureFrame.current !== null) {
      window.cancelAnimationFrame(measureFrame.current);
    }
    measureFrame.current = window.requestAnimationFrame(() => {
      measureFrame.current = null;
      measure();
    });
  }, [measure]);

  useLayoutEffect(() => {
    scheduleMeasure();
  }, [scheduleMeasure, selectedId, normalisedQuery, reduceMotion]);

  useEffect(() => {
    const container = traceRef.current;
    if (!container) return;

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    observer?.observe(container);
    window.addEventListener("resize", scheduleMeasure);

    // Fonts can change button widths after first paint.
    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      if (measureFrame.current !== null) {
        window.cancelAnimationFrame(measureFrame.current);
        measureFrame.current = null;
      }
    };
  }, [scheduleMeasure]);

  // GSAP draws the desktop connector trace each time the selected skill moves.
  useEffect(() => {
    if (lines.length === 0) return;
    const layer = pathLayerRef.current;
    if (!layer) return;

    let cancelled = false;
    void (async () => {
      const { loadGsap, prefersReducedMotionNow } = await import("@/lib/gsap");
      const { gsap, ease } = await loadGsap();
      if (cancelled) return;
      const paths = layer.querySelectorAll<SVGPathElement>("[data-trace-path]");
      if (paths.length === 0) return;

      if (prefersReducedMotionNow()) {
        gsap.set(paths, { strokeDashoffset: 0 });
        return;
      }
      gsap.fromTo(
        paths,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.55,
          ease,
          stagger: 0.07,
          overwrite: true,
        },
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [lines]);

  const selectedIndex = Math.max(0, skills.findIndex((skill) => skill.id === selectedSkill?.id));

  return (
    <div ref={traceRef} className="relative mt-8">
      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Search skills</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search skills (e.g. React, Gemini, DO-178C)…"
            className="h-12 w-full rounded-[10px] border border-control/80 bg-surface/60 pl-10 pr-11 text-[15px] text-fg outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-signal placeholder:text-muted/80 focus:border-amber focus:bg-surface focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--amber)_26%,transparent)]"
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear skill search"
              className="absolute right-0.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[8px] text-muted transition-colors duration-150 hover:text-fg"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </label>

        <p
          aria-live="polite"
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
        >
          {normalisedQuery
            ? `${matchedCount} of ${skills.length} skills match`
            : `${skills.length} skills · select one to trace where it is applied`}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.32fr_0.68fr] lg:items-start lg:gap-10">
        {/* Lanes */}
        <div ref={lanesRef}>
          {lanesWithMatches.length === 0 ? (
            <div className="panel px-6 py-10 text-center">
              <p className="font-display text-lg font-medium">
                No skills match “{query.trim()}”.
              </p>
              <p className="mt-1.5 text-sm text-muted">
                Try a shorter term, or clear the search to see all six lanes.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn btn-secondary mt-5"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {lanesWithMatches.map(({ lane, skills: laneSkills }) => (
                <section
                  key={lane.id}
                  aria-labelledby={`skill-lane-${lane.id}`}
                  className="rounded-[16px] border border-border/80 bg-surface/45 p-4 sm:p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      id={`skill-lane-${lane.id}`}
                      className="font-display text-[17px] font-semibold tracking-tight text-fg"
                    >
                      {lane.label}
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {String(laneSkills.length).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {lane.description}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {laneSkills.map((skill) => {
                      const active = skill.id === selectedSkill?.id;
                      const application =
                        applications[skill.id] ?? {
                          skillId: skill.id,
                          projects: [],
                          role: false,
                        };
                      const mapped =
                        application.projects.length > 0 || application.role;
                      return (
                        <li key={skill.id}>
                          <button
                            type="button"
                            data-skill-id={skill.id}
                            aria-pressed={active}
                            onClick={() => setSelectedId(skill.id)}
                            className={cn(
                              "inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border px-3 py-2 text-left text-[13.5px] font-medium transition-[border-color,background-color,color,box-shadow,transform] duration-250 ease-signal",
                              active
                                ? "border-amber bg-amber/15 text-amber shadow-[0_0_0_1px_var(--amber)]"
                                : "border-border bg-bg/35 text-fg hover:-translate-y-0.5 hover:border-control hover:bg-surface",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-1.5 w-1.5 shrink-0 rounded-full",
                                mapped ? "bg-cyan" : "bg-border",
                              )}
                            />
                            {skill.name}
                          </button>
                          {active ? (
                            <p className="mt-1.5 px-1 text-[11.5px] leading-snug text-muted lg:hidden">
                              <span className="font-medium text-amber">Applied in: </span>
                              {mapped
                                ? appliedInLabel(application)
                                : "No mapped project or role"}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Routing panel */}
        <div className="lg:sticky lg:top-28">
          <div
            ref={panelRef}
            aria-labelledby="skill-routing-heading"
            className="panel relative overflow-hidden p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="mono-label text-[10px] text-cyan">
                Applied in · Routing
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(skills.length).padStart(2, "0")}
              </span>
            </div>
            <h3
              id="skill-routing-heading"
              className="mt-2.5 font-display text-[26px] font-semibold leading-tight tracking-tight text-fg"
            >
              {selectedSkill?.name ?? "Select a skill"}
            </h3>

            <div
              className={cn(
                "mt-3 flex items-start gap-2 rounded-[10px] border px-3 py-2.5 text-[13px] leading-relaxed",
                selectedIsMapped
                  ? "border-cyan/40 bg-cyan/10 text-fg"
                  : "border-amber/40 bg-amber/10 text-fg",
              )}
            >
              {selectedIsMapped ? (
                <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
              ) : (
                <Minus aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
              )}
              <p>
                {selectedIsMapped
                  ? "Mapped to the roles and projects highlighted below."
                  : "No mapped project or role — this skill is listed without a specific portfolio proof point."}
              </p>
            </div>

            <ol className="mt-4 space-y-2.5">
              {destinations.map((destination) => {
                const applied = isDestinationApplied(destination);
                const Icon = destination.kind === "role" ? BriefcaseBusiness : FolderCode;
                return (
                  <li key={destination.id}>
                    <Link
                      href={destination.href}
                      data-destination-id={destination.id}
                      className={cn(
                        "group flex items-center gap-3 rounded-[12px] border px-3.5 py-3 transition-[border-color,background-color,transform,opacity] duration-250 ease-signal",
                        applied
                          ? "border-amber/70 bg-amber/8 hover:-translate-y-0.5 hover:border-amber"
                          : "border-dashed border-border/80 bg-transparent hover:border-control hover:bg-surface/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border",
                          applied
                            ? "border-amber/50 bg-amber/15 text-amber"
                            : "border-border bg-bg/40 text-muted",
                        )}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className={cn(
                              "font-display text-[15px] font-medium tracking-tight",
                              applied ? "text-fg" : "text-muted",
                            )}
                          >
                            {destination.label}
                          </span>
                          <span
                            className={cn(
                              "font-mono text-[9.5px] uppercase tracking-[0.12em]",
                              applied ? "text-amber" : "text-muted",
                            )}
                          >
                            {applied ? "Applied" : "Not mapped"}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-muted">
                          {destination.caption}
                        </span>
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 transition-[transform,color] duration-250 ease-signal group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
                          applied ? "text-amber" : "text-muted",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>

            <p className="mt-4 border-t border-border/60 pt-3 text-[12px] leading-relaxed text-muted">
              Mapping is based only on supplied portfolio facts. Unmapped skills are
              not claimed as used in a listed project or role.
            </p>
          </div>
        </div>
      </div>

      {/* Live announcement for assistive tech */}
      <p role="status" aria-live="polite" className="sr-only">
        {selectedSkill
          ? `${selectedSkill.name}: ${
              selectedIsMapped
                ? `applied in ${appliedInLabel(selectedApplication)}`
                : "no mapped project or role"
            }`
          : ""}
      </p>

      {/* Desktop connector trace (on top of cards, never intercepts clicks) */}
      <svg
        ref={pathLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible lg:block"
      >
        {lines.map((line, index) => (
          <g key={line.id}>
            <motion.path
              data-trace-path
              d={line.d}
              pathLength={1}
              fill="none"
              stroke="var(--amber)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="1"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: reduceMotion ? 0.01 : 0.2,
                delay: reduceMotion ? 0 : index * 0.06,
                ease: EASE_SIGNAL,
              }}
              style={{ strokeDashoffset: reduceMotion ? 0 : undefined }}
            />
            <circle cx={line.sx} cy={line.sy} r="3" fill="var(--amber)" />
            <circle
              cx={line.tx}
              cy={line.ty}
              r="4.5"
              fill="var(--surface)"
              stroke="var(--amber)"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
