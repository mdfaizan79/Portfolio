import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*  Shared                                                                     */
/* -------------------------------------------------------------------------- */

export const projectSlugSchema = z.enum(["mockinterviewai", "family-care"]);
export type ProjectSlug = z.infer<typeof projectSlugSchema>;

export const projectFilterSchema = z.enum(["ai", "fullstack", "healthcare"]);
export type ProjectFilter = z.infer<typeof projectFilterSchema>;

const nullableUrl = z.url().nullable();
const nonEmpty = z.string().trim().min(1);
const nonEmptyList = z.array(nonEmpty).min(1);

/* -------------------------------------------------------------------------- */
/*  Profile                                                                    */
/* -------------------------------------------------------------------------- */

export const socialLinksSchema = z.object({
  linkedin: nullableUrl,
  github: nullableUrl,
});

export const profileSchema = z.object({
  name: nonEmpty,
  role: nonEmpty,
  valueStatement: nonEmpty,
  summary: nonEmpty,
  location: nonEmpty,
  email: z.email(),
  currentRole: nonEmpty,
  socials: socialLinksSchema,
  /** Relative path (e.g. /resume.pdf) or absolute URL. Null = pending. */
  resumeUrl: z.string().trim().min(1).nullable(),
  /** Portrait used on the Contact identity card. Null = monogram placeholder. */
  portrait: z
    .object({
      src: nonEmpty,
      alt: nonEmpty,
      width: z.number().int().positive().optional(),
      height: z.number().int().positive().optional(),
    })
    .nullable(),
  /** Link to this portfolio's source repository. Null = pending. */
  sourceUrl: nullableUrl,
});

export type Profile = z.infer<typeof profileSchema>;

/* -------------------------------------------------------------------------- */
/*  Experience — interactive V-model                                           */
/* -------------------------------------------------------------------------- */

export const vModelStageSchema = z.object({
  id: z.enum([
    "requirements",
    "design",
    "code-generation",
    "mil",
    "pil",
    "verification",
  ]),
  name: nonEmpty,
  /** Short one-line role of the stage. */
  summary: nonEmpty,
  work: nonEmptyList,
  tools: nonEmptyList,
  output: nonEmpty,
});

export type VModelStage = z.infer<typeof vModelStageSchema>;

export const constraintSchema = z.object({
  label: nonEmpty,
  detail: nonEmpty,
});

export const experienceSchema = z.object({
  id: z.literal("tcs"),
  company: nonEmpty,
  role: nonEmpty,
  location: nonEmpty,
  start: nonEmpty,
  end: z.string().nullable(),
  periodLabel: nonEmpty,
  summary: nonEmpty,
  highlights: nonEmptyList,
  /** The six canonical V-model stages, in left-branch → bottom → right-branch order. */
  stages: z.array(vModelStageSchema).length(6),
  constraints: z.array(constraintSchema).min(1),
  note: nonEmpty,
});

export type Experience = z.infer<typeof experienceSchema>;

/* -------------------------------------------------------------------------- */
/*  Projects                                                                   */
/* -------------------------------------------------------------------------- */

export const architectureNodeKindSchema = z.enum([
  "client",
  "service",
  "ai",
  "data",
  "security",
  "tooling",
]);

export const architectureNodeSchema = z.object({
  id: nonEmpty,
  label: nonEmpty,
  detail: z.string().trim().min(1).nullable(),
  kind: architectureNodeKindSchema,
});

export const architectureLayerSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  caption: z.string().trim().min(1).nullable(),
  nodes: z.array(architectureNodeSchema).min(1),
});

export const architectureEdgeSchema = z.object({
  from: nonEmpty,
  to: nonEmpty,
  label: z.string().trim().min(1).nullable(),
});

export const architectureSchema = z.object({
  summary: nonEmpty,
  layers: z.array(architectureLayerSchema).min(2),
  edges: z.array(architectureEdgeSchema).min(1),
  /** Optional delivery/infrastructure notes shown as a strip under the diagram. */
  infrastructure: z.array(nonEmpty).default([]),
});

export type Architecture = z.infer<typeof architectureSchema>;

export const galleryItemSchema = z.object({
  id: nonEmpty,
  /** Null = screenshot pending; an honest placeholder tile is rendered. */
  src: z.string().trim().min(1).nullable(),
  alt: nonEmpty,
  caption: nonEmpty,
});

export type GalleryItem = z.infer<typeof galleryItemSchema>;

export const galleryItemStatusSchema = z.enum(["awaiting-assets"]);

export const narrativeSchema = z.object({
  /** Null fields render as clean "detail pending" placeholders. */
  problem: z.string().trim().min(1).nullable(),
  role: z.string().trim().min(1).nullable(),
  challenges: z.array(nonEmpty).nullable(),
  decisions: z
    .array(
      z.object({
        decision: nonEmpty,
        rationale: nonEmpty,
      }),
    )
    .nullable(),
});

export type Narrative = z.infer<typeof narrativeSchema>;

export const projectLinksSchema = z.object({
  demo: nullableUrl,
  code: nullableUrl,
});

export const projectSchema = z.object({
  slug: projectSlugSchema,
  name: nonEmpty,
  kicker: nonEmpty,
  tagline: nonEmpty,
  summary: nonEmpty,
  tags: z.array(projectFilterSchema).min(1),
  stack: nonEmptyList,
  features: nonEmptyList,
  quality: z.array(nonEmpty),
  architecture: architectureSchema,
  narrative: narrativeSchema,
  gallery: z.array(galleryItemSchema),
  links: projectLinksSchema,
  /** Keys for the project's visual placeholder, so each project looks distinct. */
  visual: z.enum(["interviews", "care"]),
  /** Short factual overview used on the case study page. */
  overview: nonEmpty,
});

export type Project = z.infer<typeof projectSchema>;

/* -------------------------------------------------------------------------- */
/*  Skills                                                                     */
/* -------------------------------------------------------------------------- */

export const skillLaneIdSchema = z.enum([
  "languages",
  "ai-llm",
  "web-apis",
  "data-cloud",
  "foundations",
  "avionics",
]);

export type SkillLaneId = z.infer<typeof skillLaneIdSchema>;

export const skillLaneSchema = z.object({
  id: skillLaneIdSchema,
  label: nonEmpty,
  description: nonEmpty,
});

export type SkillLane = z.infer<typeof skillLaneSchema>;

export const skillSchema = z.object({
  id: nonEmpty,
  name: nonEmpty,
  lane: skillLaneIdSchema,
});

export type Skill = z.infer<typeof skillSchema>;

/** Applied-in routing record derived from projects + the TCS role. */
export const skillApplicationSchema = z.object({
  skillId: nonEmpty,
  projects: z.array(projectSlugSchema),
  role: z.boolean(),
});

export type SkillApplication = z.infer<typeof skillApplicationSchema>;

/* -------------------------------------------------------------------------- */
/*  Education                                                                  */
/* -------------------------------------------------------------------------- */

export const educationSchema = z.object({
  institution: nonEmpty,
  degree: nonEmpty,
  field: nonEmpty,
  location: nonEmpty,
  start: nonEmpty,
  end: nonEmpty,
  periodLabel: nonEmpty,
  grade: nonEmpty,
  gradeLabel: nonEmpty,
});

export type Education = z.infer<typeof educationSchema>;

/* -------------------------------------------------------------------------- */
/*  Site                                                                       */
/* -------------------------------------------------------------------------- */

export const siteSchema = z.object({
  name: nonEmpty,
  title: nonEmpty,
  description: nonEmpty,
  locale: z.string().min(5),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  /** Canonical origin, no trailing slash. */
  url: z.url(),
});

export type Site = z.infer<typeof siteSchema>;

/* -------------------------------------------------------------------------- */
/*  Chat                                                                       */
/* -------------------------------------------------------------------------- */

export const chatRoleSchema = z.enum(["user", "assistant"]);

export const chatMessageSchema = z.object({
  role: chatRoleSchema,
  content: z.string().trim().min(1).max(2000),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(16),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

/* -------------------------------------------------------------------------- */
/*  Contact                                                                    */
/* -------------------------------------------------------------------------- */

export const contactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email.")
    .pipe(z.email("Enter a valid email address."))
    .transform((value) => value.toLowerCase()),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(120, "Subject must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(4000, "Message must be 4,000 characters or fewer."),
  /** Honeypot field — must stay empty. */
  company: z.string().max(200).optional().default(""),
  /** Client timestamp (ms) when the form was first rendered. */
  startedAt: z.number().int().nonnegative().optional(),
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

/** Field-level errors returned by /api/contact with HTTP 422. */
export type ContactFieldErrors = Partial<
  Record<"name" | "email" | "subject" | "message", string[]>
>;
