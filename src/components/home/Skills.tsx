import {
  mappedSkillCount,
  routingDestinations,
  skillApplications,
  skillLanes,
  skills,
} from "@/content/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkillsMap } from "./SkillsMap";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="section">
      <div className="container-page">
        <SectionHeading
          id="skills-heading"
          eyebrow="Skills · 03"
          title="A routing map of what I work with, and where each skill is actually applied."
          description="Skills are grouped into six lanes. Select any skill to trace it to the TCS role or a project where the portfolio confirms it is used. Unmapped skills are labelled honestly rather than padded with proficiency bars."
        />

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          {mappedSkillCount} of {skills.length} skills mapped to a listed project or
          role
        </p>

        <SkillsMap
          lanes={skillLanes}
          skills={skills}
          applications={skillApplications}
          destinations={routingDestinations}
        />
      </div>
    </section>
  );
}
