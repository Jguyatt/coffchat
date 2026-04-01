"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LeaderboardRowDTO } from "@/lib/leaderboard-api";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
}

export default function LeaderboardPage() {
  const { user, isLoaded: clerkLoaded } = useUser();
  const [rows, setRows] = useState<LeaderboardRowDTO[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [schoolDialogOpen, setSchoolDialogOpen] = useState(false);
  const [schoolDraft, setSchoolDraft] = useState("");
  const [schoolSaving, setSchoolSaving] = useState(false);

  const loadRows = useCallback(async () => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoadError(null);
    try {
      const res = await fetch("/api/leaderboard", { credentials: "same-origin" });
      const data = (await res.json()) as {
        rows?: LeaderboardRowDTO[];
        configured?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setLoadError(data.error || "Could not load leaderboard");
        setRows([]);
        return;
      }
      if (data.configured === false) {
        setConfigured(false);
        setRows([]);
        return;
      }
      setConfigured(true);
      setRows(Array.isArray(data.rows) ? data.rows : []);
    } catch {
      setLoadError("Network error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!clerkLoaded) return;
    void loadRows();
  }, [clerkLoaded, loadRows]);

  useEffect(() => {
    const onUpdate = () => void loadRows();
    window.addEventListener("leaderboard-updated", onUpdate);
    return () => window.removeEventListener("leaderboard-updated", onUpdate);
  }, [loadRows]);

  function openSchoolEditor(row: LeaderboardRowDTO) {
    setSchoolDraft(row.school || "");
    setSchoolDialogOpen(true);
  }

  async function saveSchool() {
    setSchoolSaving(true);
    try {
      const res = await fetch("/api/leaderboard/me", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ school: schoolDraft }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setLoadError(d.error || "Could not save");
        return;
      }
      setSchoolDialogOpen(false);
      await loadRows();
      window.dispatchEvent(new CustomEvent("leaderboard-updated"));
    } catch {
      setLoadError("Could not save");
    } finally {
      setSchoolSaving(false);
    }
  }

  if (!clerkLoaded) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center text-[13px] text-muted-foreground">
          Loading...
        </div>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[980px] space-y-4">
          <h1 className="text-xl font-semibold tracking-tight">Leaderboard</h1>
          <p className="text-[13px] text-muted-foreground">
            Sign in to see the team leaderboard.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[980px] space-y-6">
        <header className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Leaderboard
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Ranked by total chats logged. Conversion = chats / sent emails. Everyone with an
            account appears here after they use the app (stats sync automatically).
          </p>
        </header>

        {!configured && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-900 dark:text-amber-100">
            Leaderboard database is not configured on this server (Supabase env missing).
          </p>
        )}

        {loadError ? (
          <p className="text-[13px] text-destructive">{loadError}</p>
        ) : null}

        <div className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border/60 hover:bg-transparent">
                <TableHead className="h-11 px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Place
                </TableHead>
                <TableHead className="h-11 min-w-[240px] px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="h-11 min-w-[180px] px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  School
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Chats
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Sent emails
                </TableHead>
                <TableHead className="h-11 px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Conversion
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-4 py-8 text-[13px] text-muted-foreground">
                    Loading leaderboard…
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-4 py-8 text-[13px] text-muted-foreground">
                    No entries yet. Open any page while signed in — your row is created
                    automatically within a few seconds.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row, i) => {
                  const rank = i + 1;
                  const conversion =
                    row.sentEmailsCount > 0
                      ? (row.chatsCount / row.sentEmailsCount) * 100
                      : 0;
                  const isSelf = row.clerkUserId === user.id;
                  const schoolLabel = row.school.trim() || "—";

                  return (
                    <TableRow
                      key={row.clerkUserId}
                      className={cn(
                        "border-border/40",
                        isSelf && "bg-muted/25"
                      )}
                    >
                      <TableCell className="px-4">
                        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-muted/60 px-2 py-1 text-xs font-semibold tabular-nums text-foreground">
                          #{rank}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 text-[13px] font-medium text-foreground">
                        <button
                          type="button"
                          className={cn(
                            "flex w-full min-w-0 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                            isSelf && "cursor-pointer hover:opacity-90"
                          )}
                          onClick={() => isSelf && openSchoolEditor(row)}
                          disabled={!isSelf}
                          title={
                            isSelf
                              ? "Click to set your school"
                              : undefined
                          }
                        >
                          <Avatar className="size-8 shrink-0 rounded-lg ring-1 ring-border/60">
                            {row.imageUrl ? (
                              <AvatarImage
                                src={row.imageUrl}
                                alt=""
                                className="rounded-lg object-cover"
                              />
                            ) : null}
                            <AvatarFallback className="rounded-lg bg-emerald-100 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100">
                              {initials(row.displayName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="truncate">{row.displayName}</span>
                            {row.email ? (
                              <span className="truncate text-[12px] font-normal text-muted-foreground">
                                {row.email}
                              </span>
                            ) : null}
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="px-4 text-[13px] text-muted-foreground">
                        <button
                          type="button"
                          className={cn(
                            "flex w-full min-w-0 items-center gap-3 rounded-md text-left",
                            isSelf &&
                              "cursor-pointer hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                          )}
                          onClick={() => isSelf && openSchoolEditor(row)}
                          disabled={!isSelf}
                          title={isSelf ? "Set your school" : undefined}
                        >
                          <SchoolLogo school={schoolLabel} size={28} />
                          <span>{schoolLabel}</span>
                        </button>
                      </TableCell>
                      <TableCell className="px-4 text-[13px] font-semibold tabular-nums text-foreground">
                        {row.chatsCount}
                      </TableCell>
                      <TableCell className="px-4 text-[13px] font-semibold tabular-nums text-foreground">
                        {row.sentEmailsCount}
                      </TableCell>
                      <TableCell className="px-4 text-[13px] tabular-nums text-foreground">
                        {Math.round(conversion)}%
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-[12px] text-muted-foreground">
          Log chats in{" "}
          <Link
            href="/chats"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Chats
          </Link>{" "}
          and move contacts to Emailed/Followed Up in{" "}
          <Link
            href="/contacts"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Contacts
          </Link>{" "}
          to update your stats. Click your name to set your school.
        </p>

        <Dialog open={schoolDialogOpen} onOpenChange={setSchoolDialogOpen}>
          <DialogContent showCloseButton>
            <DialogHeader>
              <DialogTitle>Your school</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 py-1">
              <Label htmlFor="lb-school">University / college</Label>
              <Input
                id="lb-school"
                value={schoolDraft}
                onChange={(e) => setSchoolDraft(e.target.value)}
                placeholder="e.g. University of Toronto"
                maxLength={160}
                className="h-10"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSchoolDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="button" disabled={schoolSaving} onClick={() => void saveSchool()}>
                {schoolSaving ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
