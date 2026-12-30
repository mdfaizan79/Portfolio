import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  /** Optional right-aligned slot (e.g. a filter or link). */
  aside?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  aside,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <header className="max-w-3xl">
        <span className="eyebrow">{eyebrow}</span>
        <h2 id={id} className="h2-display mt-4">
          {title}
        </h2>
        {description ? <p className="body-copy mt-4">{description}</p> : null}
      </header>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
