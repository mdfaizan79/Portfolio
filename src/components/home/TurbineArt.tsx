import { cn } from "@/lib/utils";

const BLADE_COUNT = 16;
const CORE = { x: 200, y: 116 };

function polar(angle: number, radius: number) {
  return {
    x: CORE.x + Math.cos(angle) * radius,
    y: CORE.y + Math.sin(angle) * radius,
  };
}

function bladePath(index: number) {
  const angle = (index / BLADE_COUNT) * Math.PI * 2;
  const root = polar(angle, 25);
  const control = polar(angle + 0.4, 60);
  const tip = polar(angle + 0.24, 88);
  return `M ${root.x.toFixed(1)} ${root.y.toFixed(1)} Q ${control.x.toFixed(1)} ${control.y.toFixed(1)} ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`;
}

const BLADES = Array.from({ length: BLADE_COUNT }, (_, index) => bladePath(index));

const TICKS = Array.from({ length: 60 }, (_, index) => {
  const angle = (index / 60) * Math.PI * 2 - Math.PI / 2;
  const major = index % 5 === 0;
  const inner = polar(angle, major ? 105 : 108);
  const outer = polar(angle, 113);
  return { index, major, inner, outer };
});

/**
 * Static line-art turbofan poster. Renders immediately on the server so the
 * hero signature panel is complete before (and without) the 3D canvas.
 */
export function TurbineArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 236"
      className={cn("h-full w-full", className)}
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="turbine-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.3" />
          <stop offset="48%" stopColor="var(--cyan)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="turbine-hub" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--surface)" stopOpacity="0.95" />
        </radialGradient>
      </defs>

      {/* glow + blueprint guides */}
      <circle cx={CORE.x} cy={CORE.y} r="126" fill="url(#turbine-glow)" />
      <line
        x1="52"
        y1={CORE.y}
        x2="348"
        y2={CORE.y}
        stroke="var(--cyan)"
        strokeOpacity="0.28"
        strokeWidth="0.8"
        strokeDasharray="3 6"
      />
      <line
        x1={CORE.x}
        y1="2"
        x2={CORE.x}
        y2="230"
        stroke="var(--cyan)"
        strokeOpacity="0.24"
        strokeWidth="0.8"
        strokeDasharray="3 6"
      />

      {/* calibrated tick ring */}
      {TICKS.map((tick) => (
        <line
          key={tick.index}
          x1={tick.inner.x.toFixed(1)}
          y1={tick.inner.y.toFixed(1)}
          x2={tick.outer.x.toFixed(1)}
          y2={tick.outer.y.toFixed(1)}
          stroke={tick.major ? "var(--cyan)" : "var(--muted)"}
          strokeOpacity={tick.major ? 0.75 : 0.35}
          strokeWidth={tick.major ? 1.2 : 0.8}
        />
      ))}

      {/* nacelle / duct rings */}
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r="102"
        fill="none"
        stroke="var(--cyan)"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      />
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r="94"
        fill="none"
        stroke="var(--cyan)"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r="60"
        fill="none"
        stroke="var(--cyan)"
        strokeOpacity="0.22"
        strokeWidth="0.8"
        strokeDasharray="2 5"
      />

      {/* fan blades */}
      <g>
        {BLADES.map((d, index) => (
          <path
            key={`glow-${index}`}
            d={d}
            fill="none"
            stroke="var(--amber)"
            strokeOpacity="0.16"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
        {BLADES.map((d, index) => (
          <path
            key={`blade-${index}`}
            d={d}
            fill="none"
            stroke="var(--amber)"
            strokeOpacity="0.92"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ))}
        {BLADES.map((d, index) => (
          <path
            key={`edge-${index}`}
            d={d.replace("Q", "L")}
            fill="none"
            stroke="var(--amber)"
            strokeOpacity="0.28"
            strokeWidth="0.8"
            transform={`rotate(${((360 / BLADE_COUNT) * 0.34).toFixed(2)} ${CORE.x} ${CORE.y})`}
          />
        ))}
      </g>

      {/* hub + spinner */}
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r="25"
        fill="var(--art-bg)"
        stroke="var(--amber)"
        strokeWidth="1.6"
      />
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r="17"
        fill="url(#turbine-hub)"
        stroke="var(--amber)"
        strokeOpacity="0.7"
        strokeWidth="1"
      />
      <path
        d="M 200 101 A 15 15 0 0 1 215 116"
        fill="none"
        stroke="var(--amber)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M 200 131 A 15 15 0 0 1 185 116"
        fill="none"
        stroke="var(--amber)"
        strokeOpacity="0.6"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx={CORE.x} cy={CORE.y} r="3.4" fill="var(--amber)" />

      {/* corner brackets */}
      <g
        fill="none"
        stroke="var(--muted)"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
      >
        <path d="M 16 30 V 16 H 30" />
        <path d="M 370 16 H 384 V 30" />
        <path d="M 16 206 V 220 H 30" />
        <path d="M 384 206 V 220 H 370" />
      </g>
    </svg>
  );
}
