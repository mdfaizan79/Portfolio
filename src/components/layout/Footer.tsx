import { ArrowUpRight, Mail } from "lucide-react";
import { profile, site } from "@/content";
import { formatIsoDate } from "@/lib/utils";
import { BackToTop } from "./BackToTop";
import { Monogram } from "./Monogram";
import { SectionLink } from "./SectionLink";
import { SECTION_LINKS } from "./nav";

const footerYear = formatIsoDate(site.lastUpdated).split(",").pop();

export function Footer() {
  const socials = [
    { label: "LinkedIn", href: profile.socials.linkedin },
    { label: "GitHub", href: profile.socials.github },
  ];

  return (
    <footer className="relative z-10 border-t border-border/70 bg-[color-mix(in_srgb,var(--surface)_35%,transparent)]">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.8fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Monogram />
              <div>
                <p className="font-display text-base font-semibold tracking-tight">
                  MD Faizan
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  {profile.role}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {profile.valueStatement}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <a
                href={`mailto:${profile.email}`}
                className="link-underline inline-flex min-h-11 items-center gap-2 text-sm"
              >
                <Mail aria-hidden="true" className="h-4 w-4 text-muted" />
                {profile.email}
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <h2 className="mono-label">Sections</h2>
            <ul className="mt-4 space-y-1">
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <SectionLink
                    sectionId={link.id}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted transition-colors duration-150 ease-signal hover:text-amber"
                  >
                    {link.label}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mono-label">Elsewhere</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {socials.map((social) =>
                social.href ? (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline inline-flex min-h-11 items-center gap-1.5"
                    >
                      {social.label}
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ) : (
                  <li
                    key={social.label}
                    className="flex items-center gap-2 text-muted"
                  >
                    <span>{social.label}</span>
                    <span className="tag tag-mono">pending</span>
                  </li>
                ),
              )}
              <li className="flex items-center gap-2">
                {profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    className="link-underline inline-flex min-h-11 items-center"
                    download={/^https?:\/\//i.test(profile.resumeUrl) ? undefined : ""}
                  >
                    Resume PDF
                  </a>
                ) : (
                  <span className="flex items-center gap-2 text-muted">
                    <span>Resume PDF</span>
                    <span className="tag tag-mono">pending</span>
                  </span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {footerYear} MD Faizan</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>Last updated {formatIsoDate(site.lastUpdated)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {profile.sourceUrl ? (
              <a
                href={profile.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex min-h-11 items-center gap-1.5 px-1"
              >
                Source code
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="inline-flex min-h-11 items-center gap-2">
                Source code
                <span className="tag tag-mono">pending</span>
              </span>
            )}
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
