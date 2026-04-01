"use client";

import type { Contact } from "@/lib/types";
import { contactDisplayName } from "@/lib/outreach-helpers";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function initials(c: Contact): string {
  const a = c.firstName.trim().charAt(0);
  const b = c.lastName.trim().charAt(0);
  if (a && b) return (a + b).toUpperCase();
  const name = contactDisplayName(c);
  if (name.length >= 2) return name.slice(0, 2).toUpperCase();
  return name.slice(0, 1).toUpperCase() || "?";
}

const PALETTES = [
  "bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-100",
  "bg-stone-200 text-stone-900 dark:bg-stone-800/90 dark:text-stone-100",
  "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100",
  "bg-orange-100 text-orange-900 dark:bg-orange-950/80 dark:text-orange-100",
  "bg-neutral-200 text-neutral-900 dark:bg-neutral-800/90 dark:text-neutral-100",
  "bg-rose-100 text-rose-900 dark:bg-rose-950/80 dark:text-rose-100",
];

function paletteFor(contact: Contact): string {
  const s = contact.id;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i)) % PALETTES.length;
  return PALETTES[h];
}

export function ContactInitialsAvatar({
  contact,
  size = "default",
  className,
}: {
  contact: Contact;
  size?: "sm" | "default";
  className?: string;
}) {
  return (
    <Avatar
      size={size === "sm" ? "sm" : "default"}
      className={cn(
        "rounded-lg ring-1 ring-border/60 dark:ring-border/40",
        size === "sm" ? "size-8 rounded-md" : "size-9 rounded-lg",
        className
      )}
    >
      <AvatarFallback
        className={cn(
          "rounded-[inherit] text-xs font-semibold",
          paletteFor(contact)
        )}
      >
        {initials(contact)}
      </AvatarFallback>
    </Avatar>
  );
}
