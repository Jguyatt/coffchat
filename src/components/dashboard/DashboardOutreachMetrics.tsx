"use client";

import { computeDashboardMetrics } from "@/lib/outreach-helpers";
import type { Contact } from "@/lib/types";

function Tile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="min-w-0 py-4 sm:py-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-[1.75rem]">
        {value}
      </p>
      {hint ? (
        <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function DashboardOutreachMetrics({ contacts }: { contacts: Contact[] }) {
  const m = computeDashboardMetrics(contacts);

  return (
    <div className="flex flex-col">
      <div className="border-b border-border/40 px-6 py-6 sm:px-10 sm:py-7">
        <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          Pipeline overview
        </h2>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Snapshot of your book — rates use contacts in outreach (emailed onward).
        </p>
      </div>
      <div className="grid gap-x-8 gap-y-0 px-6 pb-8 pt-2 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 lg:pb-10">
        <Tile
          label="Reply rate"
          value={`${m.replyRate}%`}
          hint="Replied or meeting ÷ in outreach"
        />
        <Tile
          label="Chat conversion"
          value={`${m.meetingConversionRate}%`}
          hint="Chats booked ÷ in outreach"
        />
        <Tile label="In outreach" value={m.inOutreach} hint="Emailed stage or later" />
        <Tile label="Total contacts" value={m.total} />
        <Tile
          label="Emails sent"
          value={m.emailsSentActions}
          hint="Contacts with a first move to Emailed (re-toggles don’t add)"
        />
        <Tile
          label="Follow-ups sent"
          value={m.followUpActions}
          hint="Contacts with a first move to Followed up"
        />
        <Tile label="Chats booked" value={m.meetingsBooked} />
        <Tile label="Replied" value={m.repliedOnly} hint="Status = Replied" />
      </div>
    </div>
  );
}
