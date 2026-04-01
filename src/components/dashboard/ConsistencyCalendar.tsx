"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isAfter,
  isSameDay,
  startOfMonth,
  startOfDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  computeDayActuals,
  loadWeeklyGoals,
} from "@/lib/weekly-goals";
import type { Contact } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ConsistencyCalendar({ contacts }: { contacts: Contact[] }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const today = startOfDay(new Date());
  const goals = useMemo(() => loadWeeklyGoals(), []);

  const dailyTargets = useMemo(
    () => ({
      emails: goals.emailsTarget > 0 ? Math.ceil(goals.emailsTarget / 7) : 0,
      newContacts:
        goals.newContactsTarget > 0 ? Math.ceil(goals.newContactsTarget / 7) : 0,
      followUps:
        goals.followUpsTarget > 0 ? Math.ceil(goals.followUpsTarget / 7) : 0,
    }),
    [goals]
  );

  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days = eachDayOfInterval({ start, end });
  const lead = (start.getDay() + 6) % 7;

  const goalHitThisMonth = useMemo(() => {
    let n = 0;
    for (const d of days) {
      const actuals = computeDayActuals(contacts, d);
      const hitEmails = actuals.emails >= dailyTargets.emails;
      const hitNewContacts = actuals.newContacts >= dailyTargets.newContacts;
      const hitFollowUps = actuals.followUps >= dailyTargets.followUps;
      if (hitEmails && hitNewContacts && hitFollowUps) n++;
    }
    return n;
  }, [days, contacts, dailyTargets]);

  function goToToday() {
    setMonth(startOfMonth(new Date()));
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]">
      <div className="border-b border-border/40 px-6 py-6 sm:px-8 sm:py-7 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <div className="min-w-0 space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Consistency
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Green means you hit your daily goal slice (emails, new contacts,
              follow-ups). Red means a past day where goals were missed.
            </p>
            <p className="text-[13px] text-muted-foreground">
              <span className="font-medium text-foreground">{goalHitThisMonth}</span>{" "}
              goal-hit {goalHitThisMonth === 1 ? "day" : "days"} in{" "}
              {format(month, "MMMM")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 font-medium"
              onClick={goToToday}
            >
              Today
            </Button>
            <div className="flex items-center gap-0.5 rounded-xl border border-border/60 bg-muted/40 p-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-10"
                onClick={() => setMonth((m) => addMonths(m, -1))}
                aria-label="Previous month"
              >
                <ChevronLeft className="size-5" />
              </Button>
              <span className="min-w-[11rem] text-center text-base font-semibold tabular-nums text-foreground sm:min-w-[12rem]">
                {format(month, "MMMM yyyy")}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-10"
                onClick={() => setMonth((m) => addMonths(m, 1))}
                aria-label="Next month"
              >
                <ChevronRight className="size-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div
          className="mx-auto w-full max-w-5xl"
          role="grid"
          aria-label={`Calendar for ${format(month, "MMMM yyyy")}`}
        >
          <div className="mb-3 grid grid-cols-7 gap-2 sm:mb-4 sm:gap-3 md:gap-4">
            {WEEKDAYS.map((d, i) => (
              <div
                key={d}
                className={cn(
                  "rounded-lg py-3 text-center text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:py-3.5 sm:text-sm",
                  i >= 5 && "bg-muted/50"
                )}
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 sm:gap-3 md:gap-4">
            {Array.from({ length: lead }).map((_, i) => (
              <div
                key={`pad-${i}`}
                className="min-h-[3.5rem] rounded-lg bg-transparent sm:min-h-[4.25rem] md:min-h-[5rem] lg:min-h-[5.5rem]"
                aria-hidden
              />
            ))}
            {days.map((d) => {
              const key = format(d, "yyyy-MM-dd");
              const isToday = isSameDay(d, today);
              const future = isAfter(d, today);
              const weekend = d.getDay() === 0 || d.getDay() === 6;
              const actuals = computeDayActuals(contacts, d);
              const hitEmails = actuals.emails >= dailyTargets.emails;
              const hitNewContacts = actuals.newContacts >= dailyTargets.newContacts;
              const hitFollowUps = actuals.followUps >= dailyTargets.followUps;
              const hitGoal = hitEmails && hitNewContacts && hitFollowUps;
              const missedGoal = !future && !hitGoal;

              return (
                <div
                  key={key}
                  role="gridcell"
                  className={cn(
                    "relative flex min-h-[3.5rem] flex-col items-center justify-center rounded-xl border border-transparent bg-background/80 text-lg tabular-nums transition-colors sm:min-h-[4.25rem] sm:text-xl md:min-h-[5rem] md:text-2xl lg:min-h-[5.5rem]",
                    weekend && !hitGoal && !missedGoal && "bg-muted/15",
                    hitGoal &&
                      "border-emerald-500/35 bg-emerald-600/12 font-semibold text-emerald-950 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)] dark:bg-emerald-500/15 dark:text-emerald-50 dark:shadow-[inset_0_0_0_1px_rgba(16,185,129,0.22)]",
                    missedGoal &&
                      "border-rose-500/30 bg-rose-600/12 text-rose-900 shadow-[inset_0_0_0_1px_rgba(244,63,94,0.24)] dark:bg-rose-500/14 dark:text-rose-100 dark:shadow-[inset_0_0_0_1px_rgba(244,63,94,0.2)]",
                    !hitGoal && !future && "text-foreground/90",
                    future && "text-muted-foreground/45",
                    isToday &&
                      "ring-2 ring-foreground/25 ring-offset-2 ring-offset-[color-mix(in_srgb,var(--background)_88%,_white_12%)] dark:ring-offset-background"
                  )}
                  title={
                    hitGoal
                      ? `${key} — goal hit`
                      : future
                        ? `${key}`
                        : `${key} — goal missed`
                  }
                >
                  <span>{format(d, "d")}</span>
                  {hitGoal ? (
                    <span
                      className="absolute bottom-2 size-1.5 rounded-full bg-emerald-600 opacity-90 dark:bg-emerald-400"
                      aria-hidden
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center gap-6 border-t border-border/30 pt-8 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2.5">
            <span className="size-3.5 rounded-md bg-emerald-600/15 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.35)] dark:bg-emerald-500/15" />
            Goal hit
          </span>
          <span className="inline-flex items-center gap-2.5">
            <span className="size-3.5 rounded-md bg-rose-600/15 shadow-[inset_0_0_0_1px_rgba(244,63,94,0.3)] dark:bg-rose-500/15" />
            Goal missed
          </span>
          <span className="inline-flex items-center gap-2.5">
            <span className="size-3.5 rounded-md border-2 border-foreground/25" />
            Today
          </span>
        </div>
      </div>
    </div>
  );
}
