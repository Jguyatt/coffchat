"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { AppShell } from "@/components/AppShell";
import { ChatLogDialog } from "@/components/chats/ChatLogDialog";
import { ContactsHighlights } from "@/components/contacts/ContactsHighlights";
import { FirmDetailDialog } from "@/components/firms/FirmDetailDialog";
import { useChatLog } from "@/context/chat-log-context";
import { useOutreach } from "@/context/outreach-context";
import {
  chatLogsForFirmContacts,
  contactedAtFirmKey,
  contactsAtFirmKey,
} from "@/lib/firm-queries";
import {
  topFirmRowsByChats,
  topSchoolsByChats,
} from "@/lib/outreach-highlights";
import { loadUserFirms } from "@/lib/user-firms-storage";
import { contactDisplayName } from "@/lib/outreach-helpers";
import { todayYmd } from "@/lib/chat-dates";
import type { ChatLogEntry } from "@/lib/types";
import type { FirmStatRow } from "@/lib/toronto-firms";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageSquarePlus, Pencil, Trash2 } from "lucide-react";
import type { ChatLogInput } from "@/hooks/useChatLog";

function reminderTone(ymd: string | null): "overdue" | "soon" | "ok" | null {
  if (!ymd) return null;
  const t = todayYmd();
  if (ymd < t) return "overdue";
  if (ymd <= addDaysYmd(t, 14)) return "soon";
  return "ok";
}

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function ChatsPageInner() {
  const { contacts, hydrated: outreachHydrated } = useOutreach();
  const [userFirms] = useState(() => loadUserFirms());
  const [selectedFirm, setSelectedFirm] = useState<FirmStatRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ChatLogEntry | null>(null);
  const searchParams = useSearchParams();
  const contactParam = searchParams.get("contactId");

  const {
    chats,
    hydrated: chatsHydrated,
    addChat,
    updateChat,
    deleteChat,
    reminderQueue,
  } = useChatLog();

  const topFirms = useMemo(
    () => topFirmRowsByChats(contacts, chats, userFirms, 3),
    [contacts, chats, userFirms]
  );

  const topSchools = useMemo(
    () => topSchoolsByChats(contacts, chats, 3),
    [contacts, chats]
  );

  const firmDetail = useMemo(() => {
    if (!selectedFirm) return null;
    const at = contactsAtFirmKey(contacts, selectedFirm.key);
    const contacted = contactedAtFirmKey(contacts, selectedFirm.key);
    const ids = new Set(at.map((c) => c.id));
    const list = chatLogsForFirmContacts(chats, ids).sort(
      (a, b) =>
        new Date(b.happenedAt).getTime() - new Date(a.happenedAt).getTime()
    );
    return { contactsAtFirm: at, contactedPeople: contacted, chats: list };
  }, [selectedFirm, contacts, chats]);

  useEffect(() => {
    if (!chatsHydrated || !outreachHydrated) return;
    if (contactParam && contacts.some((c) => c.id === contactParam)) {
      queueMicrotask(() => {
        setEditing(null);
        setDialogOpen(true);
      });
    }
  }, [contactParam, chatsHydrated, outreachHydrated, contacts]);

  function handleSave(input: ChatLogInput, id?: string) {
    if (id) updateChat(id, input);
    else addChat(input);
  }

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(entry: ChatLogEntry) {
    setEditing(entry);
    setDialogOpen(true);
  }

  if (!chatsHydrated || !outreachHydrated) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-3xl space-y-8 pb-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Chats
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Coffee chats and calls you want to remember — separate from the
              pipeline board. Add notes and set a follow-up date if you want a
              nudge in a few months.
            </p>
          </div>
          <Button type="button" onClick={openNew} className="shrink-0 gap-2">
            <MessageSquarePlus className="size-4" />
            Log chat
          </Button>
        </div>

        {topFirms.length > 0 || topSchools.length > 0 ? (
          <ContactsHighlights
            variant="chats"
            firms={topFirms}
            schools={topSchools}
            onFirmClick={setSelectedFirm}
          />
        ) : null}

        {reminderQueue.length > 0 ? (
          <section
            aria-label="Upcoming follow-ups"
            className="overflow-hidden rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] px-5 py-4 sm:px-6"
          >
            <h2 className="text-sm font-semibold text-foreground">
              Follow-up reminders (next 60 days)
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {reminderQueue.map((c) => {
                const contact = c.contactId
                  ? contacts.find((x) => x.id === c.contactId)
                  : null;
                const tone = reminderTone(c.followUpReminderDate);
                return (
                  <li key={c.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span
                      className={cn(
                        "font-medium tabular-nums",
                        tone === "overdue" && "text-destructive",
                        tone === "soon" && "text-amber-800 dark:text-amber-200"
                      )}
                    >
                      {c.followUpReminderDate}
                    </span>
                    <span className="text-muted-foreground">—</span>
                    <button
                      type="button"
                      className="text-left font-medium text-foreground underline-offset-4 hover:underline"
                      onClick={() => openEdit(c)}
                    >
                      {contact
                        ? contactDisplayName(contact)
                        : "Unlinked chat"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section
          aria-label="Chat log"
          className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]"
        >
          <div className="border-b border-border/40 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold">All chats</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Newest first. Link a contact to jump back to their pipeline card.
            </p>
          </div>
          <div className="divide-y divide-border/40">
            {chats.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-muted-foreground sm:px-6">
                No chats yet. Use “Log chat” after a coffee or call.
              </p>
            ) : (
              chats.map((entry) => {
                const contact = entry.contactId
                  ? contacts.find((x) => x.id === entry.contactId)
                  : null;
                const tone = reminderTone(entry.followUpReminderDate);
                return (
                  <article
                    key={entry.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {format(new Date(entry.happenedAt), "MMM d, yyyy")}
                      </p>
                      <p className="mt-1 font-medium text-foreground">
                        {contact ? (
                          <Link
                            href={`/contacts/${contact.id}`}
                            className="hover:underline"
                          >
                            {contactDisplayName(contact)}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">
                            No contact linked
                          </span>
                        )}
                        {contact?.firm ? (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · {contact.firm}
                          </span>
                        ) : null}
                      </p>
                      {entry.notes ? (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                          {entry.notes}
                        </p>
                      ) : null}
                      {entry.followUpReminderDate ? (
                        <p
                          className={cn(
                            "mt-2 text-xs font-medium tabular-nums",
                            tone === "overdue" && "text-destructive",
                            tone === "soon" && "text-amber-700 dark:text-amber-300",
                            tone === "ok" && "text-muted-foreground"
                          )}
                        >
                          Follow up: {entry.followUpReminderDate}
                          {tone === "overdue" ? " (overdue)" : ""}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        aria-label="Edit"
                        onClick={() => openEdit(entry)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 text-destructive hover:text-destructive"
                        aria-label="Delete"
                        onClick={() => {
                          if (
                            typeof window !== "undefined" &&
                            window.confirm("Delete this chat log?")
                          ) {
                            deleteChat(entry.id);
                          }
                        }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <ChatLogDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          contacts={contacts}
          editing={editing}
          defaultContactId={contactParam ?? null}
          onSave={handleSave}
        />

        {selectedFirm && firmDetail ? (
          <FirmDetailDialog
            open={!!selectedFirm}
            onOpenChange={(open) => {
              if (!open) setSelectedFirm(null);
            }}
            row={selectedFirm}
            contactedPeople={firmDetail.contactedPeople}
            contactsAtFirm={firmDetail.contactsAtFirm}
            chats={firmDetail.chats}
          />
        ) : null}
      </div>
    </AppShell>
  );
}

export default function ChatsPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <p className="text-muted-foreground">Loading…</p>
        </AppShell>
      }
    >
      <ChatsPageInner />
    </Suspense>
  );
}
