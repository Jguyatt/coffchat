"use client";

import Link from "next/link";
import { AlertTriangle, CalendarClock } from "lucide-react";
import { useOutreach } from "@/context/outreach-context";
import {
  contactDisplayName,
  isOverdue,
  isOverdueOrDueToday,
  todayDateString,
} from "@/lib/outreach-helpers";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FollowUpBanner() {
  const { contacts, hydrated } = useOutreach();

  if (!hydrated) return null;

  const due = contacts.filter(
    (c) =>
      c.followUpDueDate &&
      isOverdueOrDueToday(c.followUpDueDate) &&
      c.status !== "closed_dead" &&
      c.status !== "meeting_booked"
  );

  if (due.length === 0) return null;

  const today = todayDateString();

  return (
    <section className="overflow-hidden rounded-2xl border border-amber-500/30 bg-amber-500/[0.08] px-5 py-4 ring-1 ring-amber-600/10 dark:border-amber-900/40 dark:bg-amber-950/20 dark:ring-amber-900/30">
      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
        <CalendarClock className="size-4 shrink-0" />
        Follow-ups due today or overdue ({due.length})
      </h2>
      <div className="mt-3 space-y-2">
        {due.map((c) => {
          const overdue = c.followUpDueDate && isOverdue(c.followUpDueDate);
          return (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/40 bg-[color-mix(in_srgb,var(--background)_92%,_white_8%)] px-3 py-2.5 text-sm ring-1 ring-black/[0.03] dark:bg-background/20"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                  href={`/contacts/${c.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {contactDisplayName(c)}
                </Link>
                <span className="truncate text-muted-foreground">
                  {c.firm}
                  {c.followUpDueDate ? (
                    <span
                      className={cn(
                        "ml-2 inline-flex items-center gap-1",
                        overdue && "text-red-600 dark:text-red-400"
                      )}
                    >
                      {overdue && (
                        <AlertTriangle className="size-3.5 shrink-0" />
                      )}
                      Due {c.followUpDueDate}
                      {c.followUpDueDate === today ? " (today)" : ""}
                    </span>
                  ) : null}
                </span>
              </div>
              <Link
                href={`/contacts/${c.id}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "inline-flex"
                )}
              >
                Open
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
