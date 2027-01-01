"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Menu, Search } from "lucide-react";
import { profile } from "@/content/profile";
import { useActiveSection } from "@/hooks/useActiveSection";
import { openPalette } from "@/lib/ui-events";
import { cn } from "@/lib/utils";
import { DownloadResume } from "./DownloadResume";
import { MobileMenu } from "./MobileMenu";
import { Monogram } from "./Monogram";
import { SectionLink } from "./SectionLink";
import { HEADER_LINKS, SECTION_IDS, type NavLink } from "./nav";
import { ThemeToggle } from "./ThemeToggle";

function HeaderNavLink({
  link,
  active,
  reduceMotion,
}: {
  link: NavLink;
  active: boolean;
  reduceMotion: boolean | null;
}) {
  return (
    <SectionLink
      sectionId={link.id}
      aria-current={active ? "location" : undefined}
      className={cn(
        "relative inline-flex h-11 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-150 ease-signal",
        active ? "text-amber" : "text-muted hover:text-fg",
      )}
    >
      {active ? (
        <motion.span
          layoutId="primary-nav-active"
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-amber/40 bg-amber/10"
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }
          }
        />
      ) : null}
      <span className="relative z-10">{link.label}</span>
    </SectionLink>
  );
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [condensed, setCondensed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const reduceMotion = useReducedMotion();
  const activeSection = useActiveSection(SECTION_IDS, isHome && !menuOpen);

  // Close the menu when navigation changes the route (e.g. browser back).
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCondensed(window.scrollY > 16);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <>
      <header
        style={{ viewTransitionName: "site-header" }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-[250ms] ease-signal",
          condensed || menuOpen
            ? "border-border/80 bg-[var(--header-bg)] shadow-[0_12px_34px_-22px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <div
          className={cn(
            "container-page flex items-center justify-between gap-3 transition-[height] duration-[250ms] ease-signal",
            condensed ? "h-16" : "h-[76px]",
          )}
        >
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 min-w-11 shrink-0 items-center gap-3 rounded-[10px]"
            title="MD Faizan — home"
          >
            <Monogram />
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="font-display text-[15px] font-semibold tracking-tight text-fg">
                MD Faizan
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Software Engineer
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-surface/55 p-1 backdrop-blur-md lg:flex"
          >
            <LayoutGroup id="primary-nav">
              {HEADER_LINKS.map((link) => (
                <HeaderNavLink
                  key={link.id}
                  link={link}
                  active={isHome && activeSection === link.id}
                  reduceMotion={reduceMotion}
                />
              ))}
            </LayoutGroup>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={openPalette}
              className="icon-btn md:hidden"
              aria-label="Open command palette"
              title="Command palette (⌘K / Ctrl K)"
            >
              <Search aria-hidden="true" className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={openPalette}
              className="hidden h-11 items-center gap-2 rounded-button border border-border/80 bg-surface/50 px-3 text-sm text-muted transition-colors duration-150 ease-signal hover:border-control hover:text-fg md:inline-flex"
              aria-label="Jump to… ⌘K — open command palette"
              title="Command palette (⌘K / Ctrl K)"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span className="hidden xl:inline">Jump to…</span>
              <kbd className="kbd">⌘K</kbd>
            </button>

            <ThemeToggle />

            <DownloadResume
              resumeUrl={profile.resumeUrl}
              className="hidden sm:inline-flex"
            />

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="icon-btn lg:hidden"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        activeSection={isHome ? activeSection : null}
      />
    </>
  );
}
