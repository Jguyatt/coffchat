"use client";

import { ExternalLink, ChevronDown } from "lucide-react";
import type { Contact } from "@/lib/types";
import {
  contactDisplayName,
  daysSince,
  isOverdue,
} from "@/lib/outreach-helpers";
import { STATUS_BADGE_STYLES } from "@/components/StatusBadge";
import { STATUS_LABELS, type OutreachStatus } from "@/lib/types";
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
import { LANDING_CONTACT_MOCKS } from "@/components/landing/landing-contact-mocks";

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

/** Read-only status control — matches `StatusStagePopover` trigger styling. */
function StaticStatusTrigger({ status }: { status: OutreachStatus }) {
  return (
    <span
      className={cn(
        "pointer-events-none inline-flex max-w-full items-center gap-1 font-medium",
        "h-6 min-h-6 rounded-md px-2 py-0 text-[11px] font-semibold leading-none",
        STATUS_BADGE_STYLES[status]
      )}
      aria-hidden
    >
      <span className="truncate">{STATUS_LABELS[status]}</span>
      <ChevronDown className="size-3 shrink-0 opacity-60" aria-hidden />
    </span>
  );
}

function PreviewRow({ c }: { c: Contact }) {
  const d = daysSince(c.lastContactAt);
  const overdue = !!c.followUpDueDate && isOverdue(c.followUpDueDate);
  const fu = followUpPresentation(c.followUpDueDate, overdue);

  return (
    <TableRow className="group border-border/50 transition-colors hover:bg-muted/40">
      <TableCell className="px-4 py-3 align-middle">
        <div className="flex items-center gap-3">
          <ContactInitialsAvatar contact={c} size="sm" />
          <div className="min-w-0">
            <div className="text-[13px] font-semibold leading-tight text-foreground">
              {contactDisplayName(c)}
            </div>
            {c.email ? (
              <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
                <span className="min-w-0 truncate">{c.email}</span>
                <EmailVerifiedBadge contact={c} compact />
              </div>
            ) : null}
          </div>
        </div>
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
          {c.title || <span className="text-muted-foreground">—</span>}
        </span>
      </TableCell>
      <TableCell className="px-4 py-3 align-middle">
        <StaticStatusTrigger status={c.status} />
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
          <span
            className="inline-flex rounded-md p-1.5 text-muted-foreground opacity-60"
            aria-hidden
          >
            <ExternalLink className="size-4" />
          </span>
        ) : (
          <span className="inline-block w-7" />
        )}
      </TableCell>
    </TableRow>
  );
}

/**
 * Pixel-aligned with `ContactTable` — static demo rows only (no navigation / popovers).
 */
export function LandingContactTablePreview() {
  return (
    <div
      className="pointer-events-none select-none overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] ring-1 ring-black/[0.04]"
      aria-hidden
    >
      <div className="overflow-x-auto">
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
            {LANDING_CONTACT_MOCKS.map((c) => (
              <PreviewRow key={c.id} c={c} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
