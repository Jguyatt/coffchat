"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Settings2 } from "lucide-react";
import type { Contact } from "@/lib/types";
import {
  computeDayActuals,
  computeWeeklyActuals,
  loadWeeklyGoals,
  paceForMetric,
  emailsPerDayFromWeekly,
  paceForDailySlice,
  paceLabel,
  type PaceStatus,
} from "@/lib/weekly-goals";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function PaceDot({ status }: { status: PaceStatus }) {
  return (
    <span
      className={cn(
        "inline-flex size-2.5 shrink-0 rounded-full",
        status === "ahead" && "bg-emerald-500",
        status === "on_track" && "bg-amber-500",
        status === "behind" && "bg-red-500/90",
        status === "neutral" && "bg-muted-foreground/30"
      )}
      title={paceLabel(status)}
    />
  );
}

function GoalRow({
  label,
  actual,
  goal,
  pace,
  hint,
}: {
  label: string;
  actual: number;
  goal: number;
  pace: PaceStatus;
  hint: string;
}) {
  const pct = goal > 0 ? Math.min(100, Math.round((actual / goal) * 100)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-[15px] leading-snug sm:text-base">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <PaceDot status={pace} />
          {label}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {actual} / {goal === 0 ? "—" : Math.round(goal)}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted/80">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            pace === "ahead" && "bg-emerald-500/90",
            pace === "on_track" && "bg-amber-500",
            pace === "behind" && "bg-red-500/80",
            pace === "neutral" && "bg-muted-foreground/25"
          )}
          style={{ width: `${goal > 0 ? pct : 0}%` }}
        />
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{hint}</p>
    </div>
  );
}

export function WeeklyGoalsPanel({ contacts }: { contacts: Contact[] }) {
  const [goals] = useState(() => loadWeeklyGoals());

  const weekly = useMemo(
    () => computeWeeklyActuals(contacts),
    [contacts]
  );
  const todayActual = useMemo(
    () => computeDayActuals(contacts, new Date()),
    [contacts]
  );
  const now = new Date();
  const paceEmails = paceForMetric(weekly.emails, goals.emailsTarget, now);
  const dayEmails = paceForDailySlice(todayActual.emails, goals.emailsTarget);
  const dailyEmail = emailsPerDayFromWeekly(goals.emailsTarget);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-row flex-wrap items-start justify-between gap-4 border-b border-border/40 px-6 py-6 sm:px-10 sm:py-7">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Email goals
          </h2>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
            How many emails to send per week and per day. Set weekly targets in{" "}
            <Link
              href="/settings"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Settings
            </Link>
            ; daily target is weekly ÷ 7, rounded up to whole emails.
          </p>
        </div>
        <Link
          href="/settings"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "inline-flex h-8 shrink-0 gap-1.5"
          )}
        >
          <Settings2 className="size-3.5" />
          Edit goals
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:py-12">
        <div className="grid gap-12 sm:grid-cols-2 sm:gap-10 lg:gap-20 xl:gap-24">
          <div>
            <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Per week
            </h3>
            <div className="space-y-6">
              <GoalRow
                label="Emails sent"
                actual={weekly.emails}
                goal={goals.emailsTarget}
                pace={paceEmails}
                hint="Distinct contacts moved to Emailed this week (each person counts once)."
              />
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Per day
            </h3>
            <div className="space-y-6">
              <GoalRow
                label="Emails sent"
                actual={todayActual.emails}
                goal={dailyEmail}
                pace={dayEmails}
                hint="Distinct contacts moved to Emailed today vs daily target (weekly ÷ 7, rounded up)."
              />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border/30 pt-8 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" /> Ahead of pace
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500" /> On track
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-red-500" /> Behind
          </span>
        </div>
      </div>
    </div>
  );
}
