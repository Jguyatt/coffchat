import type { Contact } from "@/lib/types";

export const OUTREACH_STORAGE_KEY = "outreach_contacts";

export function loadContacts(): Contact[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OUTREACH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const o = { ...(item as Record<string, unknown>) };
      delete o.photoDataUrl;
      const c = o as Contact;
      if (typeof c.school !== "string") c.school = "";
      if (typeof c.emailVerified !== "boolean") c.emailVerified = false;
      if (c.emailVerificationStatus === undefined) c.emailVerificationStatus = null;
      return c;
    });
  } catch {
    return [];
  }
}

export function saveContacts(contacts: Contact[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(contacts));
}
