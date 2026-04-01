const STORAGE_KEY = "coffee_chat_user_firms_v1";

/** Names removed from saved custom firms (migration / cleanup). */
const DROPPED_USER_FIRMS = new Set(["dawson"]);

export function loadUserFirms(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const p = JSON.parse(raw) as unknown;
    if (!Array.isArray(p)) return [];
    let list = p
      .filter((x): x is string => typeof x === "string")
      .map((s) => s.trim())
      .filter(Boolean);
    const filtered = list.filter((x) => !DROPPED_USER_FIRMS.has(x.toLowerCase()));
    if (filtered.length !== list.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      list = filtered;
    }
    return list;
  } catch {
    return [];
  }
}

export function saveUserFirms(names: string[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
}

/** Returns next list if added, or same list if duplicate / empty. */
export function addUserFirm(name: string, existing: string[]): string[] {
  const t = name.trim();
  if (!t) return existing;
  const k = t.toLowerCase();
  if (existing.some((x) => x.toLowerCase() === k)) return existing;
  return [...existing, t];
}
