/**
 * Maps lowercase school name → domain for favicons. Extend as needed.
 */
export const SCHOOL_LOGO_DOMAIN: Record<string, string> = {
  "university of toronto": "utoronto.ca",
  "u of t": "utoronto.ca",
  uoft: "utoronto.ca",
  "western university": "uwo.ca",
  uwo: "uwo.ca",
  "queen's university": "queensu.ca",
  queens: "queensu.ca",
  "mcgill university": "mcgill.ca",
  mcgill: "mcgill.ca",
  "university of waterloo": "uwaterloo.ca",
  waterloo: "uwaterloo.ca",
  "wilfrid laurier university": "wlu.ca",
  laurier: "wlu.ca",
  "york university": "yorku.ca",
  schulich: "schulich.yorku.ca",
  "schulich school of business": "schulich.yorku.ca",
  /** Business-school labels → parent university marks (crest), not sub-brand favicons */
  rotman: "utoronto.ca",
  "rotman school of management": "utoronto.ca",
  ivey: "uwo.ca",
  "ivey business school": "uwo.ca",
  "toronto metropolitan university": "torontomu.ca",
  ryerson: "torontomu.ca",
  tmu: "torontomu.ca",
  "university of british columbia": "ubc.ca",
  ubc: "ubc.ca",
  "simon fraser university": "sfu.ca",
  "university of alberta": "ualberta.ca",
  "university of calgary": "ucalgary.ca",
  "dalhousie university": "dal.ca",
  "university of ottawa": "uottawa.ca",
  mcmaster: "mcmaster.ca",
  concordia: "concordia.ca",
  "university of montreal": "umontreal.ca",
  hec: "hec.ca",
  "harvard university": "harvard.edu",
  harvard: "harvard.edu",
  "stanford university": "stanford.edu",
  stanford: "stanford.edu",
  "wharton school": "wharton.upenn.edu",
  "university of pennsylvania": "upenn.edu",
  "columbia university": "columbia.edu",
  "new york university": "nyu.edu",
  nyu: "nyu.edu",
  "massachusetts institute of technology": "mit.edu",
  mit: "mit.edu",
  "university of oxford": "ox.ac.uk",
  "university of cambridge": "cam.ac.uk",
  "london school of economics": "lse.ac.uk",
  lse: "lse.ac.uk",
};

export function getSchoolLogoDomain(schoolKey: string): string | undefined {
  const k = schoolKey.trim().toLowerCase();
  if (!k) return undefined;
  if (SCHOOL_LOGO_DOMAIN[k]) return SCHOOL_LOGO_DOMAIN[k];
  if (k.length < 3) return undefined;
  for (const [name, domain] of Object.entries(SCHOOL_LOGO_DOMAIN)) {
    if (k.includes(name)) return domain;
    if (name.length >= 6 && name.includes(k)) return domain;
  }
  return undefined;
}
