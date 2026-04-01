import type { Contact } from "@/lib/types";

/** Prefer newer `updatedAt` when the same id exists in both lists. */
export function mergeContactsByUpdatedAt(
  local: Contact[],
  cloud: Contact[]
): Contact[] {
  const map = new Map<string, Contact>();
  for (const c of local) {
    map.set(c.id, c);
  }
  for (const c of cloud) {
    const existing = map.get(c.id);
    if (!existing) {
      map.set(c.id, c);
      continue;
    }
    const tLocal = new Date(existing.updatedAt).getTime();
    const tCloud = new Date(c.updatedAt).getTime();
    map.set(c.id, tCloud >= tLocal ? c : existing);
  }
  return Array.from(map.values());
}
