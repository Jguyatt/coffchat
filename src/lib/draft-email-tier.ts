/** Who the outreach is to — drives subject-line strategy. */
export type DraftTier = "uoft" | "canadian" | "generic";

const UOFT_PATTERNS = [
  "university of toronto",
  "u of t",
  "uoft",
  "rotman",
  "univ. of toronto",
];

/** Substrings for common Canadian schools (non–U of T). Case-insensitive. */
const CANADIAN_SCHOOL_HINTS = [
  "mcgill",
  "western university",
  "western u",
  "queen's university",
  "queens university",
  "university of western ontario",
  "university of british columbia",
  " ubc",
  "ubc ",
  "waterloo",
  "wilfrid laurier",
  "laurier",
  "schulich",
  "york university",
  "york u",
  "concordia",
  "dalhousie",
  "university of calgary",
  "university of alberta",
  "mcmaster",
  "mc master",
  "university of ottawa",
  "uottawa",
  "simon fraser",
  "university of victoria",
  "university of manitoba",
  "university of saskatchewan",
  "memorial university",
  "university of new brunswick",
  "acadia",
  "mount allison",
  "university of guelph",
  "brock university",
  "carleton university",
  "university of windsor",
  "lakehead",
  "ryerson",
  "toronto metropolitan",
  "tmu ",
  "hec montréal",
  "desautels",
];

function norm(s: string): string {
  return s.trim().toLowerCase();
}

export function draftTierFromSchool(school: string): DraftTier {
  const n = norm(school);
  if (!n) return "generic";

  for (const p of UOFT_PATTERNS) {
    if (n.includes(p)) return "uoft";
  }

  for (const p of CANADIAN_SCHOOL_HINTS) {
    if (n.includes(p.trim())) return "canadian";
  }

  if (/\bcanada\b/.test(n)) return "canadian";

  return "generic";
}
