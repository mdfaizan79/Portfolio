import {
  ArrowDown,
  Boxes,
  CheckCircle2,
  Database,
  Monitor,
  Server,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Architecture } from "@/content/schemas";
import { cn } from "@/lib/utils";

const KIND_META: Record<
  Architecture["layers"][number]["nodes"][number]["kind"],
  { Icon: LucideIcon; label: string; tone: string }
> = {
  client: { Icon: Monitor, label: "Client", tone: "text-cyan" },
  service: { Icon: Server, label: "Service", tone: "text-amber" },
  ai: { Icon: Sparkles, label: "AI", tone: "text-amber" },
  data: { Icon: Database, label: "Data", tone: "text-cyan" },
  security: { Icon: ShieldCheck, label: "Security", tone: "text-[var(--success)]" },
  tooling: { Icon: Wrench, label: "Tooling", tone: "text-muted" },
};

interface ArchitectureDiagramProps {
  architecture: Architecture;
  /** Quality facts shown in a dedicated strip (only when supplied). */
  quality: string[];
}

/**
 * Generic layered architecture renderer driven purely by typed data in
 * `src/content/projects.ts`. Node ids are mapped to labels for the connection
 * list so no visual-only information is exposed.
 */
export function ArchitectureDiagram({ architecture, quality }: ArchitectureDiagramProps) {
  const nodeLabels = new Map<string, string>();
  for (const layer of architecture.layers) {
    for (const node of layer.nodes) nodeLabels.set(node.id, node.label);
  }

  return (
    <div>
      <div className="panel overflow-hidden p-5 sm:p-7" data-draw-scope>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-cyan/40 bg-cyan/10 text-cyan">
              <Boxes aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-[17px] font-semibold tracking-tight">
                System layers
              </h3>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Data-flow overview
              </p>
            </div>
          </div>
          <span className="tag tag-mono">
            {architecture.layers.length} layers · {nodeLabels.size} components
          </span>
        </div>

        <p className="mt-4 max-w-3xl text-[14.5px] leading-relaxed text-muted">
          {architecture.summary}
        </p>

        <ol className="relative mt-6 space-y-2">
          {architecture.layers.map((layer, layerIndex) => (
            <li key={layer.id}>
              <div className="rounded-[14px] border border-border/80 bg-bg/35 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 className="flex items-baseline gap-2.5 font-display text-[15px] font-semibold tracking-tight text-fg">
                    <span className="font-mono text-[10px] font-normal tracking-[0.12em] text-cyan">
                      L{String(layerIndex + 1).padStart(2, "0")}
                    </span>
                    {layer.title}
                  </h4>
                  {layer.caption ? (
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {layer.caption}
                    </span>
                  ) : null}
                </div>

                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {layer.nodes.map((node) => {
                    const meta = KIND_META[node.kind];
                    const Icon = meta.Icon;
                    return (
                      <li
                        key={node.id}
                        className="flex items-start gap-2.5 rounded-[10px] border border-border/70 bg-surface/70 px-3 py-2.5"
                      >
                        <Icon
                          aria-hidden="true"
                          className={cn("mt-0.5 h-4 w-4 shrink-0", meta.tone)}
                        />
                        <div className="min-w-0">
                          <p className="font-display text-[13.5px] font-medium leading-snug text-fg">
                            {node.label}
                            <span className="sr-only"> ({meta.label})</span>
                          </p>
                          {node.detail ? (
                            <p className="mt-0.5 text-[12px] leading-snug text-muted">
                              {node.detail}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {layerIndex < architecture.layers.length - 1 ? (
                <div className="flex items-center justify-center py-1.5" aria-hidden="true">
                  <span className="relative flex h-5 w-5 items-center justify-center">
                    <svg
                      viewBox="0 0 20 28"
                      className="h-7 w-5 overflow-visible"
                      role="presentation"
                    >
                      <path
                        d="M 10 0 V 22"
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="2"
                        strokeDasharray="3 4"
                      />
                    </svg>
                    <ArrowDown className="absolute bottom-0 h-3.5 w-3.5 text-amber" />
                  </span>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        {architecture.infrastructure.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <ServerCog aria-hidden="true" className="h-3.5 w-3.5 text-cyan" />
              Infrastructure
            </span>
            {architecture.infrastructure.map((item) => (
              <span key={item} className="tag tag-mono">
                {item}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="panel p-5 sm:p-6">
          <h3 className="font-display text-[17px] font-semibold tracking-tight">
            Connections
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            How the components talk to each other, listed as text for clarity.
          </p>
          <ul className="mt-4 space-y-2">
            {architecture.edges.map((edge, index) => (
              <li
                key={`${edge.from}-${edge.to}-${index}`}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border border-border/60 bg-bg/30 px-3 py-2 text-[12.5px] leading-relaxed"
              >
                <span className="inline-flex flex-wrap items-center gap-1.5 font-medium text-fg">
                  <span>{nodeLabels.get(edge.from) ?? edge.from}</span>
                  <span aria-hidden="true" className="text-amber">
                    →
                  </span>
                  <span className="sr-only">to</span>
                  <span>{nodeLabels.get(edge.to) ?? edge.to}</span>
                </span>
                {edge.label ? (
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                    · {edge.label}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        {quality.length > 0 ? (
          <div className="panel p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold tracking-tight">
              Engineering quality
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Practices confirmed for this build.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {quality.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--success)_40%,transparent)] bg-[color-mix(in_srgb,var(--success)_8%,transparent)] px-3 py-1.5 text-[13px] text-fg"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[var(--success)]"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="panel p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold tracking-tight">
              Engineering quality
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
              No additional engineering-quality details have been supplied for
              this project yet, so none are claimed here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

