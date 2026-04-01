"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Contact } from "@/lib/types";
import {
  contactDisplayName,
  compareDateStrings,
  daysSince,
  isOverdue,
} from "@/lib/outreach-helpers";
import type { SortKey } from "@/components/contacts/ContactsToolbar";
import { StatusStagePopover } from "@/components/contacts/StatusStagePopover";
import { ContactInitialsAvatar } from "@/components/contacts/ContactInitialsAvatar";
import { FirmPill } from "@/components/contacts/FirmPill";
import { FirmLogo } from "@/components/firms/FirmLogo";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import { EmailVerifiedBadge } from "@/components/contacts/EmailVerifiedBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

function followUpPresentation(
  due: string | null | undefined,
  overdue: boolean
): { label: string; className: string } {
  if (!due) {
    return {
      label: "—",
      className:
        "border-border/80 bg-muted/40 text-muted-foreground dark:bg-muted/30",
    };
  }
  if (overdue) {
    return {
      label: due,
      className:
        "border-red-200/80 bg-red-50 text-red-900 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-100",
    };
  }
  return {
    label: due,
    className:
      "border-emerald-200/80 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-100",
  };
}

export function ContactTable({
  contacts,
  sort,
  totalCount,
}: {
  contacts: Contact[];
  sort: SortKey;
  totalCount: number;
}) {
  const rows = useMemo(() => {
    const list = [...contacts];
    if (sort === "name") {
      list.sort((a, b) =>
        contactDisplayName(a).localeCompare(contactDisplayName(b))
      );
    } else if (sort === "firm") {
      list.sort((a, b) => a.firm.localeCompare(b.firm));
    } else {
      list.sort((a, b) => {
        const ad = a.followUpDueDate ?? "9999-12-31";
        const bd = b.followUpDueDate ?? "9999-12-31";
        return compareDateStrings(ad, bd);
      });
    }
    return list;
  }, [contacts, sort]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border/60 hover:bg-transparent">
            <TableHead className="h-11 min-w-[200px] px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Contact
            </TableHead>
            <TableHead className="h-11 min-w-[140px] px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              School
            </TableHead>
            <TableHead className="h-11 px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Firm
            </TableHead>
            <TableHead className="h-11 min-w-[160px] px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Title
            </TableHead>
            <TableHead className="h-11 px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="h-11 whitespace-nowrap px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Last touch
            </TableHead>
            <TableHead className="h-11 whitespace-nowrap px-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Follow-up
            </TableHead>
            <TableHead className="h-11 w-[48px] px-4 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <span className="sr-only">LinkedIn</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={8}
                className="py-16 text-center text-[13px] text-muted-foreground"
              >
                {totalCount === 0
                  ? "No contacts yet. Add your first contact to get started."
                  : "No contacts match your search or filters."}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((c) => {
              const d = daysSince(c.lastContactAt);
              const overdue =
                !!c.followUpDueDate && isOverdue(c.followUpDueDate);
              const fu = followUpPresentation(c.followUpDueDate, overdue);
              return (
                <TableRow
                  key={c.id}
                  className="group border-border/50 transition-colors hover:bg-muted/40"
                >
                  <TableCell className="px-4 py-3 align-middle">
                    <Link
                      href={`/contacts/${c.id}`}
                      className="flex items-center gap-3"
                    >
                      <ContactInitialsAvatar contact={c} size="sm" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold leading-tight text-foreground group-hover:underline">
                          {contactDisplayName(c)}
                        </div>
                        {c.email ? (
                          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
                            <span className="min-w-0 truncate">{c.email}</span>
                            <EmailVerifiedBadge contact={c} compact />
                          </div>
                        ) : null}
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-[180px] px-4 py-3 align-middle">
                    <div className="flex items-center gap-2.5">
                      <SchoolLogo school={c.school} size={28} />
                      <span
                        className="line-clamp-2 text-[12px] leading-snug text-foreground/90"
                        title={c.school || undefined}
                      >
                        {c.school.trim() ? (
                          c.school
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[220px] px-4 py-3 align-middle">
                    <div className="flex items-center gap-2.5">
                      <FirmLogo displayName={c.firm} size={28} />
                      <FirmPill firm={c.firm} />
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[240px] px-4 py-3 align-middle">
                    <span
                      className="line-clamp-2 text-[13px] leading-snug text-foreground/90"
                      title={c.title}
                    >
                      {c.title || (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 align-middle">
                    <StatusStagePopover contact={c} compact />
                  </TableCell>
                  <TableCell className="px-4 py-3 align-middle">
                    <span className="text-[13px] tabular-nums text-muted-foreground">
                      {d != null ? `${d}d` : "—"}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 align-middle">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums",
                        fu.className
                      )}
                    >
                      {fu.label}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right align-middle">
                    {c.linkedInUrl ? (
                      <a
                        href={c.linkedInUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        aria-label="Open LinkedIn"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    ) : (
                      <span className="inline-block w-7" />
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
