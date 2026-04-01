import type { Contact } from "@/lib/types";
import { normalizeStoredContactItem } from "@/lib/storage";

export function parseContactsBackupJson(text: string):
  | { ok: true; contacts: Contact[] }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: "Invalid JSON." };
  }
  if (!Array.isArray(parsed)) {
    return { ok: false, error: "File must be a JSON array of contacts." };
  }
  const contacts: Contact[] = [];
  for (const item of parsed) {
    const c = normalizeStoredContactItem(item);
    if (c) contacts.push(c);
  }
  if (contacts.length === 0) {
    return { ok: false, error: "No valid contacts found in file." };
  }
  return { ok: true, contacts };
}
