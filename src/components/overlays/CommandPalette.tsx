"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Command } from "cmdk";
import {
  BriefcaseBusiness,
  Compass,
  Copy,
  Download,
  FolderCode,
  GraduationCap,
  Mail,
  MessageCircle,
  MoonStar,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { profile, projects } from "@/content";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useScrollLock } from "@/hooks/useScrollLock";
import { copyText } from "@/lib/clipboard";
import { EASE_SIGNAL } from "@/lib/motion";
import { scrollToSection } from "@/lib/scroll";
import { toast } from "@/lib/toast";
import { OPEN_PALETTE_EVENT, openChat } from "@/lib/ui-events";
import { cn } from "@/lib/utils";

const SECTION_ACTIONS = [
  { id: "experience", label: "Experience", hint: "TCS · FADEC · V-model", Icon: BriefcaseBusiness },
  { id: "projects", label: "Projects", hint: "MockInterviewAI · Family Care", Icon: FolderCode },
  { id: "skills", label: "Skills", hint: "Routing map", Icon: Wrench },
  { id: "education", label: "Education", hint: "VIT Chennai", Icon: GraduationCap },
  { id: "contact", label: "Contact", hint: "Form · email", Icon: Mail },
] as const;

type PaletteAction = () => void;

export function CommandPalette() {
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  const router = useRouter();
  const [openState, setOpenState] = useState({ open: false, pathname });

  // Close when the route changes (e.g. browser back).
  let open = openState.open;
  if (open && openState.pathname !== pathname) {
    setOpenState({ open: false, pathname });
    open = false;
  }

  const close = useCallback(() => {
    setOpenState((current) => (current.open ? { ...current, open: false } : current));
  }, []);

  useScrollLock(open);
  useFocusTrap(panelRef, open, {
    onEscape: close,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpenState((current) => ({ open: !current.open, pathname }));
      }
    };
    const onOpenEvent = () => setOpenState({ open: true, pathname });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    };
  }, [pathname]);

  const closeThen = useCallback((action: PaletteAction) => {
    setOpenState((current) => (current.open ? { ...current, open: false } : current));
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(action);
    });
  }, []);

  const goToSection = useCallback(
    (id: string) => {
      closeThen(() => {
        if (pathname === "/") scrollToSection(id);
        else router.push(`/#${id}`);
      });
    },
    [closeThen, pathname, router],
  );

  const handleCopyEmail = useCallback(() => {
    void copyText(profile.email).then((ok) => {
      if (ok) toast("Email copied");
      else toast("Couldn't copy — please select the email address instead.", "error");
    });
  }, []);

  const handleResume = useCallback(() => {
    if (profile.resumeUrl) {
      window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
    } else {
      toast("Resume PDF is pending — email mdfaizan7707@gmail.com for a copy.", "info");
    }
  }, []);

  const handleTheme = useCallback(() => {
    // Lazy import keeps the theme transition helper out of the initial bundle.
    void import("@/lib/theme-transition").then(({ toggleTheme }) => toggleTheme());
  }, []);

  const handleChat = useCallback(() => {
    closeThen(() => openChat());
  }, [closeThen]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="command-palette"
          className="fixed inset-0 z-[110] flex items-start justify-center px-3 pt-[10vh] sm:px-6 sm:pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.18, ease: EASE_SIGNAL }}
        >
          <div
            aria-hidden="true"
            onClick={() => close()}
            className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-md"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            tabIndex={-1}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.22, ease: EASE_SIGNAL }}
            className="panel relative flex max-h-[min(78vh,640px)] w-full max-w-[600px] flex-col overflow-hidden outline-none"
          >
            <Command
              label="Command palette"
              loop
              className="flex min-h-0 flex-1 flex-col"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  close();
                }
              }}
            >
              <div className="flex items-center gap-3 border-b border-border/70 px-4">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
                <Command.Input
                  ref={inputRef}
                  placeholder="Jump to a section, project, or action…"
                  className="h-14 w-full min-w-0 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted/80"
                  aria-label="Search commands"
                />
                <kbd className="kbd hidden shrink-0 sm:inline-flex">Esc</kbd>
              </div>

              <Command.List
                data-lenis-prevent
                className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
              >
                <Command.Empty className="px-3 py-8 text-center text-sm text-muted">
                  No matches. Try “projects”, “experience”, or “theme”.
                </Command.Empty>

                <Command.Group
                  heading="Jump to"
                  className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-muted"
                >
                  {SECTION_ACTIONS.map(({ id, label, hint, Icon }) => (
                    <PaletteItem
                      key={id}
                      value={`Jump to ${label}`}
                      keywords={[id, label, "section"]}
                      onSelect={() => goToSection(id)}
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan" />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                      <span className="hidden truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                        {hint}
                      </span>
                    </PaletteItem>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Case studies"
                  className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-muted"
                >
                  {projects.map((project) => (
                    <PaletteItem
                      key={project.slug}
                      value={`Open case study ${project.name}`}
                      keywords={[project.name, project.kicker, ...project.tags]}
                      onSelect={() =>
                        closeThen(() => router.push(`/projects/${project.slug}`))
                      }
                    >
                      <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />
                      <span className="min-w-0 flex-1 truncate">{project.name}</span>
                      <span className="hidden truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                        Case study
                      </span>
                    </PaletteItem>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Actions"
                  className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-muted"
                >
                  <PaletteItem
                    value="Switch color theme"
                    keywords={["theme", "dark", "light", "appearance"]}
                    onSelect={() => {
                      close();
                      handleTheme();
                    }}
                  >
                    <MoonStar aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />
                    <span className="min-w-0 flex-1 truncate">Switch color theme</span>
                    <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                      Dark / Light
                    </span>
                  </PaletteItem>

                  <PaletteItem
                    value="Copy email address"
                    keywords={["email", "contact", "clipboard", profile.email]}
                    onSelect={() => {
                      close();
                      handleCopyEmail();
                    }}
                  >
                    <Copy aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan" />
                    <span className="min-w-0 flex-1 truncate">Copy email address</span>
                    <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                      {profile.email}
                    </span>
                  </PaletteItem>

                  <PaletteItem
                    value="Download resume"
                    keywords={["resume", "cv", "pdf", "download"]}
                    onSelect={() => {
                      close();
                      handleResume();
                    }}
                  >
                    <Download aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />
                    <span className="min-w-0 flex-1 truncate">Download resume</span>
                    {profile.resumeUrl ? null : (
                      <span className="tag tag-mono">pending</span>
                    )}
                  </PaletteItem>

                  <PaletteItem
                    value="Ask about Faizan"
                    keywords={["chat", "assistant", "ai", "ask"]}
                    onSelect={handleChat}
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan" />
                    <span className="min-w-0 flex-1 truncate">Ask about Faizan</span>
                    <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                      AI assistant
                    </span>
                  </PaletteItem>
                </Command.Group>
              </Command.List>

              <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-2.5 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Compass aria-hidden="true" className="h-3.5 w-3.5 text-amber" />
                  MD Faizan · quick navigate
                </span>
                <span className="hidden items-center gap-2 sm:inline-flex">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="kbd">↑</kbd>
                    <kbd className="kbd">↓</kbd>
                    navigate
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="kbd">↵</kbd>
                    select
                  </span>
                </span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function PaletteItem({
  value,
  keywords,
  onSelect,
  children,
}: {
  value: string;
  keywords?: string[];
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <Command.Item
      value={value}
      keywords={keywords}
      onSelect={onSelect}
      className={cn(
        "flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-[10px] px-2.5 py-2 text-[14.5px] text-fg outline-none transition-colors duration-150",
        "data-[selected=true]:bg-amber/12 data-[selected=true]:text-amber",
      )}
    >
      {children}
    </Command.Item>
  );
}
