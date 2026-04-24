"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loadWeeklyGoals,
  saveWeeklyGoals,
  type WeeklyGoals,
} from "@/lib/weekly-goals";

export default function SettingsPage() {
  const [goals, setGoals] = useState<WeeklyGoals | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setGoals(loadWeeklyGoals());
  }, []);

  function save() {
    if (!goals) return;
    saveWeeklyGoals(goals);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }

  if (!goals) {
    return (
      <AppShell>
        <p className="text-[13px] text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-lg space-y-8">
        <div>
          <nav className="text-[13px] text-muted-foreground">
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Outreach
            </Link>
            <span className="mx-1.5 text-border">/</span>
            <span className="text-foreground">Settings</span>
          </nav>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Weekly targets power the dashboard email goals, trajectory stats, and consistency
            calendar. They are stored in this browser only.
          </p>
        </div>

        <section
          aria-labelledby="weekly-goals-heading"
          className="rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-6 ring-1 ring-black/[0.04]"
        >
          <h2
            id="weekly-goals-heading"
            className="text-[15px] font-semibold tracking-tight text-foreground"
          >
            Weekly goals
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            Mon–Sun week. Daily slices use weekly ÷ 7 (rounded up) where applicable.
          </p>

          <div className="mt-6 flex flex-col gap-5">
            <div className="space-y-2">
              <Label htmlFor="set-email">Emails per week (→ Emailed)</Label>
              <Input
                id="set-email"
                type="number"
                min={0}
                inputMode="numeric"
                value={goals.emailsTarget}
                onChange={(e) =>
                  setGoals((g) => ({
                    ...g!,
                    emailsTarget: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
              />
              <p className="text-[12px] text-muted-foreground">
                Distinct contacts moved to Emailed status this week.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="set-new">New contacts per week</Label>
              <Input
                id="set-new"
                type="number"
                min={0}
                inputMode="numeric"
                value={goals.newContactsTarget}
                onChange={(e) =>
                  setGoals((g) => ({
                    ...g!,
                    newContactsTarget: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
              />
              <p className="text-[12px] text-muted-foreground">
                Contacts created this calendar week.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="set-fu">Follow-ups per week</Label>
              <Input
                id="set-fu"
                type="number"
                min={0}
                inputMode="numeric"
                value={goals.followUpsTarget}
                onChange={(e) =>
                  setGoals((g) => ({
                    ...g!,
                    followUpsTarget: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
              />
              <p className="text-[12px] text-muted-foreground">
                Follow-up touches (status or logged follow-up note) per week.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button type="button" onClick={() => save()}>
              Save goals
            </Button>
            {savedFlash ? (
              <span className="text-[13px] text-muted-foreground" role="status">
                Saved.
              </span>
            ) : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
