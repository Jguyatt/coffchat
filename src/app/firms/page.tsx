"use client";

import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { FirmDetailDialog } from "@/components/firms/FirmDetailDialog";
import { FirmLogo } from "@/components/firms/FirmLogo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useChatLog } from "@/context/chat-log-context";
import { useOutreach } from "@/context/outreach-context";
import {
  chatLogsForFirmContacts,
  contactedAtFirmKey,
  contactsAtFirmKey,
} from "@/lib/firm-queries";
import { topFirmRowsByOutreach } from "@/lib/outreach-highlights";
import {
  buildFirmStats,
  type FirmCategory,
  type FirmStatRow,
} from "@/lib/toronto-firms";
import { addUserFirm, loadUserFirms, saveUserFirms } from "@/lib/user-firms-storage";
import { cn } from "@/lib/utils";
import { Plus, Search, Upload } from "lucide-react";

const CATEGORY_LABEL: Record<FirmCategory, string> = {
  major_bank: "Major banks",
  boutique: "Boutiques & independents",
  pe: "Private equity & alternatives",
  other: "Other firms (from your contacts & saved)",
};

function groupRowsByCategory(rows: FirmStatRow[]): Map<FirmCategory, FirmStatRow[]> {
  const m = new Map<FirmCategory, FirmStatRow[]>();
  for (const row of rows) {
    const list = m.get(row.category) ?? [];
    list.push(row);
    m.set(row.category, list);
  }
  for (const list of m.values()) {
    list.sort((a, b) => {
      if (b.contactedCount !== a.contactedCount) {
        return b.contactedCount - a.contactedCount;
      }
      return a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      });
    });
  }
  return m;
}

export default function FirmsPage() {
  const { contacts, hydrated: outreachHydrated } = useOutreach();
  const { chats, hydrated: chatsHydrated } = useChatLog();
  const [selectedFirm, setSelectedFirm] = useState<FirmStatRow | null>(null);
  const [userFirms, setUserFirms] = useState(() => loadUserFirms());
  const [search, setSearch] = useState("");
  const [newFirm, setNewFirm] = useState("");
  const [buildMessage, setBuildMessage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const { rows, noFirmContactedCount, totalContactedWithFirm } = useMemo(
    () => buildFirmStats(contacts, userFirms),
    [contacts, userFirms]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.displayName.toLowerCase().includes(q) ||
        r.key.includes(q)
    );
  }, [rows, search]);

  const byCategory = useMemo(() => groupRowsByCategory(filteredRows), [filteredRows]);

  const topThreeFirms = useMemo(
    () => topFirmRowsByOutreach(contacts, chats, userFirms, 3).map((s) => s.row),
    [contacts, chats, userFirms]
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

  const categoryOrder: FirmCategory[] = [
    "major_bank",
    "boutique",
    "pe",
    "other",
  ];

  if (!outreachHydrated || !chatsHydrated) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center text-[13px] text-muted-foreground">
          Loading…
        </div>
      </AppShell>
    );
  }

  function persistUserFirms(next: string[]) {
    setUserFirms(next);
    saveUserFirms(next);
  }

  function addFirmNames(names: string[]) {
    let next = userFirms;
    let added = 0;
    for (const name of names) {
      const updated = addUserFirm(name, next);
      if (updated !== next) {
        next = updated;
        added += 1;
      }
    }
    if (next !== userFirms) {
      persistUserFirms(next);
    }
    return added;
  }

  function addManualFirm() {
    const name = newFirm.trim();
    if (!name) return;
    const next = addUserFirm(name, userFirms);
    if (next === userFirms) {
      setBuildMessage("Firm already in list.");
      return;
    }
    persistUserFirms(next);
    setNewFirm("");
    setBuildMessage(`Added 1 firm.`);
  }

  function parseFirmNamesFromText(text: string): string[] {
    return text
      .split(/[\n,;]+/g)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function handleImportFile(file: File) {
    try {
      const text = await file.text();
      const names = parseFirmNamesFromText(text);
      if (names.length === 0) {
        setBuildMessage("No firm names found in file.");
        return;
      }
      const added = addFirmNames(names);
      setBuildMessage(
        added > 0 ? `Added ${added} firm${added === 1 ? "" : "s"} from file.` : "No new firms added."
      );
    } catch {
      setBuildMessage("Could not read file.");
    }
  }

  async function onImportChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await handleImportFile(file);
  }

  function firmNameFromFilename(filename: string): string {
    const withoutExt = filename.replace(/\.[^/.]+$/, "");
    return withoutExt
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function onDropImages(e: DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    if (!files.length) return;
    const names = files.map((f) => firmNameFromFilename(f.name)).filter(Boolean);
    const added = addFirmNames(names);
    setBuildMessage(
      added > 0
        ? `Added ${added} firm${added === 1 ? "" : "s"} from dropped file names.`
        : "No new firms added."
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[960px] space-y-6">
        <header className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Firms
          </h1>
          <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Toronto banks, boutiques, and PE names (curated), plus any company on your
            contacts. Counts are people you&apos;ve started outreach with (not still{" "}
            <span className="text-foreground/80">Not started</span>). Click a row for
            three IB/PE internship ideas (2027 summer timing), your contacts there, and
            chat logs.{" "}
            <Link
              href="/contacts"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Contacts
            </Link>
          </p>
        </header>

        <section className="rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-4 ring-1 ring-black/[0.04] dark:ring-white/[0.06] md:p-5">
          <h2 className="text-[14px] font-semibold text-foreground">Build your firm list</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Add firms manually, import CSV/text, or drop logo/image files (names come from filenames).
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Input
              value={newFirm}
              onChange={(e) => setNewFirm(e.target.value)}
              placeholder="Type a firm name…"
              className="h-9"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addManualFirm();
                }
              }}
            />
            <Button type="button" className="h-9 gap-1.5" onClick={addManualFirm}>
              <Plus className="size-3.5" />
              Add
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className="sr-only"
              onChange={(e) => void onImportChange(e)}
            />
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5"
              onClick={() => importInputRef.current?.click()}
            >
              <Upload className="size-3.5" />
              Import CSV/TXT
            </Button>
          </div>
          <button
            type="button"
            className={cn(
              "mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-[12px] text-muted-foreground transition-colors",
              dragActive
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border/60 bg-muted/20 hover:bg-muted/40"
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setDragActive(false);
            }}
            onDrop={onDropImages}
          >
            Drop images/files here to add firms by filename
          </button>
          {buildMessage ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{buildMessage}</p>
          ) : null}
          <p className="mt-2 text-[12px] text-muted-foreground">
            Saved firms: <span className="tabular-nums text-foreground">{userFirms.length}</span>
          </p>
        </section>

        {topThreeFirms.length > 0 ? (
          <section className="rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-4 ring-1 ring-black/[0.04] dark:ring-white/[0.06] md:p-5">
            <h2 className="mb-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Top firms (chats & outreach)
            </h2>
            <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {topThreeFirms.map((row, i) => (
                <li key={row.key} className="min-w-0 flex-1 sm:min-w-[200px]">
                  <button
                    type="button"
                    onClick={() => setSelectedFirm(row)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border/40 bg-background/50 px-3 py-2.5 text-left transition-colors hover:bg-muted/50"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/60 text-[11px] font-semibold tabular-nums text-muted-foreground">
                      {i + 1}
                    </span>
                    <FirmLogo
                      firmKey={row.key}
                      displayName={row.displayName}
                      size={32}
                    />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
                      {row.displayName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search firms…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl border-border/60 bg-background/80 pl-9 pr-3 text-[13px] shadow-sm"
              aria-label="Search firms"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-5 ring-1 ring-black/[0.04] dark:ring-white/[0.06] md:p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-border/40 pb-3">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Contacted by firm
            </span>
            <span className="text-[12px] text-muted-foreground">
              {search.trim()
                ? `${filteredRows.length} shown · ${rows.length} total`
                : `${totalContactedWithFirm} with a firm${
                    noFirmContactedCount > 0
                      ? ` · ${noFirmContactedCount} contacted with no firm`
                      : ""
                  }`}
            </span>
          </div>

          {filteredRows.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-muted-foreground">
              No firms match &quot;{search.trim()}&quot;.
            </p>
          ) : (
            <div className="space-y-8">
              {categoryOrder.map((cat) => {
                const sectionRows = byCategory.get(cat);
                if (!sectionRows?.length) return null;

                return (
                  <section key={cat} className="space-y-2">
                    <h2 className="text-[12px] font-semibold text-foreground">
                      {CATEGORY_LABEL[cat]}
                    </h2>
                    <ul className="divide-y divide-border/50 rounded-xl border border-border/40 bg-background/40">
                      {sectionRows.map((row) => (
                        <li key={row.key} className="first:rounded-t-xl last:rounded-b-xl">
                          <button
                            type="button"
                            onClick={() => setSelectedFirm(row)}
                            className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/50 md:px-4"
                          >
                            <span className="flex min-w-0 flex-1 items-center gap-3">
                              <FirmLogo
                                firmKey={row.key}
                                displayName={row.displayName}
                                size={36}
                              />
                              <span className="truncate text-[13px] text-foreground">
                                {row.displayName}
                              </span>
                            </span>
                            <span
                              className={cn(
                                "shrink-0 tabular-nums text-[13px] font-medium",
                                row.contactedCount > 0
                                  ? "text-foreground"
                                  : "text-muted-foreground/70"
                              )}
                            >
                              {row.contactedCount}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}

          {noFirmContactedCount > 0 && (
            <p className="mt-6 text-[12px] text-muted-foreground">
              Add a firm on each contact in{" "}
              <Link
                href="/contacts"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Contacts
              </Link>{" "}
              to include them here.
            </p>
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
