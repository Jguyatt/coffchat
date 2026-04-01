import type { Contact } from "@/lib/types";

export type FirmCategory = "major_bank" | "boutique" | "pe" | "other";

export type FirmStatRow = {
  /** Lowercase key for deduping */
  key: string;
  displayName: string;
  category: FirmCategory;
  /** Contacts with outreach started (not `not_started`) */
  contactedCount: number;
};

/** Curated Toronto / Canada finance firms — merged with firms on your contacts. */
export const SEED_FIRMS: { name: string; category: FirmCategory }[] = [
  // Major banks — capital markets
  { name: "RBC Capital Markets", category: "major_bank" },
  { name: "TD Securities", category: "major_bank" },
  { name: "BMO Capital Markets", category: "major_bank" },
  { name: "CIBC Capital Markets", category: "major_bank" },
  { name: "Scotiabank Global Banking and Markets", category: "major_bank" },
  { name: "National Bank Financial", category: "major_bank" },
  { name: "Desjardins Capital Markets", category: "major_bank" },
  { name: "HSBC Securities Canada", category: "major_bank" },
  { name: "J.P. Morgan (Canada)", category: "major_bank" },
  { name: "Citi Global Markets Canada", category: "major_bank" },
  { name: "Morgan Stanley Canada", category: "major_bank" },
  { name: "Goldman Sachs Canada (Toronto)", category: "major_bank" },
  { name: "Barclays Capital Canada", category: "major_bank" },
  // Boutiques & independents
  { name: "Canaccord Genuity", category: "boutique" },
  { name: "Eight Capital", category: "boutique" },
  { name: "Cormark Securities", category: "boutique" },
  { name: "Raymond James", category: "boutique" },
  { name: "Stifel Canada", category: "boutique" },
  { name: "Macquarie Capital", category: "boutique" },
  { name: "Peters & Co.", category: "boutique" },
  { name: "GMP Securities", category: "boutique" },
  { name: "Echelon Wealth Partners", category: "boutique" },
  { name: "Jefferies Canada", category: "boutique" },
  { name: "Blair Franklin Capital", category: "boutique" },
  { name: "INFOR Financial", category: "boutique" },
  { name: "Perella Weinberg Partners Canada", category: "boutique" },
  { name: "Wells Fargo Securities Canada", category: "boutique" },
  { name: "Versant Partners", category: "boutique" },
  { name: "Laurentian Bank Securities", category: "boutique" },
  // Private equity & alternatives (Toronto-heavy)
  { name: "Ontario Teachers' Pension Plan", category: "pe" },
  { name: "CPP Investments (CPPIB)", category: "pe" },
  { name: "Brookfield Asset Management", category: "pe" },
  { name: "Onex", category: "pe" },
  { name: "Altas Partners", category: "pe" },
  { name: "Birch Hill Equity Partners", category: "pe" },
  { name: "Novacap", category: "pe" },
  { name: "TorQuest Partners", category: "pe" },
  { name: "Northleaf Capital Partners", category: "pe" },
  { name: "Teralys Capital", category: "pe" },
  { name: "OPTrust", category: "pe" },
  { name: "OMERS", category: "pe" },
  { name: "PSP Investments", category: "pe" },
  { name: "AIMCo", category: "pe" },
  { name: "Sagard", category: "pe" },
  { name: "Fengate Asset Management", category: "pe" },
  { name: "McCain Capital Partners", category: "pe" },
  { name: "KKR Canada", category: "pe" },
  { name: "StepStone Group", category: "pe" },
  { name: "Carlyle Canada", category: "pe" },
  { name: "Power Capital Partners", category: "pe" },
  { name: "Apollo Global Management Canada", category: "pe" },
];

const CATEGORY_ORDER: Record<FirmCategory, number> = {
  major_bank: 0,
  boutique: 1,
  pe: 2,
  other: 3,
};

function isContacted(c: Contact): boolean {
  return c.status !== "not_started";
}

/**
 * One row per firm: all seed firms (count may be 0) plus any firm string on contacts
 * that does not exactly match a seed name (case-insensitive).
 * `userAddedFirms` — extra names the user pinned from search (localStorage).
 */
export function buildFirmStats(
  contacts: Contact[],
  userAddedFirms: string[] = []
): {
  rows: FirmStatRow[];
  noFirmContactedCount: number;
  totalContactedWithFirm: number;
} {
  const seedByLower = new Map<string, { name: string; category: FirmCategory }>();
  for (const s of SEED_FIRMS) {
    seedByLower.set(s.name.toLowerCase(), { name: s.name, category: s.category });
  }

  const counts = new Map<
    string,
    { displayName: string; category: FirmCategory; contactedCount: number }
  >();

  for (const s of SEED_FIRMS) {
    counts.set(s.name.toLowerCase(), {
      displayName: s.name,
      category: s.category,
      contactedCount: 0,
    });
  }

  for (const raw of userAddedFirms) {
    const t = raw.trim();
    if (!t) continue;
    const key = t.toLowerCase();
    if (!counts.has(key)) {
      counts.set(key, {
        displayName: t,
        category: "other",
        contactedCount: 0,
      });
    }
  }

  let noFirmContactedCount = 0;
  let totalContactedWithFirm = 0;

  for (const c of contacts) {
    if (!isContacted(c)) continue;
    const raw = c.firm.trim();
    if (!raw) {
      noFirmContactedCount++;
      continue;
    }

    totalContactedWithFirm++;
    const key = raw.toLowerCase();
    const seed = seedByLower.get(key);

    if (seed) {
      const entry = counts.get(key)!;
      entry.contactedCount++;
    } else {
      const existing = counts.get(key);
      if (existing) {
        existing.contactedCount++;
      } else {
        counts.set(key, {
          displayName: raw,
          category: "other",
          contactedCount: 1,
        });
      }
    }
  }

  const rows: FirmStatRow[] = Array.from(counts.entries()).map(([key, v]) => ({
    key,
    displayName: v.displayName,
    category: v.category,
    contactedCount: v.contactedCount,
  }));

  rows.sort((a, b) => {
    const cat = CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
    if (cat !== 0) return cat;
    if (b.contactedCount !== a.contactedCount) {
      return b.contactedCount - a.contactedCount;
    }
    return a.displayName.localeCompare(b.displayName, undefined, {
      sensitivity: "base",
    });
  });

  return { rows, noFirmContactedCount, totalContactedWithFirm };
}
