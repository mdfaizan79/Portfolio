"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

/** Icon button: copy → check + "Email copied" toast; announces failure politely. */
export function CopyEmailButton({ email, className }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  async function handleCopy() {
    const ok = await copyText(email);
    if (!ok) {
      toast("Couldn't copy — please select the email address instead.", "error");
      return;
    }
    setCopied(true);
    toast("Email copied");
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn("icon-btn border border-border bg-bg/40", className)}
      aria-label={copied ? "Email address copied" : "Copy email address"}
      title="Copy email address"
    >
      {copied ? (
        <Check aria-hidden="true" className="h-[18px] w-[18px] text-[var(--success)]" />
      ) : (
        <Copy aria-hidden="true" className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
