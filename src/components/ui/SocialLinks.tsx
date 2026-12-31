import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

interface SocialLinksProps {
  linkedin: string | null;
  github: string | null;
  className?: string;
}

/**
 * LinkedIn / GitHub links. When a URL has not been supplied the item renders
 * as a clearly labelled, non-interactive "pending" pill — never a fake link.
 */
export function SocialLinks({ linkedin, github, className }: SocialLinksProps) {
  const items = [
    { label: "LinkedIn", href: linkedin, Icon: LinkedinIcon },
    { label: "GitHub", href: github, Icon: GithubIcon },
  ];

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map(({ label, href, Icon }) => (
        <li key={label}>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border/80 bg-surface/50 px-3.5 text-sm font-medium text-fg transition-[transform,border-color,color,background-color] duration-250 ease-signal hover:-translate-y-0.5 hover:border-amber hover:text-amber"
              aria-label={`${label} (opens in a new tab)`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 opacity-70" />
            </a>
          ) : (
            <span
              className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border/60 bg-surface/30 px-3.5 text-sm text-muted"
              title={`${label} URL pending`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                pending
              </span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
