import type { Contact, OutreachStatus } from "@/lib/types";

export function filterContacts(
  contacts: Contact[],
  query: string,
  statusFilters: OutreachStatus[] | null
): Contact[] {
  let list = contacts;
  if (statusFilters && statusFilters.length > 0) {
    list = list.filter((c) => statusFilters.includes(c.status));
  }
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((c) => {
    const hay = [
      c.firstName,
      c.lastName,
      c.school,
      c.firm,
      c.title,
      c.email,
      c.notes,
      c.linkedInUrl,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}
