"use client";

import Link from "next/link";
import type { Contact } from "@/lib/types";
import { contactDisplayName } from "@/lib/outreach-helpers";
import { StatusBadge } from "@/components/StatusBadge";
import { ContactInitialsAvatar } from "@/components/contacts/ContactInitialsAvatar";
import { FirmPill } from "@/components/contacts/FirmPill";
import { FirmLogo } from "@/components/firms/FirmLogo";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import { cn } from "@/lib/utils";

export function ContactCard({
  contact,
  dragging,
}: {
  contact: Contact;
  dragging?: boolean;
}) {
  return (
    <Link
      href={`/contacts/${contact.id}`}
      className={cn(
        "block rounded-xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_90%,_white_10%)] p-3 ring-1 ring-black/[0.03] transition-[transform,box-shadow,opacity] hover:border-border/80 hover:ring-black/[0.06]",
        dragging && "scale-[1.02] opacity-90 ring-2 ring-foreground/20"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <ContactInitialsAvatar contact={contact} size="sm" />
          <SchoolLogo school={contact.school} size={26} />
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold leading-tight text-foreground">
              {contactDisplayName(contact)}
            </span>
            <StatusBadge status={contact.status} compact className="shrink-0" />
          </div>
          {contact.title ? (
            <p className="line-clamp-2 text-[12px] leading-snug text-muted-foreground">
              {contact.title}
            </p>
          ) : null}
          {contact.school.trim() ? (
            <p className="line-clamp-1 text-[11px] text-muted-foreground">
              {contact.school}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <FirmLogo displayName={contact.firm} size={26} />
            <FirmPill firm={contact.firm} />
          </div>
        </div>
      </div>
    </Link>
  );
}
