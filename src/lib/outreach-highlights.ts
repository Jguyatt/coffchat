import type { ChatLogEntry, Contact } from "./types";
import { contactsAtFirmKey } from "./firm-queries";
import type { FirmStatRow } from "./toronto-firms";
import { buildFirmStats } from "./toronto-firms";

export type ScoredFirmRow = {
  row: FirmStatRow;
  chatCount: number;
  contactedCount: number;
};

/**
 * Same ranking as Firms → “Top firms”: chat logs first, then contacted count.
 */
export function topFirmRowsByOutreach(
  contacts: Contact[],
  chats: ChatLogEntry[],
  userFirms: string[],
  limit = 3
): ScoredFirmRow[] {
  const { rows } = buildFirmStats(contacts, userFirms);
  const scored = rows.map((row) => {
    const at = contactsAtFirmKey(contacts, row.key);
    const ids = new Set(at.map((c) => c.id));
    const chatCount = chats.filter(
      (ch) => ch.contactId != null && ids.has(ch.contactId)
    ).length;
    return { row, chatCount, contactedCount: row.contactedCount };
  });
  const active = scored.filter(
    (s) => s.chatCount > 0 || s.contactedCount > 0
  );
  active.sort((a, b) => {
    if (b.chatCount !== a.chatCount) return b.chatCount - a.chatCount;
    if (b.contactedCount !== a.contactedCount) {
      return b.contactedCount - a.contactedCount;
    }
    return a.row.displayName.localeCompare(b.row.displayName, undefined, {
      sensitivity: "base",
    });
  });
  return active.slice(0, limit);
}

/** Firms with the most logged chats (only rows with chatCount ≥ 1). */
export function topFirmRowsByChats(
  contacts: Contact[],
  chats: ChatLogEntry[],
  userFirms: string[],
  limit = 3
): ScoredFirmRow[] {
  const { rows } = buildFirmStats(contacts, userFirms);
  const scored = rows.map((row) => {
    const at = contactsAtFirmKey(contacts, row.key);
    const ids = new Set(at.map((c) => c.id));
    const chatCount = chats.filter(
      (ch) => ch.contactId != null && ids.has(ch.contactId)
    ).length;
    return { row, chatCount, contactedCount: row.contactedCount };
  });
  const active = scored.filter((s) => s.chatCount > 0);
  active.sort((a, b) => {
    if (b.chatCount !== a.chatCount) return b.chatCount - a.chatCount;
    if (b.contactedCount !== a.contactedCount) {
      return b.contactedCount - a.contactedCount;
    }
    return a.row.displayName.localeCompare(b.row.displayName, undefined, {
      sensitivity: "base",
    });
  });
  return active.slice(0, limit);
}

export type SchoolHighlight = {
  key: string;
  displayName: string;
  contactedCount: number;
};

/** Schools with the most contacts you’ve started outreach with (not Not started). */
export function topSchoolsByOutreach(
  contacts: Contact[],
  limit = 3
): SchoolHighlight[] {
  const map = new Map<string, { displayName: string; count: number }>();
  for (const c of contacts) {
    if (c.status === "not_started") continue;
    const raw = c.school.trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    const cur = map.get(key);
    if (cur) {
      cur.count += 1;
    } else {
      map.set(key, { displayName: raw, count: 1 });
    }
  }
  return Array.from(map.entries())
    .map(([key, v]) => ({
      key,
      displayName: v.displayName,
      contactedCount: v.count,
    }))
    .sort((a, b) => {
      if (b.contactedCount !== a.contactedCount) {
        return b.contactedCount - a.contactedCount;
      }
      return a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      });
    })
    .slice(0, limit);
}

export type SchoolChatHighlight = {
  key: string;
  displayName: string;
  chatCount: number;
};

/** Schools with the most logged chats (via linked contact). */
export function topSchoolsByChats(
  contacts: Contact[],
  chats: ChatLogEntry[],
  limit = 3
): SchoolChatHighlight[] {
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const map = new Map<string, { displayName: string; chatCount: number }>();
  for (const ch of chats) {
    if (!ch.contactId) continue;
    const c = byId.get(ch.contactId);
    if (!c) continue;
    const raw = c.school.trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    const cur = map.get(key);
    if (cur) cur.chatCount += 1;
    else map.set(key, { displayName: raw, chatCount: 1 });
  }
  return Array.from(map.entries())
    .map(([key, v]) => ({
      key,
      displayName: v.displayName,
      chatCount: v.chatCount,
    }))
    .sort((a, b) => {
      if (b.chatCount !== a.chatCount) return b.chatCount - a.chatCount;
      return a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      });
    })
    .slice(0, limit);
}
