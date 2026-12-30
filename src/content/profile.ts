import { profileSchema, type Profile } from "./schemas";

/**
 * Only verified facts are stored here. Everything that has not been supplied
 * yet (LinkedIn, GitHub, resume PDF, portrait, source URL) stays `null` and is
 * rendered as an honest, labelled placeholder instead of a guessed URL.
 */
export const profile: Profile = profileSchema.parse({
  name: "MD Faizan",
  role: "Software Engineer",
  valueStatement:
    "I build safety-critical embedded software and full-stack AI applications.",
  summary:
    "Software Engineer with 1+ years at TCS in embedded software and safety-critical avionics, also building web and AI applications.",
  location: "Bengaluru, India",
  email: "mdfaizan7707@gmail.com",
  currentRole: "Software Engineer at TCS · Bengaluru",
  socials: {
    linkedin: null,
    github: null,
  },
  resumeUrl: null,
  portrait: null,
  sourceUrl: null,
});
