"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, Check } from "lucide-react";
import type { VModelStage } from "@/content/schemas";
import { EASE_SIGNAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface VModelProps {
  stages: VModelStage[];
}

/**
 * Stage centres in percent (left, top) of the desktop V diagram, paired with
 * a 1000 × 430 viewBox. Index order: Requirements, Design, Code generation,
 * MIL, PIL, Verification.
 */
const NODE_POSITIONS = [
  { x: 14, y: 14 },
  { x: 26, y: 46 },
  { x: 38, y: 76 },
  { x: 62, y: 76 },
  { x: 74, y: 46 },
  { x: 86, y: 14 },
] as const;

const VIEW_W = 1000;
const VIEW_H = 430;

const POINTS = NODE_POSITIONS.map((position) => ({
  x: (position.x / 100) * VIEW_W,
  y: (position.y / 100) * VIEW_H,
}));

const CUMULATIVE: number[] = (() => {
  const totals = [0];
  for (let index = 1; index < POINTS.length; index += 1) {
    const previous = POINTS[index - 1]!;
    const current = POINTS[index]!;
    totals.push(
      totals[index - 1]! +
        Math.hypot(current.x - previous.x, current.y - previous.y),
    );
  }
  return totals;
})();

const TOTAL_LENGTH = CUMULATIVE[CUMULATIVE.length - 1]!;

function fractionForIndex(index: number): number {
  if (index <= 0) return 0.045; // small lead-in so the first stage shows a trace
  return Math.min(1, CUMULATIVE[Math.min(index, CUMULATIVE.length - 1)]! / TOTAL_LENGTH);
}

const TRACE_PATH = POINTS.map(
  (point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
).join(" ");

const DEFAULT_STAGE_INDEX = 2; // Code generation

export function VModel({ stages }: VModelProps) {
  const [selectedId, setSelectedId] = useState<VModelStage["id"]>(
    stages[DEFAULT_STAGE_INDEX]?.id ?? stages[0]!.id,
  );
  const reduceMotion = useReducedMotion();
  const progressRef = useRef<SVGPathElement>(null);

  const selectedIndex = Math.max(
    0,
    stages.findIndex((stage) => stage.id === selectedId),
  );
  const activeStage = stages[selectedIndex] ?? stages[0]!;
  const progressFraction = useMemo(
    () => fractionForIndex(selectedIndex),
    [selectedIndex],
  );
  const initialOffset = 100 - fractionForIndex(DEFAULT_STAGE_INDEX) * 100;

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const { loadGsap, prefersReducedMotionNow } = await import("@/lib/gsap");
      const { gsap, ease } = await loadGsap();
      if (cancelled || !progressRef.current) return;

      const targetOffset = 100 - progressFraction * 100;
      if (prefersReducedMotionNow()) {
        gsap.set(progressRef.current, { strokeDashoffset: targetOffset });
      } else {
        gsap.to(progressRef.current, {
          strokeDashoffset: targetOffset,
          duration: 0.55,
          ease,
          overwrite: true,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [progressFraction]);

  return (
    <div>
      {/* Desktop V diagram */}
      <div className="relative hidden h-[430px] w-full md:block">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="vmodel-trace" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--cyan)" />
              <stop offset="55%" stopColor="var(--amber)" />
              <stop offset="100%" stopColor="var(--amber)" />
            </linearGradient>
          </defs>

          <path
            d={TRACE_PATH}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1.4"
            strokeDasharray="5 8"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.85"
          />
          <path
            ref={progressRef}
            d={TRACE_PATH}
            pathLength={100}
            fill="none"
            stroke="url(#vmodel-trace)"
            strokeWidth="2.4"
            strokeDasharray="100"
            strokeDashoffset={initialOffset}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />

          {POINTS.map((point, index) => {
            const reached = index <= selectedIndex;
            const isCurrent = index === selectedIndex;
            return (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r={isCurrent ? 5.5 : 4}
                fill={isCurrent ? "var(--amber)" : "var(--surface)"}
                stroke={reached ? "var(--amber)" : "var(--control-border)"}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        <ol aria-label="V-model stages" className="absolute inset-0">
          {stages.map((stage, index) => {
            const position = NODE_POSITIONS[index]!;
            const active = stage.id === activeStage.id;
            return (
              <li
                key={stage.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  aria-controls="vmodel-panel"
                  onClick={() => setSelectedId(stage.id)}
                  className={cn(
                    "block w-[140px] rounded-[12px] border px-3 py-2.5 text-left transition-[border-color,background-color,box-shadow,transform] duration-250 ease-signal xl:w-[156px]",
                    active
                      ? "-translate-y-0.5 border-amber bg-surface shadow-[0_0_0_1px_var(--amber),0_20px_44px_-26px_var(--amber)]"
                      : "border-border bg-surface/90 hover:-translate-y-0.5 hover:border-control",
                  )}
                >
                  <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-amber"
                      />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "mt-1 block font-display text-[14.5px] font-medium leading-tight tracking-tight",
                      active ? "text-amber" : "text-fg",
                    )}
                  >
                    {stage.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile / tablet vertical stepper */}
      <ol
        aria-label="V-model stages"
        className="relative space-y-2 md:hidden"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-[21px] top-6 w-px bg-border"
        />
        {stages.map((stage, index) => {
          const active = stage.id === activeStage.id;
          return (
            <li key={stage.id} className="relative">
              <button
                type="button"
                aria-pressed={active}
                aria-controls="vmodel-panel"
                onClick={() => setSelectedId(stage.id)}
                className={cn(
                  "flex min-h-[56px] w-full items-center gap-3 rounded-[12px] border px-3 py-2.5 text-left transition-[border-color,background-color] duration-250 ease-signal",
                  active
                    ? "border-amber bg-surface shadow-[0_0_0_1px_var(--amber)]"
                    : "border-border bg-surface/80",
                )}
              >
                <span
                  className={cn(
                    "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]",
                    active
                      ? "border-amber bg-amber text-on-amber"
                      : "border-control/70 bg-surface text-muted",
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block font-display text-[16px] font-medium leading-tight",
                      active ? "text-amber" : "text-fg",
                    )}
                  >
                    {stage.name}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-[12.5px] text-muted">
                    {stage.summary}
                  </span>
                </span>
                {active ? (
                  <ArrowDownRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-amber"
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Stage work + tools panel */}
      <div
        id="vmodel-panel"
        aria-live="polite"
        className="panel mt-5 min-h-[330px] overflow-hidden p-5 sm:p-6 md:mt-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeStage.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{
              duration: reduceMotion ? 0.01 : 0.25,
              ease: EASE_SIGNAL,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="mono-label text-[10px] text-amber">
                Stage {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(stages.length).padStart(2, "0")}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-cyan" />
                Output · {activeStage.output}
              </span>
            </div>

            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">
              {activeStage.name}
            </h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
              {activeStage.summary}
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-[1.25fr_0.75fr]">
              <div>
                <h4 className="mono-label text-[10px]">Work</h4>
                <ul className="mt-2.5 space-y-2.5">
                  {activeStage.work.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-fg"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-amber"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mono-label text-[10px]">Tools & standards</h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {activeStage.tools.map((tool) => (
                    <li key={tool} className="tag">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
