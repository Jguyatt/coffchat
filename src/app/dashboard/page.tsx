"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { AddContactForm } from "@/components/AddContactForm";
import { useOutreach } from "@/context/outreach-context";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DashboardOutreachMetrics } from "@/components/dashboard/DashboardOutreachMetrics";
import { SyncContactsCard } from "@/components/dashboard/SyncContactsCard";
import { WeeklyGoalsPanel } from "@/components/dashboard/WeeklyGoalsPanel";

export default function DashboardPage() {
  const { contacts, hydrated } = useOutreach();

  if (!hydrated) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-2 sm:px-6 lg:gap-12 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              PE networking outreach — Toronto · Summer 2027
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AddContactForm
              trigger={<Button>Quick add contact</Button>}
            />
            <Link
              href="/calendar"
              className={cn(buttonVariants({ variant: "outline" }), "inline-flex")}
            >
              View calendar
            </Link>
            <Link
              href="/contacts"
              className={cn(buttonVariants({ variant: "outline" }), "inline-flex")}
            >
              View pipeline
            </Link>
          </div>
        </div>

        <SyncContactsCard />

        <section
          aria-label="Dashboard goals and pipeline"
          className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]"
        >
          <WeeklyGoalsPanel contacts={contacts} />
          <div className="border-t border-border/40">
            <DashboardOutreachMetrics contacts={contacts} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
