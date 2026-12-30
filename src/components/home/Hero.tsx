import { ArrowDown, ArrowRight } from "lucide-react";
import { profile } from "@/content/profile";
import { DownloadResume } from "@/components/layout/DownloadResume";
import { SectionLink } from "@/components/layout/SectionLink";
import { Magnetic } from "@/components/motion/Magnetic";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { HeroSimulation } from "./HeroSimulation";

const FOCUS_TAGS = [
  "FADEC control systems",
  "DO-178C Level A",
  "React + Node.js",
  "Gemini API",
];

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36"
    >
      <div className="container-page">
        <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/55 px-3 py-1.5 text-[12.5px] font-medium text-muted backdrop-blur-sm">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-50 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
                </span>
                Software Engineer at TCS · Bengaluru
              </span>
            </div>

            <p className="eyebrow mt-6">Embedded systems × Full-stack AI</p>

            <h1
              id="hero-heading"
              className="mt-4 font-display text-[clamp(3.4rem,13vw,5.5rem)] font-semibold leading-[0.92] tracking-[-0.045em] text-fg"
            >
              MD{" "}
              <span className="relative inline-block text-amber">
                Faizan
                <span
                  aria-hidden="true"
                  className="absolute -right-2 top-1.5 h-2.5 w-2.5 rounded-full bg-cyan sm:top-2.5 sm:h-3 sm:w-3"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-[34rem] font-display text-[clamp(1.3rem,2.4vw,1.9rem)] font-medium leading-[1.24] tracking-[-0.018em] text-fg">
              I build{" "}
              <span className="text-amber">safety-critical embedded software</span>{" "}
              and <span className="text-cyan">full-stack AI applications</span>.
            </p>

            <p className="body-copy mt-5 max-w-[36rem]">{profile.summary}</p>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
              <Magnetic>
                <SectionLink sectionId="projects" className="btn btn-primary">
                  View projects
                  <ArrowDown aria-hidden="true" className="h-4 w-4" />
                </SectionLink>
              </Magnetic>
              <DownloadResume resumeUrl={profile.resumeUrl} />
              <SectionLink
                sectionId="contact"
                className="link-underline inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-fg"
              >
                Contact me
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </SectionLink>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className="mono-label text-[10px]">Find me</span>
              <SocialLinks
                linkedin={profile.socials.linkedin}
                github={profile.socials.github}
              />
            </div>

            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Focus areas">
              {FOCUS_TAGS.map((tag) => (
                <li key={tag} className="tag">
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:pl-1">
            <HeroSimulation />
          </div>
        </div>
      </div>
    </section>
  );
}
