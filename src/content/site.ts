import { siteSchema, type Site } from "./schemas";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  const normalised = raw.replace(/\/+$/, "");
  try {
    const parsed = new URL(normalised);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "http://localhost:3000";
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return "http://localhost:3000";
  }
}

export const site: Site = siteSchema.parse({
  name: "MD Faizan",
  title: "MD Faizan — Embedded Software & Full-Stack AI Engineer",
  description:
    "Portfolio of MD Faizan, a Software Engineer building safety-critical embedded software for FADEC control systems at TCS and full-stack AI applications.",
  locale: "en_US",
  // Update this date whenever portfolio content changes.
  lastUpdated: "2026-12-30",
  url: resolveSiteUrl(),
});
