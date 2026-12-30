"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { clamp, cn } from "@/lib/utils";
import { TurbineArt } from "./TurbineArt";

const TurbineCanvas = dynamic(() => import("./TurbineCanvas"), {
  ssr: false,
});

const INITIAL_THROTTLE = 32;
const HISTORY_LEN = 71; // 7 seconds at 100 ms sampling
const SAMPLE_INTERVAL_MS = 100;
const ARC_PATH = "M 18.82 65 A 36 36 0 1 1 81.18 65";

function egtFromN1(n1: number): number {
  return clamp(400 + n1 * 5.2, 400, 1000);
}

function flatChartPoints(value: number): string {
  const y = (36 - (clamp(value, 0, 100) / 100) * 32).toFixed(1);
  return Array.from(
    { length: HISTORY_LEN },
    (_, index) => `${((index / (HISTORY_LEN - 1)) * 100).toFixed(1)},${y}`,
  ).join(" ");
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function isWeakDevice(): boolean {
  const navigatorWithHints = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = navigatorWithHints.deviceMemory ?? 8;
  return (
    cores <= 2 ||
    memory <= 2 ||
    Boolean(navigatorWithHints.connection?.saveData)
  );
}

function GaugeTicks() {
  const ticks = [0, 25, 50, 75, 100];
  return (
    <g aria-hidden="true">
      {ticks.map((value) => {
        const angle = ((150 + 2.4 * value) * Math.PI) / 180;
        const inner = 27;
        const outer = 30.5;
        const x1 = 50 + Math.cos(angle) * inner;
        const y1 = 47 + Math.sin(angle) * inner;
        const x2 = 50 + Math.cos(angle) * outer;
        const y2 = 47 + Math.sin(angle) * outer;
        return (
          <line
            key={value}
            x1={x1.toFixed(2)}
            y1={y1.toFixed(2)}
            x2={x2.toFixed(2)}
            y2={y2.toFixed(2)}
            stroke="var(--muted)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        );
      })}
    </g>
  );
}

export function HeroSimulation() {
  const [throttle, setThrottle] = useState(INITIAL_THROTTLE);
  const [enable3D, setEnable3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [inView, setInView] = useState(true);

  const reducedMotion = useReducedMotion();
  const reducedRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const throttleRef = useRef(INITIAL_THROTTLE);
  const displayRef = useRef(INITIAL_THROTTLE);
  const egtRef = useRef(egtFromN1(INITIAL_THROTTLE));
  const samplesRef = useRef(
    Array.from({ length: HISTORY_LEN }, () => ({
      cmd: INITIAL_THROTTLE,
      n1: INITIAL_THROTTLE,
    })),
  );
  const loopRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const lastFrameRef = useRef(0);
  const simTimeRef = useRef(0);
  const lastSampleRef = useRef(0);
  const lastChangeRef = useRef(0);

  const n1ArcRef = useRef<SVGPathElement>(null);
  const n1NeedleRef = useRef<SVGGElement>(null);
  const n1TextRef = useRef<SVGTextElement>(null);
  const egtArcRef = useRef<SVGPathElement>(null);
  const egtNeedleRef = useRef<SVGGElement>(null);
  const egtTextRef = useRef<SVGTextElement>(null);
  const cmdLineRef = useRef<SVGPolylineElement>(null);
  const n1LineRef = useRef<SVGPolylineElement>(null);

  useEffect(() => {
    reducedRef.current = Boolean(reducedMotion);
  }, [reducedMotion]);

  const paint = useCallback(() => {
    const n1 = clamp(displayRef.current, 0, 100);
    const n1Angle = -120 + 2.4 * n1;
    n1ArcRef.current?.setAttribute("stroke-dashoffset", (100 - n1).toFixed(2));
    n1NeedleRef.current?.setAttribute(
      "transform",
      `rotate(${n1Angle.toFixed(2)} 50 47)`,
    );
    if (n1TextRef.current) n1TextRef.current.textContent = `${Math.round(n1)}%`;

    const egt = clamp(egtRef.current, 400, 1000);
    const egtPct = clamp(((egt - 400) / 600) * 100, 0, 100);
    const egtAngle = -120 + 2.4 * egtPct;
    egtArcRef.current?.setAttribute(
      "stroke-dashoffset",
      (100 - egtPct).toFixed(2),
    );
    egtNeedleRef.current?.setAttribute(
      "transform",
      `rotate(${egtAngle.toFixed(2)} 50 47)`,
    );
    if (egtTextRef.current) {
      egtTextRef.current.textContent = `${Math.round(egt)}°C`;
    }

    const cmdPoints: string[] = [];
    const n1Points: string[] = [];
    const samples = samplesRef.current;
    for (let index = 0; index < samples.length; index += 1) {
      const sample = samples[index]!;
      const x = ((index / (HISTORY_LEN - 1)) * 100).toFixed(1);
      const cmdY = (36 - (clamp(sample.cmd, 0, 100) / 100) * 32).toFixed(1);
      const n1Y = (36 - (clamp(sample.n1, 0, 100) / 100) * 32).toFixed(1);
      cmdPoints.push(`${x},${cmdY}`);
      n1Points.push(`${x},${n1Y}`);
    }
    cmdLineRef.current?.setAttribute("points", cmdPoints.join(" "));
    n1LineRef.current?.setAttribute("points", n1Points.join(" "));
  }, []);

  const startLoop = useCallback(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const cmd = throttleRef.current;
      const reduce = reducedRef.current;

      // First-order spool lag (illustrative only).
      const spoolK = reduce ? 1 : 1 - Math.exp(-dt / 0.55);
      displayRef.current += (cmd - displayRef.current) * spoolK;

      const egtTarget = clamp(
        egtFromN1(displayRef.current) +
          Math.max(0, cmd - displayRef.current) * 1.2,
        400,
        1000,
      );
      const egtK = reduce ? 1 : 1 - Math.exp(-dt / 0.9);
      egtRef.current += (egtTarget - egtRef.current) * egtK;

      simTimeRef.current += dt * 1000;
      if (simTimeRef.current - lastSampleRef.current >= SAMPLE_INTERVAL_MS) {
        lastSampleRef.current = simTimeRef.current;
        samplesRef.current.push({ cmd, n1: displayRef.current });
        if (samplesRef.current.length > HISTORY_LEN) {
          samplesRef.current.shift();
        }
      }

      paint();

      const settled =
        Math.abs(cmd - displayRef.current) < 0.15 &&
        Math.abs(egtTarget - egtRef.current) < 0.6;

      if (settled && now - lastChangeRef.current > 1500) {
        runningRef.current = false;
        loopRef.current = null;
        return;
      }
      loopRef.current = window.requestAnimationFrame(tick);
    };

    loopRef.current = window.requestAnimationFrame(tick);
  }, [paint]);

  const applyThrottle = useCallback(
    (next: number) => {
      const value = clamp(Math.round(next), 0, 100);
      throttleRef.current = value;
      lastChangeRef.current = performance.now();
      setThrottle(value);
      startLoop();
    },
    [startLoop],
  );

  useEffect(() => {
    return () => {
      if (loopRef.current !== null) {
        window.cancelAnimationFrame(loopRef.current);
      }
      runningRef.current = false;
    };
  }, []);

  // Lazy-load the 3D turbine only on capable, non-reduced-motion visits.
  useEffect(() => {
    if (reducedMotion) {
      setEnable3D(false);
      setCanvasReady(false);
      return;
    }

    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const activate = () => {
      if (cancelled) return;
      if (canUseWebGL() && !isWeakDevice()) {
        setEnable3D(true);
      }
    };

    const idleCallback = (
      window as Window & {
        requestIdleCallback?: (
          callback: () => void,
          options?: { timeout: number },
        ) => number;
      }
    ).requestIdleCallback;

    if (typeof idleCallback === "function") {
      idleId = idleCallback(activate, { timeout: 2200 });
    } else {
      timeoutId = window.setTimeout(activate, 700);
    }

    return () => {
      cancelled = true;
      const cancelIdle = (
        window as Window & { cancelIdleCallback?: (id: number) => void }
      ).cancelIdleCallback;
      if (idleId !== undefined && typeof cancelIdle === "function") {
        cancelIdle(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [reducedMotion]);

  // Pause the 3D render loop while the signature panel is offscreen.
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => setCanvasReady(true), []);

  function setFromPointer(clientY: number) {
    const node = sliderRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const trackPadding = 12;
    const usable = Math.max(1, rect.height - trackPadding * 2);
    const ratio = 1 - clamp((clientY - rect.top - trackPadding) / usable, 0, 1);
    applyThrottle(ratio * 100);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    setFromPointer(event.clientY);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    setFromPointer(event.clientY);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleSliderKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = throttleRef.current;
    const step = event.shiftKey ? 10 : 5;
    let next: number | null = null;

    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        next = current + step;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        next = current - step;
        break;
      case "PageUp":
        next = current + 10;
        break;
      case "PageDown":
        next = current - 10;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    applyThrottle(next);
  }

  const showCanvas = enable3D && canvasReady;
  const initialN1 = INITIAL_THROTTLE;
  const initialEgt = egtFromN1(INITIAL_THROTTLE);
  const initialEgtPct = clamp(((initialEgt - 400) / 600) * 100, 0, 100);
  const flatPoints = flatChartPoints(INITIAL_THROTTLE);

  return (
    <aside
      aria-label="Interactive turbine simulation (illustrative)"
      className="panel overflow-hidden p-3 sm:p-4 lg:p-5"
    >
      <div className="flex items-center justify-between gap-3 px-0.5 pb-3">
        <span className="mono-label text-[10px] text-cyan">
          Signature · FADEC-inspired
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
          <Info aria-hidden="true" className="h-3 w-3" />
          Illustrative simulation
        </span>
      </div>

      <div
        ref={stageRef}
        className="poster relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border/80 sm:aspect-[16/9]"
      >
        <TurbineArt
          className={cn(
            "absolute inset-0 h-full w-full p-2 transition-opacity duration-700 ease-signal",
            showCanvas ? "opacity-0" : "opacity-100",
          )}
        />
        {enable3D ? (
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-signal",
              canvasReady ? "opacity-100" : "opacity-0",
            )}
          >
            <TurbineCanvas
              throttle={throttle}
              active={inView}
              onReady={handleReady}
            />
          </div>
        ) : null}

        <span className="pointer-events-none absolute left-3 top-3 rounded-[4px] border border-border/70 bg-bg/55 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
          Fan stage · N1
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-[4px] border border-border/70 bg-bg/55 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
          {showCanvas ? "3D view" : "Static view"}
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
          Turbofan concept · line art
        </span>
      </div>

      <div className="mt-4 grid grid-cols-[62px_minmax(0,1fr)] gap-2.5 sm:gap-4">
        {/* Vertical throttle lever */}
        <div className="flex flex-col items-center">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Throttle
          </span>
          <span className="mt-0.5 font-display text-lg font-semibold leading-none tabular text-amber">
            {throttle}%
          </span>

          <div className="mt-2 flex items-stretch gap-1">
            <div
              ref={sliderRef}
              role="slider"
              tabIndex={0}
              aria-label="Throttle lever (illustrative simulation)"
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={throttle}
              aria-valuetext={`${throttle}% throttle`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onKeyDown={handleSliderKeyDown}
              className="relative flex h-[168px] w-10 cursor-ns-resize touch-none select-none items-center justify-center rounded-[10px] outline-none transition-[background-color] duration-150 ease-signal hover:bg-surface/50 focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <span
                aria-hidden="true"
                className="relative block h-[144px] w-2.5 rounded-full border border-control/70 bg-surface-2"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t from-amber/55 to-amber"
                  style={{ height: `${throttle}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 flex h-[22px] w-8 -translate-x-1/2 translate-y-1/2 flex-col items-center justify-center gap-[3px] rounded-[7px] border border-amber bg-amber shadow-[0_6px_14px_-6px_rgba(0,0,0,0.65)]"
                  style={{ bottom: `${throttle}%` }}
                >
                  <span className="block h-px w-3.5 bg-on-amber/70" />
                  <span className="block h-px w-3.5 bg-on-amber/70" />
                  <span className="block h-px w-3.5 bg-on-amber/70" />
                </span>
              </span>
            </div>
            <div
              aria-hidden="true"
              className="flex h-[168px] flex-col justify-between py-[13px] font-mono text-[9px] leading-none text-muted"
            >
              <span>100</span>
              <span>50</span>
              <span>0</span>
            </div>
          </div>
        </div>

        {/* Gauges + response curve */}
        <div className="min-w-0">
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            <div className="rounded-[12px] border border-border/70 bg-bg/35 px-2 pb-2 pt-1.5">
              <svg
                viewBox="0 0 100 92"
                className="h-auto w-full"
                aria-hidden="true"
              >
                <path
                  d={ARC_PATH}
                  fill="none"
                  stroke="var(--border)"
                  strokeOpacity="0.75"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  ref={n1ArcRef}
                  d={ARC_PATH}
                  pathLength={100}
                  fill="none"
                  stroke="var(--amber)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="100"
                  strokeDashoffset={100 - initialN1}
                />
                <GaugeTicks />
                <g
                  ref={n1NeedleRef}
                  transform={`rotate(${(-120 + 2.4 * initialN1).toFixed(2)} 50 47)`}
                >
                  <line
                    x1="50"
                    y1="47"
                    x2="50"
                    y2="22"
                    stroke="var(--text)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </g>
                <circle cx="50" cy="47" r="3.2" fill="var(--amber)" />
                <text
                  ref={n1TextRef}
                  x="50"
                  y="86"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="600"
                  fill="var(--text)"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {initialN1}%
                </text>
              </svg>
              <p className="mt-0.5 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                N1 · fan speed
              </p>
            </div>

            <div className="rounded-[12px] border border-border/70 bg-bg/35 px-2 pb-2 pt-1.5">
              <svg
                viewBox="0 0 100 92"
                className="h-auto w-full"
                aria-hidden="true"
              >
                <path
                  d={ARC_PATH}
                  fill="none"
                  stroke="var(--border)"
                  strokeOpacity="0.75"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  ref={egtArcRef}
                  d={ARC_PATH}
                  pathLength={100}
                  fill="none"
                  stroke="var(--cyan)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="100"
                  strokeDashoffset={100 - initialEgtPct}
                />
                <GaugeTicks />
                <g
                  ref={egtNeedleRef}
                  transform={`rotate(${(-120 + 2.4 * initialEgtPct).toFixed(2)} 50 47)`}
                >
                  <line
                    x1="50"
                    y1="47"
                    x2="50"
                    y2="22"
                    stroke="var(--text)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </g>
                <circle cx="50" cy="47" r="3.2" fill="var(--cyan)" />
                <text
                  ref={egtTextRef}
                  x="50"
                  y="86"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="600"
                  fill="var(--text)"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {Math.round(initialEgt)}°C
                </text>
              </svg>
              <p className="mt-0.5 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                EGT · exhaust temp
              </p>
            </div>
          </div>

          <div className="mt-2 rounded-[12px] border border-border/70 bg-bg/35 px-3 pb-1.5 pt-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                Response · last 7 s
              </span>
              <span className="flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block w-4 border-t border-dashed border-cyan"
                  />
                  Cmd
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-0.5 w-4 rounded-full bg-amber"
                  />
                  N1
                </span>
              </span>
            </div>
            <svg
              viewBox="0 0 100 40"
              preserveAspectRatio="none"
              className="mt-1 h-[78px] w-full overflow-visible"
              role="img"
              aria-label="Illustrative response curve: throttle command and actual fan speed over the last seven seconds."
            >
              {[8, 20, 32].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="100"
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <polyline
                ref={cmdLineRef}
                points={flatPoints}
                fill="none"
                stroke="var(--cyan)"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.85"
              />
              <polyline
                ref={n1LineRef}
                points={flatPoints}
                fill="none"
                stroke="var(--amber)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 border-t border-border/60 px-0.5 pt-3 text-[11.5px] leading-relaxed text-muted">
        <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
        <p>
          Illustrative simulation: throttle, N1 and EGT are smoothed demo
          values — not real engine data or FADEC software.
        </p>
      </div>
    </aside>
  );
}
