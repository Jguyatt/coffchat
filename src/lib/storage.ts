import type { Contact, OutreachStatus } from "@/lib/types";

export const OUTREACH_STORAGE_KEY = "outreach_contacts";

const STATUS_SET = new Set<string>([
  "not_started",
  "emailed",
  "followed_up",
  "replied",
  "meeting_booked",
  "closed_dead",
]);

/** Normalize one contact object from localStorage or an imported JSON backup. */
export function normalizeStoredContactItem(item: unknown): Contact | null {
  if (!item || typeof item !== "object") return null;
  const o = { ...(item as Record<string, unknown>) };
  delete o.photoDataUrl;
  const c = o as Partial<Contact> & { id?: string };
  if (typeof c.id !== "string" || !c.id.trim()) return null;
  if (typeof c.school !== "string") c.school = "";
  if (typeof c.emailVerified !== "boolean") c.emailVerified = false;
  if (c.emailVerificationStatus === undefined) c.emailVerificationStatus = null;
  if (typeof c.firstName !== "string") c.firstName = "";
  if (typeof c.lastName !== "string") c.lastName = "";
  if (typeof c.firm !== "string") c.firm = "";
  if (typeof c.title !== "string") c.title = "";
  if (typeof c.email !== "string") c.email = "";
  if (typeof c.linkedInUrl !== "string") c.linkedInUrl = "";
  if (typeof c.notes !== "string") c.notes = "";
  const st = c.status;
  c.status = typeof st === "string" && STATUS_SET.has(st) ? (st as OutreachStatus) : "not_started";
  if (typeof c.createdAt !== "string") c.createdAt = new Date().toISOString();
  if (typeof c.updatedAt !== "string") c.updatedAt = c.createdAt;
  if (!Array.isArray(c.activities)) c.activities = [];
  return c as Contact;
}

export function loadContacts(): Contact[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OUTREACH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeStoredContactItem)
      .filter((c): c is Contact => c !== null);
  } catch {
    return [];
  }
}

export function saveContacts(contacts: Contact[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(contacts));
}
