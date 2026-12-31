"use client";

import { useCallback, useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Layers, Sparkles } from "lucide-react";
import type { Project } from "@/content/schemas";
import { projectFilters, type ProjectFilterId } from "@/content/projects";
import { EASE_SIGNAL } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ProjectTilt } from "./ProjectTilt";
import { ProjectVisual } from "./ProjectVisual";

interface ProjectsExplorerProps {
  projects: Project[];
  initialFilter: ProjectFilterId;
}

const FILTER_IDS = new Set<string>(projectFilters.map((item) => item.id));

function matchesFilter(project: Project, filter: ProjectFilterId): boolean {
  return filter === "all" || project.tags.includes(filter);
}

function filterLabel(id: Project["tags"][number]): string {
  return projectFilters.find((item) => item.id === id)?.label ?? id;
}

function readFilterFromLocation(): ProjectFilterId {
  const value = new URLSearchParams(window.location.search).get("filter");
  return value && FILTER_IDS.has(value) ? (value as ProjectFilterId) : "all";
}

function syncFilterToUrl(filter: ProjectFilterId): void {
  const url = new URL(window.location.href);
  if (filter === "all") url.searchParams.delete("filter");
  else url.searchParams.set("filter", filter);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, "", next);
  }
}

export function ProjectsExplorer({ projects, initialFilter }: ProjectsExplorerProps) {
  const [filter, setFilter] = useState<ProjectFilterId>(initialFilter);
  const [propFilter, setPropFilter] = useState<ProjectFilterId>(initialFilter);
  const reduceMotion = useReducedMotion();
  const countRef = useRef<HTMLParagraphElement>(null);

  // If the server-rendered prop changes (e.g. navigation), adopt it.
  if (propFilter !== initialFilter) {
    setPropFilter(initialFilter);
    setFilter(initialFilter);
  }

  const filtered = useMemo(
    () => projects.filter((project) => matchesFilter(project, filter)),
    [projects, filter],
  );

  const applyFilter = useCallback(
    (next: ProjectFilterId, options?: { syncUrl?: boolean; announce?: boolean }) => {
      setFilter(next);
      if (options?.syncUrl !== false) syncFilterToUrl(next);
      if (options?.announce !== false && countRef.current) {
        // Force screen readers to re-announce even when the number is unchanged.
        countRef.current.textContent = "";
        window.requestAnimationFrame(() => {
          if (countRef.current) {
            const count = projects.filter((project) => matchesFilter(project, next)).length;
            countRef.current.textContent = `Showing ${count} of ${projects.length} projects`;
          }
        });
      }
    },
    [projects],
  );

  // Keep the view in sync with browser back/forward and external URL edits.
  useEffect(() => {
    const onPopState = () => applyFilter(readFilterFromLocation(), { syncUrl: false, announce: false });
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyFilter]);

  return (
    <div>
      <div className="mt-8 flex flex-col gap-4 border-y border-border/60 py-4 sm:flex-row sm:items-center sm:justify-between">
        <LayoutGroup id="project-filters">
          <div
            role="group"
            aria-label="Filter projects"
            className="flex flex-wrap items-center gap-1.5"
          >
            {projectFilters.map((item) => {
              const active = filter === item.id;
              const count = projects.filter((project) => matchesFilter(project, item.id)).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyFilter(item.id)}
                  className={cn(
                    "relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-150 ease-signal",
                    active ? "text-on-amber" : "text-muted hover:text-fg",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="project-filter-active"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-amber"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }
                      }
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border border-border/70 bg-surface/40"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  <span
                    className={cn(
                      "relative z-10 font-mono text-[10px] tabular",
                      active ? "text-on-amber" : "text-muted",
                    )}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <p
          ref={countRef}
          aria-live="polite"
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
        >
          Showing {filtered.length} of {projects.length} projects
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-8 lg:gap-10">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((project, index) => {
            const contentFirst = index % 2 === 1;
            return (
              <motion.article
                key={project.slug}
                layout
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
                transition={{
                  layout: {
                    duration: reduceMotion ? 0.01 : 0.45,
                    ease: EASE_SIGNAL,
                  },
                  duration: reduceMotion ? 0.01 : 0.35,
                  ease: EASE_SIGNAL,
                }}
                aria-labelledby={`project-${project.slug}-title`}
                className="panel overflow-hidden p-4 sm:p-6 lg:p-8"
              >
                <div className="grid items-center gap-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
                  {/* Visual */}
                  <div className={cn("min-w-0", contentFirst && "lg:order-2")}>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="group block rounded-[16px]"
                    >
                      <span className="sr-only">
                        Read the {project.name} case study
                      </span>
                      <div aria-hidden="true">
                        <ViewTransition
                          name={`project-visual-${project.slug}`}
                          share="morph"
                          default="none"
                        >
                          <ProjectTilt>
                            <div className="overflow-hidden rounded-[16px] border border-transparent transition-[border-color,box-shadow] duration-250 ease-signal group-hover:border-amber/50 group-hover:shadow-[0_22px_60px_-30px_var(--amber)] group-focus-visible:border-amber">
                              <ProjectVisual project={project} variant="card" className="border-0" />
                            </div>
                          </ProjectTilt>
                        </ViewTransition>
                      </div>
                    </Link>
                  </div>

                  {/* Content */}
                  <div className={cn("min-w-0 px-1 pb-1 sm:px-0", contentFirst && "lg:order-1")}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                        Project {String(index + 1).padStart(2, "0")} /{" "}
                        {String(projects.length).padStart(2, "0")}
                      </span>
                      <span aria-hidden="true" className="h-px w-7 bg-border" />
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-amber">
                        <Sparkles aria-hidden="true" className="h-3 w-3" />
                        {project.kicker}
                      </span>
                    </div>

                    <h3
                      id={`project-${project.slug}-title`}
                      className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.03em]"
                    >
                      {project.name}
                    </h3>
                    <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-fg/90 sm:text-[17px]">
                      {project.tagline}
                    </p>
                    <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
                      {project.summary}
                    </p>

                    <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${project.name} stack`}>
                      {project.stack.map((item) => (
                        <li key={item} className="tag tag-mono">
                          {item}
                        </li>
                      ))}
                    </ul>

                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Categories">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-[4px] border border-border/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                        >
                          <Layers aria-hidden="true" className="h-3 w-3" />
                          {filterLabel(tag)}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="btn btn-primary"
                      >
                        Read case study
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>

                      {project.links.demo ? (
                        <a
                          href={project.links.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                        >
                          Live demo
                          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                        </a>
                      ) : (
                        <span
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-dashed border-border px-3 text-[13px] text-muted"
                          title="Live demo URL pending"
                        >
                          Live demo
                          <span className="tag tag-mono">pending</span>
                        </span>
                      )}

                      {project.links.code ? (
                        <a
                          href={project.links.code}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost"
                        >
                          Source code
                          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                        </a>
                      ) : (
                        <span
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-dashed border-transparent px-2 text-[13px] text-muted"
                          title="Source code URL pending"
                        >
                          Source code
                          <span className="tag tag-mono">pending</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 ? (
          <div className="panel px-6 py-10 text-center">
            <p className="font-display text-lg font-medium">No projects match this filter yet.</p>
            <p className="mt-1.5 text-sm text-muted">
              Choose another filter to see all work.
            </p>
            <button
              type="button"
              onClick={() => applyFilter("all")}
              className="btn btn-secondary mt-5"
            >
              Show all projects
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
