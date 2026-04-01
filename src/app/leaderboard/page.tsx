"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useMemo } from "react";
import { AppShell } from "@/components/AppShell";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import { useChatLog } from "@/context/chat-log-context";
import { useOutreach } from "@/context/outreach-context";
import {
  buildUserLeaderboardRows,
  type LeaderboardUserProfile,
} from "@/lib/leaderboard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function clerkLeaderboardProfileFromUser(
  user: NonNullable<ReturnType<typeof useUser>["user"]>
): LeaderboardUserProfile {
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.username ||
    user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "You";
  const email =
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses?.[0]?.emailAddress ??
    null;
  return {
    userId: user.id,
    name,
    email,
    imageUrl: user.imageUrl ?? null,
  };
}

export default function LeaderboardPage() {
  const { chats, hydrated: chatsHydrated } = useChatLog();
  const { contacts, hydrated: outreachHydrated } = useOutreach();
  const { user, isLoaded: clerkLoaded } = useUser();

  const profile = useMemo((): LeaderboardUserProfile | null => {
    if (!clerkLoaded) return null;
    if (!user) {
      return {
        userId: "anonymous",
        name: "You",
        email: null,
        imageUrl: null,
      };
    }
    return clerkLeaderboardProfileFromUser(user);
  }, [clerkLoaded, user]);

  if (!chatsHydrated || !outreachHydrated || profile === null) {
    return (
      <AppShell>
        <div className="flex min-h-[40vh] items-center justify-center text-[13px] text-muted-foreground">
          Loading...
        </div>
      </AppShell>
    );
  }

  const rows = buildUserLeaderboardRows(contacts, chats, profile);

  function initials(name: string): string {
    const parts = name
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || "?";
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[980px] space-y-6">
        <header className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Leaderboard
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Ranked by total chats logged. Conversion = chats / sent emails.
          </p>
        </header>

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
              {rows.map((row) => (
                <TableRow key={row.userId} className="border-border/40">
                  <TableCell className="px-4">
                    <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-muted/60 px-2 py-1 text-xs font-semibold tabular-nums text-foreground">
                      #{row.rank}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 text-[13px] font-medium text-foreground">
                    <span className="flex items-center gap-3">
                      <Avatar className="size-8 rounded-lg ring-1 ring-border/60">
                        {row.imageUrl ? (
                          <AvatarImage
                            src={row.imageUrl}
                            alt=""
                            className="rounded-lg object-cover"
                          />
                        ) : null}
                        <AvatarFallback className="rounded-lg bg-emerald-100 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100">
                          {initials(row.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate">{row.name}</span>
                        {row.email ? (
                          <span className="truncate text-[12px] font-normal text-muted-foreground">
                            {row.email}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="px-4 text-[13px] text-muted-foreground">
                    <span className="flex items-center gap-3">
                      <SchoolLogo school={row.school} size={28} />
                      <span>{row.school}</span>
                    </span>
                  </TableCell>
                  <TableCell className="px-4 text-[13px] font-semibold tabular-nums text-foreground">
                    {row.chats}
                  </TableCell>
                  <TableCell className="px-4 text-[13px] font-semibold tabular-nums text-foreground">
                    {row.sentEmails}
                  </TableCell>
                  <TableCell className="px-4 text-[13px] tabular-nums text-foreground">
                    {Math.round(row.conversionRate)}%
                  </TableCell>
                </TableRow>
              ))}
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
          to update your stats.
        </p>
      </div>
    </AppShell>
  );
}
