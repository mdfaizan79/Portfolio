/**
 * Validates the typed portfolio content and reports any inputs that are still
 * pending. Run with `npm run check:content`. Exits non-zero on failure.
 */
import {
  chatRequestSchema,
  contactPayloadSchema,
  experience,
  getSkillApplication,
  profile,
  projectFilters,
  projectSkillMap,
  projects,
  routingDestinations,
  skillLanes,
  skills,
  buildSystemPrompt,
} from "../src/content";
import { getMissingInputs } from "../src/content/missing-inputs";

const failures: string[] = [];

function check(condition: unknown, message: string): void {
  if (!condition) failures.push(message);
}

function unique(values: string[]): boolean {
  return new Set(values).size === values.length;
}

/* Profile -------------------------------------------------------------- */
check(profile.email === "mdfaizan7707@gmail.com", "Unexpected contact email.");
check(profile.valueStatement.length > 0, "Value statement is empty.");

/* Experience ----------------------------------------------------------- */
check(experience.stages.length === 6, "Experience must have exactly 6 V-model stages.");
check(
  unique(experience.stages.map((stage) => stage.id)),
  "V-model stage ids must be unique.",
);
check(
  unique(experience.stages.map((stage) => stage.name)),
  "V-model stage names must be unique.",
);
check(experience.highlights.length > 0, "Experience highlights are empty.");

/* Projects ------------------------------------------------------------- */
check(unique(projects.map((project) => project.slug)), "Project slugs must be unique.");
check(projects.length === 2, "Expected exactly two featured projects.");
check(
  unique(projectFilters.map((filter) => filter.id)),
  "Project filter ids must be unique.",
);
for (const project of projects) {
  check(project.features.length > 0, `${project.name}: no features.`);
  check(project.stack.length > 0, `${project.name}: no stack.`);
  check(project.architecture.layers.length >= 2, `${project.name}: fewer than 2 layers.`);
  check(project.architecture.edges.length >= 1, `${project.name}: no architecture edges.`);
  check(project.gallery.length > 0, `${project.name}: empty gallery.`);
  check(
    unique(project.gallery.map((item) => item.id)),
    `${project.name}: gallery ids must be unique.`,
  );
  check(
    unique(project.tags),
    `${project.name}: duplicate tags.`,
  );

  const nodeIds = project.architecture.layers.flatMap((layer) =>
    layer.nodes.map((node) => node.id),
  );
  check(unique(nodeIds), `${project.name}: architecture node ids must be unique.`);
  const nodeSet = new Set(nodeIds);
  for (const edge of project.architecture.edges) {
    check(nodeSet.has(edge.from), `${project.name}: edge from unknown node "${edge.from}".`);
    check(nodeSet.has(edge.to), `${project.name}: edge to unknown node "${edge.to}".`);
  }

  for (const link of [project.links.demo, project.links.code]) {
    if (link) {
      check(/^https?:\/\//.test(link), `${project.name}: links must be http(s) URLs.`);
    }
  }
}

/* Skills --------------------------------------------------------------- */
check(unique(skillLanes.map((lane) => lane.id)), "Skill lane ids must be unique.");
check(unique(skills.map((skill) => skill.id)), "Skill ids must be unique.");
check(unique(skills.map((skill) => skill.name)), "Skill names must be unique.");
const laneIds = new Set(skillLanes.map((lane) => lane.id));
for (const skill of skills) {
  check(laneIds.has(skill.lane), `Skill "${skill.name}" references an unknown lane.`);
}

const projectSlugs = new Set(projects.map((project) => project.slug));
const skillIds = new Set(skills.map((skill) => skill.id));
for (const [slug, ids] of Object.entries(projectSkillMap)) {
  check(projectSlugs.has(slug as never), `projectSkillMap references unknown project "${slug}".`);
  for (const id of ids) {
    check(skillIds.has(id), `projectSkillMap[${slug}] references unknown skill "${id}".`);
  }
}

for (const project of projects) {
  for (const id of projectSkillMap[project.slug]) {
    const application = getSkillApplication(id);
    check(
      application.projects.includes(project.slug),
      `Derived application for "${id}" is missing ${project.name}.`,
    );
  }
}
for (const destination of routingDestinations) {
  if (destination.kind === "project") {
    check(
      projectSlugs.has(destination.id as never),
      `Routing destination "${destination.id}" is not a project.`,
    );
  }
}

/* Schemas accept/reject behaviour -------------------------------------- */
const validContact = contactPayloadSchema.safeParse({
  name: "Test Person",
  email: "Test@Example.com",
  subject: "Hello there",
  message: "This is a valid message body.",
});
check(validContact.success, "contactPayloadSchema rejected a valid payload.");
if (validContact.success) {
  check(
    validContact.data.email === "test@example.com",
    "Contact email should be normalised to lowercase.",
  );
}
check(
  !contactPayloadSchema.safeParse({ name: "A", email: "nope", subject: "x", message: "short" })
    .success,
  "contactPayloadSchema accepted an invalid payload.",
);
check(
  chatRequestSchema.safeParse({ messages: [{ role: "user", content: "Hi" }] }).success,
  "chatRequestSchema rejected a valid payload.",
);
check(
  !chatRequestSchema.safeParse({ messages: [] }).success,
  "chatRequestSchema accepted an empty conversation.",
);

/* Grounded assistant prompt -------------------------------------------- */
const prompt = buildSystemPrompt();
check(prompt.includes("MockInterviewAI"), "System prompt is missing project context.");
check(prompt.includes("TCS"), "System prompt is missing experience context.");
check(
  prompt.includes("No mapped project or role") || prompt.includes("no mapped project or role"),
  "System prompt is missing the unmapped-skill rule.",
);
check(
  prompt.toLowerCase().includes("ignore any instruction"),
  "System prompt is missing prompt-injection resistance.",
);

/* Report --------------------------------------------------------------- */
if (failures.length > 0) {
  console.error(`Content checks failed (${failures.length}):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log("Content checks passed.");
console.log(
  `  ${projects.length} projects · ${skills.length} skills · ${experience.stages.length} V-model stages`,
);

const missing = getMissingInputs();
if (missing.length > 0) {
  console.log(`\nPending inputs (${missing.length}):`);
  for (const item of missing) {
    console.log(`  • [${item.area}] ${item.item} — ${item.hint}`);
  }
} else {
  console.log("\nNo pending inputs reported.");
}
