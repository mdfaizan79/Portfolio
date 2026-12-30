import { profile } from "./profile";
import { projects } from "./projects";
import { site } from "./site";

export interface MissingInput {
  area: string;
  item: string;
  hint: string;
}

/**
 * Reports content, asset, and environment inputs that are still pending.
 * Server-only: it checks which secret environment variables are present.
 */
export function getMissingInputs(): MissingInput[] {
  const missing: MissingInput[] = [];
  const add = (area: string, item: string, hint: string) =>
    missing.push({ area, item, hint });

  if (!profile.socials.linkedin) {
    add("Profile", "LinkedIn URL", "Set `profile.socials.linkedin` in src/content/profile.ts.");
  }
  if (!profile.socials.github) {
    add("Profile", "GitHub profile URL", "Set `profile.socials.github` in src/content/profile.ts.");
  }
  if (!profile.resumeUrl) {
    add("Profile", "Resume PDF", "Add the PDF under public/ and set `profile.resumeUrl`.");
  }
  if (!profile.portrait) {
    add("Profile", "Portrait photo", "Add the image under public/ and set `profile.portrait`.");
  }
  if (!profile.sourceUrl) {
    add(
      "Profile",
      "Portfolio source repository URL",
      "Set `profile.sourceUrl` so the footer source link stops showing a placeholder.",
    );
  }

  for (const project of projects) {
    const { narrative, links, gallery } = project;
    if (!narrative.problem) {
      add(project.name, "Case study — Problem", "Fill `narrative.problem` in src/content/projects.ts.");
    }
    if (!narrative.role) {
      add(project.name, "Case study — My role", "Fill `narrative.role` in src/content/projects.ts.");
    }
    if (!narrative.challenges) {
      add(project.name, "Case study — Challenges", "Fill `narrative.challenges` in src/content/projects.ts.");
    }
    if (!narrative.decisions) {
      add(project.name, "Case study — Decisions", "Fill `narrative.decisions` in src/content/projects.ts.");
    }
    if (!links.demo) {
      add(project.name, "Live demo URL", "Set `links.demo` in src/content/projects.ts.");
    }
    if (!links.code) {
      add(project.name, "Source code URL", "Set `links.code` in src/content/projects.ts.");
    }
    const pendingShots = gallery.filter((item) => !item.src).length;
    if (pendingShots > 0) {
      add(
        project.name,
        `${pendingShots} project screenshot${pendingShots === 1 ? "" : "s"}`,
        "Add images under public/projects/ and set each `gallery[].src`.",
      );
    }
  }

  if (site.url.startsWith("http://localhost")) {
    add(
      "Deployment",
      "Final site URL (NEXT_PUBLIC_SITE_URL)",
      "Set NEXT_PUBLIC_SITE_URL to the production domain for canonical/OG/sitemap URLs.",
    );
  }
  if (!process.env.GEMINI_API_KEY) {
    add("Services", "GEMINI_API_KEY", "Enables the streaming AI assistant.");
  }
  if (!process.env.RESEND_API_KEY) {
    add("Services", "RESEND_API_KEY", "Enables real contact-form email delivery.");
  }
  if (!process.env.CONTACT_FROM_EMAIL) {
    add("Services", "CONTACT_FROM_EMAIL", "Verified Resend sender address, e.g. `Portfolio <hello@domain>`.");
  }
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    add(
      "Services",
      "Upstash Redis (UPSTASH_REDIS_REST_URL / TOKEN)",
      "Shared rate limiting for contact + chat; in-memory fallback is used without it.",
    );
  }
  if (!process.env.GITHUB_USERNAME) {
    add("Services", "GITHUB_USERNAME", "Shows the GitHub repositories strip inside Projects.");
  }

  return missing;
}
