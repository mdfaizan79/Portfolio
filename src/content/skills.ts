import {
  skillApplicationSchema,
  skillLaneSchema,
  skillSchema,
  type ProjectSlug,
  type Skill,
  type SkillApplication,
  type SkillLane,
} from "./schemas";

export const skillLanes: SkillLane[] = skillLaneSchema.array().parse([
  {
    id: "languages",
    label: "Languages",
    description: "Core programming languages used across embedded and web work.",
  },
  {
    id: "ai-llm",
    label: "AI & LLM",
    description: "Building with large language models, retrieval, and agents.",
  },
  {
    id: "web-apis",
    label: "Web & APIs",
    description: "Front-end, back-end, and data stores for full-stack products.",
  },
  {
    id: "data-cloud",
    label: "Data & Cloud/Tools",
    description: "Cloud, containers, version control, and API tooling.",
  },
  {
    id: "foundations",
    label: "Foundations",
    description: "Computer science fundamentals behind the code.",
  },
  {
    id: "avionics",
    label: "Avionics & Safety",
    description:
      "Safety-critical embedded practice from FADEC control-system work at TCS.",
  },
]);

const rawSkills = [
  // Languages
  { id: "c", name: "C", lane: "languages" },
  { id: "cpp", name: "C++", lane: "languages" },
  { id: "python", name: "Python", lane: "languages" },
  { id: "javascript", name: "JavaScript", lane: "languages" },
  { id: "sql", name: "SQL", lane: "languages" },
  { id: "assembly", name: "Assembly", lane: "languages" },
  // AI & LLM
  { id: "llm-integration", name: "LLM integration", lane: "ai-llm" },
  { id: "prompt-engineering", name: "Prompt engineering", lane: "ai-llm" },
  { id: "rag", name: "RAG", lane: "ai-llm" },
  { id: "ai-agents", name: "AI agents", lane: "ai-llm" },
  { id: "langgraph", name: "LangGraph", lane: "ai-llm" },
  { id: "mcp", name: "MCP", lane: "ai-llm" },
  { id: "gemini", name: "Gemini", lane: "ai-llm" },
  { id: "openai", name: "OpenAI", lane: "ai-llm" },
  // Web & APIs
  { id: "node", name: "Node.js", lane: "web-apis" },
  { id: "express", name: "Express", lane: "web-apis" },
  { id: "fastapi", name: "FastAPI", lane: "web-apis" },
  { id: "rest", name: "REST", lane: "web-apis" },
  { id: "websockets", name: "WebSockets", lane: "web-apis" },
  { id: "html5", name: "HTML5", lane: "web-apis" },
  { id: "css3", name: "CSS3", lane: "web-apis" },
  { id: "react", name: "React", lane: "web-apis" },
  { id: "nextjs", name: "Next.js", lane: "web-apis" },
  { id: "tailwind", name: "Tailwind CSS", lane: "web-apis" },
  { id: "mongodb", name: "MongoDB", lane: "web-apis" },
  { id: "mysql", name: "MySQL", lane: "web-apis" },
  { id: "postgresql", name: "PostgreSQL", lane: "web-apis" },
  { id: "qdrant", name: "Qdrant", lane: "web-apis" },
  // Data, Cloud & Tools
  { id: "aws", name: "AWS", lane: "data-cloud" },
  { id: "docker", name: "Docker", lane: "data-cloud" },
  { id: "git", name: "Git", lane: "data-cloud" },
  { id: "github", name: "GitHub", lane: "data-cloud" },
  { id: "postman", name: "Postman", lane: "data-cloud" },
  // Foundations
  { id: "dsa", name: "DSA", lane: "foundations" },
  { id: "oop", name: "OOP", lane: "foundations" },
  { id: "system-design", name: "System Design", lane: "foundations" },
  // Avionics & Safety (all mapped to the TCS role)
  { id: "fadec", name: "FADEC control systems", lane: "avionics" },
  { id: "model-based-development", name: "Model-based development", lane: "avionics" },
  { id: "matlab", name: "MATLAB", lane: "avionics" },
  { id: "simulink", name: "Simulink", lane: "avionics" },
  { id: "embedded-coder", name: "Embedded Coder", lane: "avionics" },
  { id: "c-code-generation", name: "C code generation", lane: "avionics" },
  { id: "mil", name: "MIL", lane: "avionics" },
  { id: "pil", name: "PIL", lane: "avionics" },
  { id: "mcdc", name: "MC/DC coverage", lane: "avionics" },
  { id: "polyspace", name: "Polyspace", lane: "avionics" },
  { id: "do-178c", name: "DO-178C Level A", lane: "avionics" },
  { id: "misra-c", name: "MISRA C", lane: "avionics" },
  { id: "requirement-analysis", name: "Requirement analysis", lane: "avionics" },
  { id: "embedded-software-design", name: "Embedded software design", lane: "avionics" },
] satisfies Skill[];

export const skills: Skill[] = skillSchema.array().parse(rawSkills);

/** Skill-to-destination mappings for the portfolio projects. */
export const projectSkillMap: Record<ProjectSlug, string[]> = {
  mockinterviewai: ["react", "tailwind", "node", "express", "mongodb", "gemini", "docker"],
  "family-care": ["react", "tailwind", "node", "mongodb", "rest"],
};

/** Avionics skills trace to the TCS role. No other lane is mapped to it. */
const roleSkillIds = new Set(
  skills.filter((skill) => skill.lane === "avionics").map((skill) => skill.id),
);

function buildApplications(): Record<string, SkillApplication> {
  const map: Record<string, SkillApplication> = {};
  for (const skill of skills) {
    const projectSlugs = (
      Object.keys(projectSkillMap) as ProjectSlug[]
    ).filter((slug) => projectSkillMap[slug].includes(skill.id));
    map[skill.id] = skillApplicationSchema.parse({
      skillId: skill.id,
      projects: projectSlugs,
      role: roleSkillIds.has(skill.id),
    });
  }
  return map;
}

export const skillApplications: Record<string, SkillApplication> = buildApplications();

export function getSkillApplication(skillId: string): SkillApplication {
  return (
    skillApplications[skillId] ?? {
      skillId,
      projects: [],
      role: false,
    }
  );
}

export function getSkillById(skillId: string): Skill | undefined {
  return skills.find((skill) => skill.id === skillId);
}

export function getSkillsByLane(lane: Skill["lane"]): Skill[] {
  return skills.filter((skill) => skill.lane === lane);
}

export function isMappedSkill(skillId: string): boolean {
  const application = getSkillApplication(skillId);
  return application.projects.length > 0 || application.role;
}

export const mappedSkillCount = Object.values(skillApplications).filter(
  (application) => application.projects.length > 0 || application.role,
).length;

/** Destinations shown in the routing panel of the skills map. */
export const routingDestinations = [
  {
    id: "tcs",
    kind: "role",
    label: "TCS — Software Engineer",
    caption: "FADEC control systems · Bengaluru",
    href: "/#experience",
  },
  {
    id: "mockinterviewai",
    kind: "project",
    label: "MockInterviewAI",
    caption: "AI interview platform",
    href: "/projects/mockinterviewai",
  },
  {
    id: "family-care",
    kind: "project",
    label: "Family Care",
    caption: "Healthcare web app",
    href: "/projects/family-care",
  },
] as const;

export type RoutingDestinationId = (typeof routingDestinations)[number]["id"];
