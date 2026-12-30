import { Suspense } from "react";
import type { ProjectFilterId } from "@/content/projects";
import { projects } from "@/content/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GithubRepos, GithubReposSkeleton } from "./GithubRepos";
import { ProjectsExplorer } from "./ProjectsExplorer";

interface ProjectsProps {
  initialFilter?: ProjectFilterId;
}

export function Projects({ initialFilter = "all" }: ProjectsProps) {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="section">
      <div className="container-page">
        <SectionHeading
          id="projects-heading"
          eyebrow="Projects · 02"
          title="Selected builds, from AI interview practice to healthcare scheduling."
          description="Two full-stack applications with real architecture behind them: one for automated interview practice, one for appointment booking and patient records. Case studies cover what each one does and how it is put together."
        />

        <ProjectsExplorer projects={projects} initialFilter={initialFilter} />

        <Suspense fallback={<GithubReposSkeleton />}>
          <GithubRepos />
        </Suspense>
      </div>
    </section>
  );
}
