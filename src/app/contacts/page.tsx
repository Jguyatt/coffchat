"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ContactTable } from "@/components/ContactTable";
import { KanbanBoard } from "@/components/KanbanBoard";
import { FollowUpBanner } from "@/components/FollowUpBanner";
import { FirmDetailDialog } from "@/components/firms/FirmDetailDialog";
import { ContactsHighlights } from "@/components/contacts/ContactsHighlights";
import { useOutreach } from "@/context/outreach-context";
import { useChatLog } from "@/context/chat-log-context";
import { filterContacts } from "@/lib/contact-filters";
import {
  chatLogsForFirmContacts,
  contactedAtFirmKey,
  contactsAtFirmKey,
} from "@/lib/firm-queries";
import {
  topFirmRowsByOutreach,
  topSchoolsByOutreach,
} from "@/lib/outreach-highlights";
import { loadUserFirms } from "@/lib/user-firms-storage";
import type { OutreachStatus } from "@/lib/types";
import type { FirmStatRow } from "@/lib/toronto-firms";
import {
  ContactsToolbar,
  type SortKey,
} from "@/components/contacts/ContactsToolbar";
import { cn } from "@/lib/utils";

export default function ContactsPage() {
  const { contacts, hydrated } = useOutreach();
  const { chats, hydrated: chatsHydrated } = useChatLog();
  const [userFirms] = useState(() => loadUserFirms());
  const [selectedFirm, setSelectedFirm] = useState<FirmStatRow | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilters, setStatusFilters] = useState<OutreachStatus[]>([]);
  const [sort, setSort] = useState<SortKey>("followUp");
  const [view, setView] = useState<"board" | "table">("table");

  const filtered = useMemo(
    () => filterContacts(contacts, search, statusFilters),
    [contacts, search, statusFilters]
  );

  const topFirms = useMemo(
    () => topFirmRowsByOutreach(contacts, chats, userFirms, 3),
    [contacts, chats, userFirms]
  );

  const topSchools = useMemo(
    () => topSchoolsByOutreach(contacts, 3),
    [contacts]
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

  if (!hydrated || !chatsHydrated) {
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
      <div className="mx-auto max-w-[1600px] space-y-8">
        <ContactsToolbar
          search={search}
          onSearchChange={setSearch}
          statusFilters={statusFilters}
          onStatusFiltersChange={setStatusFilters}
          sort={sort}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
          totalCount={contacts.length}
          filteredCount={filtered.length}
          highlights={
            topFirms.length > 0 || topSchools.length > 0 ? (
              <ContactsHighlights
                firms={topFirms}
                schools={topSchools}
                onFirmClick={setSelectedFirm}
              />
            ) : undefined
          }
        />

        <FollowUpBanner />

        <div
          className={cn(
            "min-h-[320px]",
            view === "board" &&
              "rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-4 ring-1 ring-black/[0.04]"
          )}
        >
          {view === "board" ? (
            <KanbanBoard contacts={filtered} />
          ) : (
            <ContactTable
              contacts={filtered}
              sort={sort}
              totalCount={contacts.length}
            />
          )}
        </div>
      </div>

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
    </AppShell>
  );
}
