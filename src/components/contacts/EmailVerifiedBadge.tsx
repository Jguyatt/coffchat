"use client";

import { BadgeCheck } from "lucide-react";
import type { Contact } from "@/lib/types";
import { cn } from "@/lib/utils";

export function EmailVerifiedBadge({
  contact,
  className,
  compact,
}: {
  contact: Pick<Contact, "emailVerified" | "emailVerificationStatus" | "email">;
  className?: string;
  /** Smaller for table rows */
  compact?: boolean;
}) {
  if (!contact.email?.trim() || !contact.emailVerified) return null;

  const hint =
    contact.emailVerificationStatus === "valid"
      ? "Hunter.io: valid"
      : contact.emailVerificationStatus
        ? `Hunter.io: ${contact.emailVerificationStatus}`
        : "Verified";

  return (
    <span
      title={hint}
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full border border-emerald-200/90 bg-emerald-50 font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/45 dark:text-emerald-100",
        compact ? "px-1 py-0 text-[9px]" : "px-1.5 py-0.5 text-[10px]",
        className
      )}
    >
      <BadgeCheck className={compact ? "size-3" : "size-3.5"} aria-hidden />
      Verified
    </span>
  );
}
