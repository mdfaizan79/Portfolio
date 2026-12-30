"use client";

import { Download } from "lucide-react";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface DownloadResumeProps {
  resumeUrl: string | null;
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/**
 * Honest resume control: downloads the PDF when `resumeUrl` is configured,
 * otherwise explains that the PDF is pending instead of linking nowhere.
 */
export function DownloadResume({
  resumeUrl,
  className,
  variant = "secondary",
  size = "md",
}: DownloadResumeProps) {
  if (resumeUrl) {
    const isExternal = /^https?:\/\//i.test(resumeUrl);
    return (
      <a
        href={resumeUrl}
        download={isExternal ? undefined : ""}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={buttonClasses(variant, size, className)}
      >
        <Download aria-hidden="true" className="h-4 w-4" />
        Download resume
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        toast(
          "Resume PDF is pending — email mdfaizan7707@gmail.com for a copy.",
          "info",
        )
      }
      className={cn(buttonClasses(variant, size, className), "opacity-95")}
      aria-label="Download resume (PDF pending)"
      title="Resume PDF pending"
    >
      <Download aria-hidden="true" className="h-4 w-4" />
      Download resume
    </button>
  );
}
