import type { ChatLogEntry, Contact } from "@/lib/types";

export function contactsAtFirmKey(contacts: Contact[], firmKey: string): Contact[] {
  const k = firmKey.toLowerCase();
  return contacts.filter((c) => c.firm.trim().toLowerCase() === k);
}

export function contactedAtFirmKey(contacts: Contact[], firmKey: string): Contact[] {
  return contactsAtFirmKey(contacts, firmKey).filter((c) => c.status !== "not_started");
}

export function chatLogsForFirmContacts(
  chats: ChatLogEntry[],
  contactIdsAtFirm: Set<string>
): ChatLogEntry[] {
  return chats.filter((ch) => ch.contactId != null && contactIdsAtFirm.has(ch.contactId));
}
