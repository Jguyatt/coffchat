"use client";

import { Trophy } from "lucide-react";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const MOCK_ROWS: {
  rank: number;
  name: string;
  school: string;
  chats: number;
  sentEmails: number;
  conversionRate: number;
  spotlight?: boolean;
}[] = [
  {
    rank: 1,
    name: "Ethan Cho",
    school: "Western University",
    chats: 24,
    sentEmails: 18,
    conversionRate: 78,
    spotlight: true,
  },
  {
    rank: 2,
    name: "Maya Patel",
    school: "University of Toronto",
    chats: 19,
    sentEmails: 22,
    conversionRate: 62,
  },
  {
    rank: 3,
    name: "Chris Okonkwo",
    school: "Queen's University",
    chats: 16,
    sentEmails: 20,
    conversionRate: 55,
  },
  {
    rank: 4,
    name: "Alex Rivera",
    school: "McGill University",
    chats: 14,
    sentEmails: 19,
    conversionRate: 48,
  },
  {
    rank: 5,
    name: "Samira Hassan",
    school: "University of Waterloo",
    chats: 11,
    sentEmails: 15,
    conversionRate: 44,
  },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
}

/**
 * Static demo — matches `/leaderboard` table (fake names).
 */
export function LandingLeaderboardPreview() {
  return (
    <div className="mx-auto max-w-[980px] space-y-6" aria-hidden>
      <div className="flex items-center gap-2 text-foreground">
        <Trophy className="size-5 text-muted-foreground" strokeWidth={1.75} />
        <h3 className="text-lg font-semibold tracking-tight">Leaderboard</h3>
        <span className="rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Demo
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border/60 hover:bg-transparent">
              <TableHead className="h-11 px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                Place
              </TableHead>
              <TableHead className="h-11 min-w-[200px] px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                Name
              </TableHead>
              <TableHead className="h-11 min-w-[160px] px-4 text-[11px] uppercase tracking-wider text-muted-foreground">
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
            {MOCK_ROWS.map((row) => (
              <TableRow
                key={row.name}
                className={cn(
                  "border-border/40",
                  row.spotlight &&
                    "bg-[color-mix(in_srgb,var(--muted)_35%,transparent)]"
                )}
              >
                <TableCell className="px-4">
                  <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-muted/60 px-2 py-1 text-xs font-semibold tabular-nums text-foreground">
                    #{row.rank}
                  </span>
                </TableCell>
                <TableCell className="px-4 text-[13px] font-medium text-foreground">
                  <span className="flex items-center gap-3">
                    <Avatar className="size-8 rounded-lg ring-1 ring-border/60">
                      <AvatarFallback
                        className={cn(
                          "rounded-lg text-[11px] font-semibold",
                          row.spotlight
                            ? "bg-foreground/[0.06] text-foreground"
                            : "bg-muted text-foreground"
                        )}
                      >
                        {initials(row.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span>{row.name}</span>
                  </span>
                </TableCell>
                <TableCell className="px-4 text-[13px] text-muted-foreground">
                  <span className="flex items-center gap-3">
                    <SchoolLogo school={row.school} size={28} objectFit="contain" />
                    <span className="text-foreground/90">{row.school}</span>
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
      <p className="text-center text-[12px] text-muted-foreground">
        Sample rankings. In the app, yours come from logged chats and outreach.
      </p>
    </div>
  );
}
