import type { Project } from "@/content/schemas";
import { cn } from "@/lib/utils";

function InterviewsArt() {
  const bars = [10, 26, 16, 38, 22, 46, 30, 54, 34, 24, 42, 18, 30, 14, 22, 10];
  return (
    <svg
      viewBox="0 0 400 230"
      className="h-full w-full"
      role="presentation"
      aria-hidden="true"
    >
      {/* resume document */}
      <g fill="none" stroke="var(--muted)" strokeWidth="1.4">
        <path d="M 52 62 H 104 L 120 78 V 166 H 52 Z" stroke="var(--cyan)" />
        <path d="M 104 62 V 78 H 120" stroke="var(--cyan)" opacity="0.8" />
        <path d="M 64 96 H 106 M 64 108 H 110 M 64 120 H 96 M 64 132 H 104 M 64 144 H 86" strokeOpacity="0.7" />
      </g>
      <text x="86" y="184" textAnchor="middle" fontFamily="monospace" fontSize="8.5" letterSpacing="1.6" fill="var(--muted)">
        PDF · DOCX
      </text>

      {/* data links */}
      <g fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 5">
        <path d="M 120 112 C 142 112, 144 100, 164 100" />
        <path d="M 120 124 C 144 124, 146 128, 164 128" />
        <path d="M 232 108 C 252 108, 252 94, 274 94" />
        <path d="M 232 126 C 254 126, 254 136, 274 136" />
      </g>

      {/* microphone / interview capsule */}
      <g fill="none" stroke="var(--amber)" strokeWidth="1.6">
        <rect x="182" y="56" width="34" height="58" rx="17" />
        <path d="M 172 98 C 172 114, 180 122, 199 122 C 218 122, 226 114, 226 98" strokeLinecap="round" />
        <path d="M 199 122 V 140 M 185 140 H 213" strokeLinecap="round" />
        <path d="M 191 74 V 96 M 199 68 V 102 M 207 78 V 92" stroke="var(--cyan)" strokeLinecap="round" />
      </g>

      {/* waveform */}
      <g>
        {bars.map((height, index) => (
          <rect
            key={index}
            x={92 + index * 14.4}
            y={164 - height / 2}
            width="3.6"
            height={height}
            rx="1.8"
            fill={index % 3 === 0 ? "var(--cyan)" : "var(--amber)"}
            opacity={index % 2 === 0 ? 0.9 : 0.6}
          />
        ))}
      </g>

      {/* evaluation reticle */}
      <g fill="none">
        <circle cx="318" cy="104" r="40" stroke="var(--cyan)" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="3 5" />
        <circle cx="318" cy="104" r="29" stroke="var(--cyan)" strokeOpacity="0.9" strokeWidth="5" strokeLinecap="round" strokeDasharray="122 182" transform="rotate(-90 318 104)" />
        <circle cx="318" cy="104" r="18" stroke="var(--border)" strokeWidth="1" />
        <path d="M 318 104 L 330 90" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="318" cy="104" r="3" fill="var(--amber)" stroke="none" />
      </g>
      <text x="318" y="164" textAnchor="middle" fontFamily="monospace" fontSize="8.5" letterSpacing="1.6" fill="var(--muted)">
        EVALUATION
      </text>

      {/* mode chips */}
      <g fontFamily="monospace" fontSize="8" letterSpacing="1.2">
        <rect x="168" y="30" width="62" height="18" rx="9" fill="none" stroke="var(--border)" />
        <text x="199" y="42" textAnchor="middle" fill="var(--amber)">
          TECHNICAL
        </text>
        <rect x="240" y="30" width="44" height="18" rx="9" fill="none" stroke="var(--border)" />
        <text x="262" y="42" textAnchor="middle" fill="var(--cyan)">
          HR
        </text>
        <rect x="294" y="30" width="48" height="18" rx="9" fill="none" stroke="var(--border)" />
        <text x="318" y="42" textAnchor="middle" fill="var(--muted)">
          VOICE
        </text>
      </g>
    </svg>
  );
}

function CareArt() {
  const slots = [true, false, true, false, true, false];
  return (
    <svg
      viewBox="0 0 400 230"
      className="h-full w-full"
      role="presentation"
      aria-hidden="true"
    >
      {/* calendar / booking */}
      <g fill="none" stroke="var(--cyan)" strokeWidth="1.5">
        <rect x="46" y="56" width="128" height="118" rx="10" />
        <path d="M 46 82 H 174" strokeOpacity="0.7" />
        <path d="M 66 48 V 62 M 154 48 V 62" strokeLinecap="round" />
      </g>
      <g>
        {Array.from({ length: 18 }, (_, index) => {
          const col = index % 6;
          const row = Math.floor(index / 6);
          const highlighted = (row === 1 && col === 2) || (row === 2 && col === 4);
          return (
            <rect
              key={index}
              x={62 + col * 17}
              y={96 + row * 19}
              width="11"
              height="11"
              rx="2.5"
              fill={highlighted ? "var(--amber)" : "none"}
              stroke={highlighted ? "var(--amber)" : "var(--border)"}
              strokeWidth="1"
              opacity={highlighted ? 0.95 : 0.8}
            />
          );
        })}
      </g>
      <text x="110" y="194" textAnchor="middle" fontFamily="monospace" fontSize="8.5" letterSpacing="1.6" fill="var(--muted)">
        BOOKING · DATE · SLOT
      </text>

      {/* pulse line */}
      <path
        d="M 184 126 H 210 L 219 106 L 231 148 L 243 92 L 255 138 L 264 126 H 288"
        fill="none"
        stroke="var(--amber)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="288" cy="126" r="3.4" fill="var(--amber)" />

      {/* patient record card */}
      <g fill="none" stroke="var(--cyan)" strokeWidth="1.4">
        <rect x="292" y="52" width="84" height="58" rx="9" />
        <circle cx="312" cy="74" r="9" />
        <path d="M 328 68 H 362 M 328 80 H 354 M 304 96 H 362" strokeLinecap="round" strokeOpacity="0.75" />
      </g>
      <text x="334" y="42" textAnchor="middle" fontFamily="monospace" fontSize="8.5" letterSpacing="1.6" fill="var(--muted)">
        PATIENT RECORDS
      </text>

      {/* availability slots */}
      <g>
        {slots.map((filled, index) => (
          <rect
            key={index}
            x={292 + index * 14.5}
            y={150}
            width="9"
            height="26"
            rx="4.5"
            fill={filled ? "var(--amber)" : "var(--border)"}
            opacity={filled ? 0.9 : 0.65}
          />
        ))}
      </g>
      <text x="334" y="194" textAnchor="middle" fontFamily="monospace" fontSize="8.5" letterSpacing="1.6" fill="var(--muted)">
        DOCTOR AVAILABILITY
      </text>

      {/* centre plus mark */}
      <g fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 5">
        <path d="M 174 126 H 184 M 288 126 H 292" />
        <circle cx="110" cy="126" r="72" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}

interface ProjectVisualProps {
  project: Pick<Project, "name" | "kicker" | "visual">;
  variant?: "card" | "hero";
  className?: string;
}

/**
 * Honest placeholder visual for a project until real screenshots are supplied.
 * The artwork is abstract line art clearly labelled "Screenshot pending"; the
 * same component is shared between the project card and case-study hero so the
 * View Transition morphs one into the other.
 */
export function ProjectVisual({
  project,
  variant = "card",
  className,
}: ProjectVisualProps) {
  return (
    <div
      className={cn(
        "poster relative w-full overflow-hidden rounded-[16px] border border-border/80",
        variant === "hero" ? "aspect-[16/9]" : "aspect-[16/10]",
        className,
      )}
    >
      <div className="absolute inset-0 flex items-center justify-center px-5 pb-12 pt-12 sm:px-8 sm:pb-14 sm:pt-14">
        {project.visual === "interviews" ? <InterviewsArt /> : <CareArt />}
      </div>

      <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-[4px] border border-border/70 bg-bg/60 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm sm:left-4 sm:top-4">
        {project.kicker}
      </span>
      <span className="pointer-events-none absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-[4px] border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber backdrop-blur-sm sm:right-4 sm:top-4">
        Screenshot pending
      </span>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[var(--art-bg)] via-[color-mix(in_srgb,var(--art-bg)_72%,transparent)] to-transparent px-4 pb-3.5 pt-10 sm:px-5 sm:pb-4">
        <span className="font-display text-base font-semibold tracking-tight text-fg sm:text-lg">
          {project.name}
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
          Illustrative placeholder
        </span>
      </div>
    </div>
  );
}
