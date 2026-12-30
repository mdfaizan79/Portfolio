import { cn } from "@/lib/utils";

/** Temporary typographic monogram used until a portrait/logo asset is supplied. */
export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-control/70 bg-surface font-display text-[14px] font-semibold tracking-tight text-fg",
        className,
      )}
    >
      MF
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-bg bg-amber" />
    </span>
  );
}
