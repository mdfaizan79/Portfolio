"use client";

import { useRef, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Mail, X } from "lucide-react";
import { profile } from "@/content/profile";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useScrollLock } from "@/hooks/useScrollLock";
import { EASE_SIGNAL } from "@/lib/motion";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { DownloadResume } from "./DownloadResume";
import { Monogram } from "./Monogram";
import { SECTION_LINKS } from "./nav";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  activeSection: string | null;
}

export function MobileMenu({ open, onClose, activeSection }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const reduceMotion = useReducedMotion();

  useScrollLock(open);
  useFocusTrap(panelRef, open, {
    onEscape: onClose,
    initialFocusRef: closeButtonRef,
  });

  function handleNavigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (!isHome) {
      onClose();
      return;
    }
    event.preventDefault();
    onClose();
    // Let the overlay unlock + Lenis restart, then scroll.
    window.requestAnimationFrame(() => scrollToSection(id));
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="mobile-menu"
          className="fixed inset-0 z-[95] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.22, ease: EASE_SIGNAL }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            tabIndex={-1}
            className="scroll-slim absolute inset-0 flex flex-col overflow-y-auto bg-bg outline-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_85%_0%,var(--glow-cyan),transparent_70%),radial-gradient(50%_40%_at_0%_20%,var(--glow-amber),transparent_70%)]"
            />
            <div className="container-page relative flex h-[76px] shrink-0 items-center justify-between">
              <span className="inline-flex items-center gap-3">
                <Monogram />
                <span className="font-display text-[15px] font-semibold tracking-tight">
                  MD Faizan
                </span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="icon-btn border border-border bg-surface/70"
                aria-label="Close menu"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <nav
              aria-label="Mobile"
              className="container-page relative flex flex-1 flex-col justify-between gap-10 pb-8 pt-4"
            >
              <ul className="flex flex-col">
                {SECTION_LINKS.map((link, index) => {
                  const isActive = activeSection === link.id;
                  return (
                    <motion.li
                      key={link.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduceMotion ? 0.01 : 0.4,
                        delay: reduceMotion ? 0 : 0.04 * index + 0.05,
                        ease: EASE_SIGNAL,
                      }}
                      className="border-b border-border/60"
                    >
                      <a
                        href={isHome ? `#${link.id}` : `/#${link.id}`}
                        onClick={(event) => handleNavigate(event, link.id)}
                        aria-current={isActive ? "location" : undefined}
                        className="group flex min-h-[64px] items-center justify-between gap-4 py-3"
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-mono text-xs text-muted">
                            {link.index}
                          </span>
                          <span
                            className={cn(
                              "font-display text-[clamp(1.75rem,7vw,2.35rem)] font-semibold tracking-tight transition-colors duration-150",
                              isActive
                                ? "text-amber"
                                : "text-fg group-hover:text-amber",
                            )}
                          >
                            {link.label}
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-5 w-5 text-muted transition-[transform,color] duration-250 ease-signal group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber"
                        />
                      </a>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0.01 : 0.4,
                  delay: reduceMotion ? 0 : 0.28,
                  ease: EASE_SIGNAL,
                }}
                className="flex flex-col gap-4"
              >
                <DownloadResume resumeUrl={profile.resumeUrl} className="w-full" />
                <a
                  href={`mailto:${profile.email}`}
                  className="link-underline inline-flex min-h-11 items-center gap-2 self-start text-sm text-muted"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  {profile.email}
                </a>
                <p className="text-xs leading-relaxed text-muted">
                  LinkedIn and GitHub links are pending.
                </p>
              </motion.div>
            </nav>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
