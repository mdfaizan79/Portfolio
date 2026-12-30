import Image from "next/image";
import { MapPin, Mail, Terminal } from "lucide-react";
import { profile } from "@/content/profile";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const { portrait } = profile;

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section">
      <div className="container-page">
        <SectionHeading
          id="contact-heading"
          eyebrow="Contact · 05"
          title="Let's talk about embedded systems, full-stack products, or AI applications."
          description="Whether it's a role, a project, or a technical question, send a message through the form or email directly. I usually reply to the address you leave."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          {/* Identity card */}
          <div className="panel overflow-hidden">
            <div className="poster relative aspect-[16/9] w-full overflow-hidden border-b border-border/70">
              {portrait ? (
                <Image
                  src={portrait.src}
                  alt={portrait.alt}
                  fill
                  sizes="(min-width: 1024px) 420px, 100vw"
                  className="relative z-10 object-cover"
                  priority={false}
                />
              ) : (
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-control/70 bg-surface font-display text-[28px] font-semibold tracking-tight text-fg shadow-[0_18px_40px_-22px_rgba(0,0,0,0.6)]"
                  >
                    MF
                    <span className="absolute ml-14 -mt-12 h-3 w-3 rounded-full border-2 border-bg bg-amber" />
                  </span>
                  <span className="rounded-[4px] border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber backdrop-blur-sm">
                    Portrait pending
                  </span>
                </div>
              )}
              <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-[4px] border border-border/70 bg-bg/60 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
                Operator · {profile.role}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-[26px] font-semibold leading-tight tracking-tight">
                    {profile.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{profile.currentRole}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-bg/40 px-2.5 py-1 text-[11px] text-muted">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                  {profile.location}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">
                {profile.summary}
              </p>

              <div className="mt-5 rounded-[12px] border border-border/70 bg-bg/35 p-3">
                <span className="mono-label text-[9.5px]">Email</span>
                <div className="mt-1.5 flex items-center gap-2">
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />
                  <a
                    href={`mailto:${profile.email}`}
                    className="link-underline min-w-0 break-all text-[14.5px] font-medium text-fg"
                  >
                    {profile.email}
                  </a>
                  <CopyEmailButton email={profile.email} className="ml-auto h-11 w-11" />
                </div>
              </div>

              <div className="mt-5">
                <span className="mono-label text-[9.5px]">Profiles</span>
                <SocialLinks
                  className="mt-2"
                  linkedin={profile.socials.linkedin}
                  github={profile.socials.github}
                />
              </div>

              <div className="mt-5 flex items-start gap-2.5 border-t border-border/60 pt-4 text-xs leading-relaxed text-muted">
                <Terminal aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                <p>
                  Prefer a quick answer? Use the{" "}
                  <span className="font-medium text-fg">Ask about Faizan</span>{" "}
                  assistant in the corner — it answers only from this
                  portfolio&apos;s content.
                </p>
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}
