"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef, MouseEvent } from "react";
import { scrollToSection } from "@/lib/scroll";

type SectionLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  sectionId: string;
};

/**
 * Section link that smooth-scrolls on the home page and performs a normal
 * Next.js navigation to `/#section` from case-study pages.
 */
export function SectionLink({
  sectionId,
  onClick,
  children,
  ...rest
}: SectionLinkProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (!isHome) {
    return (
      <Link href={`/#${sectionId}`} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    scrollToSection(sectionId);
  }

  return (
    <a href={`#${sectionId}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
