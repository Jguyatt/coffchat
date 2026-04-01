"use client";

import { cn } from "@/lib/utils";

const STYLES = [
  "border-amber-200/80 bg-amber-50/90 text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/35 dark:text-amber-100",
  "border-stone-200/80 bg-stone-100/90 text-stone-900 dark:border-stone-700/60 dark:bg-stone-900/45 dark:text-stone-100",
  "border-emerald-200/80 bg-emerald-50/90 text-emerald-950 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-100",
  "border-orange-200/80 bg-orange-50/90 text-orange-950 dark:border-orange-800/50 dark:bg-orange-950/40 dark:text-orange-100",
  "border-neutral-200/80 bg-neutral-100/90 text-neutral-900 dark:border-neutral-700/60 dark:bg-neutral-900/50 dark:text-neutral-100",
];

function styleFor(firm: string): string {
  if (!firm.trim()) return "border-border bg-muted/80 text-muted-foreground";
  let h = 0;
  for (let i = 0; i < firm.length; i++) h = (h + firm.charCodeAt(i)) % STYLES.length;
  return STYLES[h];
}

export function FirmPill({ firm }: { firm: string }) {
  const label = firm.trim() || "—";
  return (
    <span
      className={cn(
        "inline-flex max-w-[min(100%,220px)] items-center truncate rounded-md border px-2 py-0.5 text-xs font-medium",
        styleFor(firm)
      )}
      title={label}
    >
      {label}
    </span>
  );
}
