import type { OutreachStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const STATUS_BADGE_STYLES: Record<OutreachStatus, string> = {
  not_started:
    "border border-zinc-300/80 bg-zinc-100 text-zinc-800 dark:border-zinc-500/35 dark:bg-zinc-500/15 dark:text-zinc-200",
  emailed:
    "border border-blue-200/90 bg-blue-50 text-blue-900 dark:border-[#7091e6]/35 dark:bg-[#3d52a0]/45 dark:text-[#c8d4f0]",
  followed_up:
    "border border-amber-200/90 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-100",
  replied:
    "border border-emerald-200/90 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-100",
  meeting_booked:
    "border border-violet-200/90 bg-violet-50 text-violet-900 dark:border-violet-400/30 dark:bg-[#7091e6]/20 dark:text-[#ede8f5]",
  closed_dead:
    "border border-red-200/90 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-100",
};

export function StatusBadge({
  status,
  className,
  compact,
}: {
  status: OutreachStatus;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        compact &&
          "h-6 rounded-md px-2 py-0 text-[11px] font-semibold leading-none",
        STATUS_BADGE_STYLES[status],
        className
      )}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
