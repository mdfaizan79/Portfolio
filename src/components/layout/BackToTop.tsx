"use client";

import { ArrowUp } from "lucide-react";
import { scrollToTop } from "@/lib/scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-button px-2 text-xs font-medium text-fg transition-colors duration-150 ease-signal hover:text-amber"
    >
      <ArrowUp aria-hidden="true" className="h-4 w-4" />
      Back to top
    </button>
  );
}
