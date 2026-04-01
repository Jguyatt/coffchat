"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { AppShell } from "@/components/AppShell";
import { useChatLog } from "@/context/chat-log-context";
import { useOutreach } from "@/context/outreach-context";
import {
  APPLICATION_WINDOWS,
  countChatsOnOrBefore,
  expectedLinearChats,
  getCurrentMilestoneIndex,
  paceFromChats,
  PREP_CHECKLIST,
  suggestedWeeklyColdEmails,
  TRAJECTORY_MILESTONES,
} from "@/lib/trajectory";
import { computeWeeklyActuals, loadWeeklyGoals } from "@/lib/weekly-goals";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";

export default function TrajectoryPage() {
  const { chats, hydrated: chatsHydrated } = useChatLog();
  const { contacts, hydrated: outreachHydrated } = useOutreach();
  const [weeklyGoals] = useState(() => loadWeeklyGoals());

  const today = format(new Date(), "yyyy-MM-dd");

  const milestoneProgress = useMemo(() => {
    return TRAJECTORY_MILESTONES.map((m) => {
      const actual = countChatsOnOrBefore(chats, m.byDate);
      const met = actual >= m.chatsTargetCumulative;
      const past = today > m.byDate;
      return { ...m, actual, met, past };
    });
  }, [chats, today]);

  const totalChats = chats.length;
  const currentIdx = useMemo(() => getCurrentMilestoneIndex(today), [today]);
  const expectedChats = useMemo(() => expectedLinearChats(today), [today]);
  const expectedChatsRounded = useMemo(
    () => Math.max(0, Math.ceil(expectedChats)),
    [expectedChats]
  );
  const pace = useMemo(
    () => paceFromChats(totalChats, expectedChats),
    [totalChats, expectedChats]
  );

  const emailSuggestion = useMemo(
    () => suggestedWeeklyColdEmails(today, totalChats),
    [today, totalChats]
  );

  const weeklyActual = useMemo(
    () => computeWeeklyActuals(contacts),
    [contacts]
  );

  const nextMilestone = milestoneProgress.find((m) => !m.past) ?? milestoneProgress.at(-1);
  const nextTarget = nextMilestone?.chatsTargetCumulative ?? 0;
  const gap = Math.max(0, nextTarget - totalChats);

  const paceLabel =
    pace === "ahead"
      ? "Ahead of pace"
      : pace === "on_track"
        ? "On track"
        : "Behind pace";

  const currentStage = TRAJECTORY_MILESTONES[currentIdx];

  if (!chatsHydrated || !outreachHydrated) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center text-[13px] text-muted-foreground">
          Loading…
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[880px] space-y-10 pb-12">
        <header className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Trajectory
          </h1>
          <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            Simple benchmarks for <span className="text-foreground/90">summer 2027</span>.
            Use this page to see if your chat count and email pace are on track.{" "}
            <Link
              href="/dashboard"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Dashboard
            </Link>
          </p>
        </header>

        <section
          className={cn(
            "rounded-2xl border border-primary/30 bg-[color-mix(in_srgb,var(--background)_84%,_white_16%)] p-5 ring-1 ring-primary/20 dark:ring-primary/25 sm:p-6"
          )}
        >
          <h2 className="text-[11px] font-semibold uppercase tracking-wide text-primary/80">
            At a glance
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/40 bg-background/55 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Current stage</p>
              <p className="mt-1 text-sm font-semibold text-primary">{currentStage.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                by {format(new Date(currentStage.byDate + "T12:00:00"), "MMM d, yyyy")}
              </p>
            </div>
            <div className="rounded-xl border border-border/40 bg-background/55 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Pace</p>
              <p
                className={cn(
                  "mt-1 text-sm font-semibold",
                  pace === "ahead" && "text-emerald-700 dark:text-emerald-300",
                  pace === "on_track" && "text-primary",
                  pace === "behind" && "text-rose-700 dark:text-rose-300"
                )}
              >
                {paceLabel}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {totalChats} logged vs {expectedChatsRounded} expected
              </p>
            </div>
            <div className="rounded-xl border border-border/40 bg-background/55 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Weekly emails</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {weeklyActual.emails} / {weeklyGoals.emailsTarget}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">so far this week</p>
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-border/40 pt-4 text-[13px] text-muted-foreground">
            <p>
              Next milestone:{" "}
              <span className="font-semibold text-foreground">{emailSuggestion.nextMilestone.title}</span>{" "}
              · {format(new Date(emailSuggestion.nextMilestone.byDate + "T12:00:00"), "MMM d, yyyy")}
            </p>
            <p>
              To hit it, aim for{" "}
              <span className="font-semibold text-foreground">{emailSuggestion.weeklyEmails}</span>{" "}
              new emails/week for the next{" "}
              <span className="tabular-nums">{emailSuggestion.weeksLeft.toFixed(1)}</span> weeks
              {emailSuggestion.chatsNeeded > 0
                ? ` (${emailSuggestion.chatsNeeded} more chat${emailSuggestion.chatsNeeded === 1 ? "" : "s"})`
                : " (chat target already met)"}.
            </p>
          </div>
        </section>

        <section
          className={cn(
            "rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-5 ring-1 ring-black/[0.04] dark:ring-white/[0.06] sm:p-6"
          )}
        >
          <h2 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Your chats
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/40 bg-background/55 px-3 py-3 sm:col-span-1">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Logged chats</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">{totalChats}</p>
            </div>
            <div className="rounded-xl border border-border/40 bg-background/55 px-3 py-3 sm:col-span-2">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Next checkpoint</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {nextMilestone?.title ?? "—"}{" "}
                <span className="font-normal text-muted-foreground">
                  ({nextMilestone
                    ? format(new Date(nextMilestone.byDate + "T12:00:00"), "MMM d, yyyy")
                    : "—"})
                </span>
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Target{" "}
                <span className="font-medium text-foreground">
                  {nextMilestone?.chatsTargetCumulative ?? 0}+
                </span>{" "}
                chats ·{" "}
                {gap > 0 ? (
                  <span className="font-medium text-rose-700 dark:text-rose-300">
                    {gap} more needed
                  </span>
                ) : (
                  <span className="font-medium text-emerald-700 dark:text-emerald-300">
                    target met
                  </span>
                )}
              </p>
            </div>
          </div>
          {nextMilestone ? (
            <p className="mt-3 text-[12px] text-muted-foreground">
              Keep logging chats consistently so this number moves weekly.
            </p>
          ) : null}
          <p className="mt-3">
            <Link
              href="/chats"
              className="text-[13px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              Log a chat
            </Link>
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Milestones (coffee chats logged)
          </h2>
          <p className="mb-6 text-[12px] text-muted-foreground">Current stage is highlighted.</p>
          <ol className="relative space-y-0 border-l border-border/60 pl-6">
            {milestoneProgress.map((m, i) => {
              const isCurrent = i === currentIdx;
              return (
                <li key={m.id} className="pb-10 last:pb-0">
                  <span
                    className={cn(
                      "absolute -left-[5px] mt-1.5 size-2.5 rounded-full ring-4 ring-background",
                      isCurrent ? "bg-primary" : "bg-border"
                    )}
                  />
                  <div
                    className={cn(
                      "-ml-1 rounded-xl border px-3 py-3 sm:px-4",
                      isCurrent
                        ? "border-primary/40 bg-primary/[0.06] ring-1 ring-primary/20"
                        : "border-transparent"
                    )}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[13px] font-semibold text-foreground">
                        {m.title}
                        {isCurrent ? (
                          <span className="ml-2 text-[11px] font-medium uppercase tracking-wide text-primary">
                            Current
                          </span>
                        ) : null}
                      </p>
                      <time className="text-[12px] tabular-nums text-muted-foreground">
                        By {format(new Date(m.byDate + "T12:00:00"), "MMM d, yyyy")}
                      </time>
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      Target: {m.chatsTargetCumulative}+ chats logged · You had {m.actual} by this date
                      {m.past ? (
                        m.met ? (
                          <span className="ml-1 text-emerald-700 dark:text-emerald-400">(on target)</span>
                        ) : (
                          <span className="ml-1 text-amber-800 dark:text-amber-300">(below soft target)</span>
                        )
                      ) : (
                        <span className="ml-1 text-muted-foreground">(checkpoint upcoming)</span>
                      )}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-[12px] leading-snug text-muted-foreground">
                      {m.focus.slice(0, 2).map((line) => (
                        <li key={line} className="flex gap-2">
                          <span className="mt-0.5 shrink-0 text-foreground/40">→</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section
          className={cn(
            "rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-5 ring-1 ring-black/[0.04] dark:ring-white/[0.06] sm:p-6"
          )}
        >
          <h2 className="text-sm font-semibold text-foreground">
            When to apply (2027 summer — verify on each site)
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Dates change every year. Use this as a quick planning map.
          </p>
          <ul className="mt-4 divide-y divide-border/50 rounded-xl border border-border/40 bg-background/40">
            {APPLICATION_WINDOWS.map((row) => (
              <li key={row.label} className="px-3 py-3 sm:px-4">
                <p className="text-[13px] font-medium text-foreground">{row.label}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{row.window}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{row.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-muted-foreground">
            Role-level deadlines are on the{" "}
            <Link href="/firms" className="font-medium text-foreground underline-offset-4 hover:underline">
              Firms
            </Link>{" "}
            detail panel for each company.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Prep checklist
          </h2>
          <ul className="space-y-3">
            {PREP_CHECKLIST.map((item) => (
              <li
                key={item.id}
                className="flex gap-3 rounded-xl border border-border/40 bg-background/30 px-3 py-3 sm:px-4"
              >
                <span className="mt-0.5 shrink-0 text-muted-foreground">
                  <Circle className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] text-foreground">{item.label}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{item.timing}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
            <CheckCircle2 className="size-3.5 shrink-0 opacity-70" aria-hidden />
            Checklist state isn’t saved yet.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
