import { education, profile, site, skills, type Project } from "@/content";

/** Person + WebSite JSON-LD for the site root. */
export function personJsonLd() {
  const sameAs = [profile.socials.linkedin, profile.socials.github].filter(
    (url): url is string => Boolean(url),
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: profile.name,
        url: site.url,
        jobTitle: profile.role,
        description: profile.summary,
        email: `mailto:${profile.email}`,
        worksFor: {
          "@type": "Organization",
          name: "TCS",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: education.institution,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bengaluru",
          addressCountry: "IN",
        },
        knowsAbout: skills.map((skill) => skill.name),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: "MD Faizan — Portfolio",
        description: site.description,
        inLanguage: "en",
        publisher: { "@id": `${site.url}/#person` },
      },
    ],
  };
}

/** CreativeWork JSON-LD for an individual case study. */
export function creativeWorkJsonLd(project: Project) {
  const canonical = `${site.url}/projects/${project.slug}`;
  const sameAs = [project.links.demo, project.links.code].filter(
    (url): url is string => Boolean(url),
  );

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${canonical}#work`,
    name: project.name,
    headline: project.tagline,
    description: project.overview,
    url: canonical,
    genre: project.kicker,
    keywords: project.stack.join(", "),
    creator: { "@id": `${site.url}/#person` },
    isPartOf: { "@id": `${site.url}/#website` },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
