"use client";

import type { MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { toggleTheme } from "@/lib/theme-transition";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

/**
 * Theme switch with a circular View Transitions reveal originating from the
 * button. Icons are selected via CSS from `data-theme` so SSR markup never
 * mismatches the pre-paint theme script.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn("icon-btn", className)}
      aria-label="Switch color theme"
      title="Switch color theme"
    >
      <Sun aria-hidden="true" className="hidden h-[18px] w-[18px] light:block" />
      <Moon aria-hidden="true" className="block h-[18px] w-[18px] light:hidden" />
    </button>
  );
}
