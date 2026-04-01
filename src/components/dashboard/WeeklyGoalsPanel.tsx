"use client";

import { useEffect, useMemo, useState } from "react";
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
  saveWeeklyGoals,
  type WeeklyGoals,
} from "@/lib/weekly-goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
  const [goals, setGoals] = useState<WeeklyGoals>(() => loadWeeklyGoals());
  const [draft, setDraft] = useState<WeeklyGoals>(() => loadWeeklyGoals());
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!settingsOpen) return;
    queueMicrotask(() => setDraft(goals));
  }, [settingsOpen, goals]);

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

  function saveSettings() {
    saveWeeklyGoals(draft);
    setGoals(draft);
    setSettingsOpen(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-row flex-wrap items-start justify-between gap-4 border-b border-border/40 px-6 py-6 sm:px-10 sm:py-7">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Email goals
          </h2>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
            How many emails to send per week and per day. Weekly target is set in
            Settings; daily target is weekly ÷ 7, rounded up to whole emails.
          </p>
        </div>
        <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
          <SheetTrigger
            className={cn(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-muted/40 px-3 text-sm font-medium transition-colors hover:bg-muted/70"
            )}
          >
            <Settings2 className="size-3.5" />
            Settings
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(100vw-2rem,22rem)]">
            <SheetHeader>
              <SheetTitle>Weekly targets</SheetTitle>
              <SheetDescription>
                Weekly number of times you aim to move contacts to Emailed. The
                daily number shown is that target ÷ 7, rounded up.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-4 px-1">
              <div className="space-y-2">
                <Label htmlFor="g-email">Emails per week (→ Emailed)</Label>
                <Input
                  id="g-email"
                  type="number"
                  min={0}
                  value={draft.emailsTarget}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      emailsTarget: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                />
              </div>
            </div>
            <SheetFooter className="mt-8">
              <Button type="button" className="w-full" onClick={saveSettings}>
                Save goals
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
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
