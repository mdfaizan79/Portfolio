import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Mail,
  MessageSquare,
} from "lucide-react";
import {
  getProject,
  profile,
  projectFilters,
  projects,
  projectSlugs,
} from "@/content";
import { ArchitectureDiagram } from "@/components/projects/ArchitectureDiagram";
import { GalleryLightbox } from "@/components/projects/GalleryLightbox";
import { ProjectTilt } from "@/components/projects/ProjectTilt";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { SectionLink } from "@/components/layout/SectionLink";
import { ButtonAnchor } from "@/components/ui/Button";
import { creativeWorkJsonLd } from "@/lib/jsonld";
import { serializeJsonLd } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };

  const canonical = `/projects/${project.slug}`;
  return {
    title: `${project.name} — Case study`,
    description: project.tagline,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${project.name} — Case study · MD Faizan`,
      description: project.tagline,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — Case study · MD Faizan`,
      description: project.tagline,
    },
  };
}

function tagLabel(tag: string): string {
  return projectFilters.find((item) => item.id === tag)?.label ?? tag;
}

function PendingDetail({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-control/60 bg-bg/25 p-4 sm:p-5">
      <span className="tag tag-mono">Detail pending</span>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((item) => item.slug === project.slug);
  const previous = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined;
  const { narrative, links, gallery, architecture, quality } = project;

  return (
    <>
      <main id="main-content" className="relative z-10">
        {/* Hero */}
        <section
          aria-labelledby="case-study-title"
          className="relative overflow-hidden pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-36"
        >
          <div className="container-page">
            <nav aria-label="Breadcrumb" className="mb-7">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted">
                <li>
                  <Link href="/" className="link-underline inline-flex min-h-11 min-w-11 items-center justify-center">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li>
                  <SectionLink
                    sectionId="projects"
                    className="link-underline inline-flex min-h-11 min-w-11 items-center justify-center"
                  >
                    Projects
                  </SectionLink>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="inline-flex min-h-11 items-center text-fg">
                  {project.name}
                </li>
              </ol>
            </nav>

            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-12">
              <div className="min-w-0">
                <span className="eyebrow">Case study · {project.kicker}</span>
                <h1
                  id="case-study-title"
                  className="mt-4 font-display text-[clamp(2.9rem,7vw,4.75rem)] font-semibold leading-[0.94] tracking-[-0.04em]"
                >
                  {project.name}
                </h1>
                <p className="mt-5 max-w-[36rem] font-display text-[clamp(1.2rem,2.2vw,1.6rem)] font-medium leading-[1.28] tracking-[-0.015em] text-fg">
                  {project.tagline}
                </p>
                <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted">
                  {project.summary}
                </p>

                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {project.stack.map((item) => (
                    <li key={item} className="tag tag-mono">
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-2.5">
                  {links.demo ? (
                    <a
                      href={links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Live demo
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  ) : (
                    <span
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-dashed border-control/60 px-3.5 text-[13.5px] text-muted"
                      title="Live demo URL pending"
                    >
                      Live demo
                      <span className="tag tag-mono">pending</span>
                    </span>
                  )}

                  {links.code ? (
                    <a
                      href={links.code}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      Source code
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  ) : (
                    <span
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-dashed border-control/60 px-3.5 text-[13.5px] text-muted"
                      title="Source code URL pending"
                    >
                      Source code
                      <span className="tag tag-mono">pending</span>
                    </span>
                  )}

                  <Link
                    href="/#projects"
                    className="link-underline inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-fg"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    All projects
                  </Link>
                </div>
              </div>

              <div className="min-w-0">
                <ViewTransition
                  name={`project-visual-${project.slug}`}
                  share="morph"
                  default="none"
                >
                  <ProjectTilt>
                    <ProjectVisual project={project} variant="hero" />
                  </ProjectTilt>
                </ViewTransition>
              </div>
            </div>
          </div>
        </section>

        {/* Body */}
        <div className="container-page pb-16 lg:pb-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
            <div className="min-w-0 space-y-14 lg:space-y-20">
              {/* Overview */}
              <section id="overview" aria-labelledby="overview-heading">
                <span className="eyebrow">01 · Overview</span>
                <h2 id="overview-heading" className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]">
                  What {project.name} is
                </h2>
                <p className="mt-4 max-w-[68ch] text-[16px] leading-[1.75] text-fg/90 sm:text-[17px]">
                  {project.overview}
                </p>
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Project categories">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="inline-flex items-center rounded-[4px] border border-border/70 bg-surface/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                    >
                      {tagLabel(tag)}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Problem + Role */}
              <section aria-labelledby="context-heading">
                <span className="eyebrow">02 · Context</span>
                <h2 id="context-heading" className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]">
                  Problem and my role
                </h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div>
                    <h3 className="font-display text-[19px] font-semibold tracking-tight">
                      Problem
                    </h3>
                    {narrative.problem ? (
                      <p className="mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-muted">
                        {narrative.problem}
                      </p>
                    ) : (
                      <div className="mt-3">
                        <PendingDetail>
                          A written problem statement for {project.name} hasn&apos;t
                          been published yet. For the background behind the
                          build, email{" "}
                          <a href={`mailto:${profile.email}`} className="link-accent">
                            {profile.email}
                          </a>
                          .
                        </PendingDetail>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-[19px] font-semibold tracking-tight">
                      My role
                    </h3>
                    {narrative.role ? (
                      <p className="mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-muted">
                        {narrative.role}
                      </p>
                    ) : (
                      <div className="mt-3">
                        <PendingDetail>
                          A written note on Faizan&apos;s specific role in{" "}
                          {project.name} hasn&apos;t been published yet. Email{" "}
                          <a href={`mailto:${profile.email}`} className="link-accent">
                            {profile.email}
                          </a>{" "}
                          if you&apos;d like to know more.
                        </PendingDetail>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Architecture */}
              <section id="architecture" aria-labelledby="architecture-heading">
                <span className="eyebrow">03 · Architecture</span>
                <h2
                  id="architecture-heading"
                  className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]"
                >
                  How it&apos;s put together
                </h2>
                <p className="body-copy mt-3">
                  The layered view below is generated from typed architecture
                  data: components, the connections between them, and the
                  quality practices that have been confirmed for this project.
                </p>
                <div className="mt-6">
                  <ArchitectureDiagram architecture={architecture} quality={quality} />
                </div>
              </section>

              {/* Key features */}
              <section id="features" aria-labelledby="features-heading">
                <span className="eyebrow">04 · Key features</span>
                <h2
                  id="features-heading"
                  className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]"
                >
                  What it does
                </h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {project.features.map((feature, featureIndex) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 rounded-[12px] border border-border/70 bg-surface/45 px-4 py-3.5"
                    >
                      <span className="mt-0.5 font-mono text-[11px] tabular text-cyan">
                        {String(featureIndex + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[14.5px] leading-relaxed text-fg">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Challenges + Decisions */}
              <section aria-labelledby="decisions-heading">
                <span className="eyebrow">05 · Challenges &amp; decisions</span>
                <h2
                  id="decisions-heading"
                  className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]"
                >
                  What was hard, and what I chose
                </h2>

                <div className="mt-6 grid gap-5 lg:grid-cols-2">
                  <div>
                    <h3 className="font-display text-[19px] font-semibold tracking-tight">
                      Challenges
                    </h3>
                    {narrative.challenges && narrative.challenges.length > 0 ? (
                      <ul className="mt-3 space-y-2.5">
                        {narrative.challenges.map((challenge) => (
                          <li
                            key={challenge}
                            className="flex items-start gap-2.5 text-[15px] leading-relaxed text-muted"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-amber"
                            />
                            <span>{challenge}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-3">
                        <PendingDetail>
                          A written list of challenges for {project.name} hasn&apos;t
                          been published yet.
                        </PendingDetail>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-[19px] font-semibold tracking-tight">
                      Decisions
                    </h3>
                    {narrative.decisions && narrative.decisions.length > 0 ? (
                      <dl className="mt-3 space-y-3">
                        {narrative.decisions.map((decision) => (
                          <div
                            key={decision.decision}
                            className="rounded-[12px] border border-border/70 bg-surface/45 px-4 py-3.5"
                          >
                            <dt className="font-display text-[15px] font-medium tracking-tight text-fg">
                              {decision.decision}
                            </dt>
                            <dd className="mt-1 text-[14px] leading-relaxed text-muted">
                              {decision.rationale}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <div className="mt-3">
                        <PendingDetail>
                          A written list of trade-offs and decisions for{" "}
                          {project.name} hasn&apos;t been published yet.
                        </PendingDetail>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Gallery */}
              <section id="gallery" aria-labelledby="gallery-heading">
                <span className="eyebrow">06 · Gallery</span>
                <h2
                  id="gallery-heading"
                  className="h2-display mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)]"
                >
                  Screens and details
                </h2>
                <p className="body-copy mt-3">
                  Open any tile to view it larger, step through the set, and
                  zoom. Tiles marked <span className="tag tag-mono">pending</span>{" "}
                  are labelled illustrative placeholders until real screenshots
                  are supplied.
                </p>
                <div className="mt-6">
                  <GalleryLightbox
                    items={gallery}
                    projectName={project.name}
                    projectKicker={project.kicker}
                  />
                </div>
              </section>
            </div>

            {/* On this page rail */}
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-4">
                <nav
                  aria-label="On this page"
                  className="panel p-4"
                >
                  <p className="mono-label text-[10px] text-cyan">On this page</p>
                  <ul className="mt-3 space-y-0.5">
                    {[
                      { id: "overview", label: "Overview" },
                      { id: "architecture", label: "Architecture" },
                      { id: "features", label: "Key features" },
                      { id: "gallery", label: "Gallery" },
                    ].map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="flex min-h-10 items-center gap-2 rounded-[8px] px-2 text-[13.5px] text-muted transition-colors duration-150 ease-signal hover:bg-surface-2 hover:text-amber"
                        >
                          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-border" />
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="panel p-4">
                  <p className="mono-label text-[10px] text-cyan">Stack</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li key={item} className="tag tag-mono">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>

          {/* Previous / next */}
          <nav
            aria-label="More case studies"
            className="mt-14 grid gap-3 border-t border-border/60 pt-8 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={`/projects/${previous.slug}`}
                className="group panel flex items-center gap-4 p-5 transition-[border-color,transform] duration-250 ease-signal hover:-translate-y-0.5 hover:border-amber/60"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-muted transition-[transform,color] duration-250 ease-signal group-hover:-translate-x-0.5 group-hover:text-amber"
                />
                <span className="min-w-0">
                  <span className="mono-label block text-[10px]">Previous case study</span>
                  <span className="mt-1 block truncate font-display text-lg font-semibold tracking-tight text-fg group-hover:text-amber">
                    {previous.name}
                  </span>
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" aria-hidden="true" />
            )}

            {next ? (
              <Link
                href={`/projects/${next.slug}`}
                className="group panel flex items-center justify-end gap-4 p-5 text-right transition-[border-color,transform] duration-250 ease-signal hover:-translate-y-0.5 hover:border-amber/60"
              >
                <span className="min-w-0">
                  <span className="mono-label block text-[10px]">Next case study</span>
                  <span className="mt-1 block truncate font-display text-lg font-semibold tracking-tight text-fg group-hover:text-amber">
                    {next.name}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-muted transition-[transform,color] duration-250 ease-signal group-hover:translate-x-0.5 group-hover:text-amber"
                />
              </Link>
            ) : null}
          </nav>

          {/* Contact CTA */}
          <section
            aria-labelledby="case-cta-heading"
            className="panel relative mt-10 overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_100%_0%,var(--glow-cyan),transparent_65%),radial-gradient(50%_70%_at_0%_100%,var(--glow-amber),transparent_65%)]"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Get in touch</span>
                <h2
                  id="case-cta-heading"
                  className="h2-display mt-3 text-[clamp(1.6rem,2.6vw,2.15rem)]"
                >
                  Want to dig into {project.name} or talk shop?
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  Send a message through the contact form or email directly —
                  happy to walk through the architecture, the tooling, or where
                  it could go next.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <SectionLink sectionId="contact" className="btn btn-primary">
                  <MessageSquare aria-hidden="true" className="h-4 w-4" />
                  Contact me
                </SectionLink>
                <ButtonAnchor href={`mailto:${profile.email}`} variant="secondary">
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  Email
                </ButtonAnchor>
              </div>
            </div>
          </section>
        </div>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(creativeWorkJsonLd(project)),
        }}
      />
    </>
  );
}
