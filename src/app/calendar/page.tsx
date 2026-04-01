"use client";

import { AppShell } from "@/components/AppShell";
import { ConsistencyCalendar } from "@/components/dashboard/ConsistencyCalendar";
import { useOutreach } from "@/context/outreach-context";

export default function CalendarPage() {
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
      <div className="mx-auto w-full max-w-6xl space-y-8 pb-8 lg:max-w-7xl lg:space-y-10">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Calendar
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            See when you stayed active on outreach — pulled from your contacts
            and activity log.
          </p>
        </div>
        <ConsistencyCalendar contacts={contacts} />
      </div>
    </AppShell>
  );
}
