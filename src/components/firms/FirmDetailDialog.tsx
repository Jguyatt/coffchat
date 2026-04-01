"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { contactDisplayName } from "@/lib/outreach-helpers";
import type { ChatLogEntry, Contact } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { FirmLogo } from "@/components/firms/FirmLogo";
import {
  getInternshipsForFirmKey,
  INTERNSHIP_DISCLAIMER,
} from "@/lib/firm-internships";
import type { FirmStatRow } from "@/lib/toronto-firms";

type FirmDetailDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: FirmStatRow | null;
  /** People at this firm you’ve started outreach with */
  contactedPeople: Contact[];
  /** All contacts at this firm (for resolving names on chat entries) */
  contactsAtFirm: Contact[];
  /** Chat logs linked to any contact at this firm, newest first */
  chats: ChatLogEntry[];
};

export function FirmDetailDialog({
  open,
  onOpenChange,
  row,
  contactedPeople,
  contactsAtFirm,
  chats,
}: FirmDetailDialogProps) {
  if (!row) return null;

  const internships = getInternshipsForFirmKey(row.key, row.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="flex max-h-[min(90vh,800px)] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="shrink-0 border-b border-border/40 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <FirmLogo
              firmKey={row.key}
              displayName={row.displayName}
              size={48}
              className="rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-left text-lg leading-snug">
                {row.displayName}
              </DialogTitle>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {contactedPeople.length} contacted
                {chats.length > 0 ? ` · ${chats.length} chat log${chats.length === 1 ? "" : "s"}` : ""}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <section className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Summer 2027 — IB &amp; PE targets
            </h3>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {INTERNSHIP_DISCLAIMER}
            </p>
            <ul className="divide-y divide-border/50 rounded-xl border border-border/40 bg-background/50">
              {internships.map((job) => (
                <li
                  key={`${job.track}-${job.title}`}
                  className="space-y-1 px-3 py-3 first:rounded-t-xl last:rounded-b-xl sm:px-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {job.track}
                    </span>
                    <span className="text-[13px] font-medium text-foreground">
                      {job.title}
                    </span>
                  </div>
                  <p className="text-[12px] leading-snug text-muted-foreground">
                    <span className="font-medium text-foreground/90">
                      Applications:{" "}
                    </span>
                    {job.applicationDue}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Contacted
            </h3>
            {contactedPeople.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border/60 bg-muted/30 px-3 py-4 text-[13px] text-muted-foreground">
                No one at this firm in your pipeline with outreach started yet.
              </p>
            ) : (
              <ul className="divide-y divide-border/50 rounded-xl border border-border/40 bg-background/50">
                {contactedPeople.map((c) => (
                  <li key={c.id} className="flex flex-col gap-0.5 px-3 py-2.5 first:rounded-t-xl last:rounded-b-xl sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <Link
                      href={`/contacts/${c.id}`}
                      className="min-w-0 text-[13px] font-medium text-foreground underline-offset-4 hover:underline"
                    >
                      {contactDisplayName(c)}
                    </Link>
                    <span className="shrink-0 text-[12px] text-muted-foreground">
                      {c.title || "—"} · {STATUS_LABELS[c.status]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-8 space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Chat logs
            </h3>
            {chats.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">
                No coffee chats or calls linked to contacts at this firm. Add them on{" "}
                <Link
                  href="/chats"
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Chats
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-3">
                {chats.map((entry) => {
                  const person = entry.contactId
                    ? contactsAtFirm.find((x) => x.id === entry.contactId)
                    : null;
                  return (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-border/40 bg-background/50 p-3"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {format(new Date(entry.happenedAt), "MMM d, yyyy")}
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-foreground">
                      {entry.contactId ? (
                        <Link
                          href={`/contacts/${entry.contactId}`}
                          className="hover:underline"
                        >
                          {person ? contactDisplayName(person) : "Contact"}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">Unlinked</span>
                      )}
                    </p>
                    {entry.notes ? (
                      <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
                        {entry.notes}
                      </p>
                    ) : null}
                    {entry.followUpReminderDate ? (
                      <p className="mt-2 text-xs font-medium tabular-nums text-muted-foreground">
                        Follow up: {entry.followUpReminderDate}
                      </p>
                    ) : null}
                    <p className="mt-2">
                      <Link
                        href={
                          entry.contactId
                            ? `/chats?contactId=${entry.contactId}`
                            : "/chats"
                        }
                        className="text-[12px] font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        Open in Chats
                      </Link>
                    </p>
                  </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
