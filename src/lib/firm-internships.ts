import type { FirmCategory } from "@/lib/toronto-firms";

/** Finance internship track — IB vs PE / alternatives. */
export type InternshipTrack = "IB" | "PE";

export type SummerInternshipRow = {
  title: string;
  track: InternshipTrack;
  /**
   * Typical application window for a **May–Aug 2027** summer start.
   * Canadian banks vary (winter/spring vs fall cycles); always confirm on the employer site.
   */
  applicationDue: string;
};

/** Shown under the list — dates move every year. */
export const INTERNSHIP_DISCLAIMER =
  "Typical Canadian windows for 2027 summer roles; banks differ (some Jan–Mar, others Sep–Nov the year before). Confirm every date on the employer’s official student careers site.";

const DUE_IB_MAJOR =
  "Many Canadian banks: Jan–Mar 2026 for 2027 summer (rolling) — verify on careers site";

const DUE_IB_US_TORONTO =
  "Often Dec 2025–Feb 2026 (rolling) for 2027 summer — verify on campus careers";

const DUE_IB_BOUTIQUE =
  "Often Feb–Apr 2026 for 2027 summer — verify; boutiques may run smaller cohorts";

const DUE_PE =
  "Often Oct 2026–Jan 2027 or rolling — verify; fewer seats than banking";

const DUE_PENSION =
  "Often Sep–Nov 2026 for 2027 summer / co-op — verify on employer site";

const DUE_OTHER =
  "Search “[firm] student careers” — IB/PE cycles vary by company";

/** Firm-specific picks (key = lowercase firm name, matches contact `firm` / seed key). */
const INTERNSHIP_OVERRIDES: Record<string, SummerInternshipRow[]> = {
  "rbc capital markets": [
    {
      title: "Global Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "td securities": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue:
        "TD and peers often post Jan–Mar 2026 for 2027 summer — verify on TD campus site",
    },
    {
      title: "Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Corporate & Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "bmo capital markets": [
    {
      title: "Investment & Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Equity Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Debt Capital Markets / LevFin Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "cibc capital markets": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Global Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "scotiabank global banking and markets": [
    {
      title: "Global Banking & Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Global Equity-Linked Products Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "national bank financial": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Financial Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "desjardins capital markets": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "hsbc securities canada": [
    {
      title: "Global Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Global Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_MAJOR,
    },
  ],
  "j.p. morgan (canada)": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Payments / Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
  ],
  "citi global markets canada": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
  ],
  "morgan stanley canada": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Sales & Trading / Institutional Equity Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Research Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
  ],
  "goldman sachs canada (toronto)": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Global Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Asset & Wealth Management Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
  ],
  "barclays capital canada": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
    {
      title: "Corporate Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_US_TORONTO,
    },
  ],
  "canaccord genuity": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
    {
      title: "Capital Markets Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
    {
      title: "Equity Research Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
  ],
  "jefferies canada": [
    {
      title: "Investment Banking Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
    {
      title: "M&A / Restructuring Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
    {
      title: "Leveraged Finance Summer Analyst",
      track: "IB",
      applicationDue: DUE_IB_BOUTIQUE,
    },
  ],
  "cpp investments (cppib)": [
    {
      title: "Private Equity / Direct Investments Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Infrastructure & Real Assets Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Credit Investments / Private Debt Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
  ],
  "ontario teachers' pension plan": [
    {
      title: "Private Capital / Private Equities Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Infrastructure & Natural Resources Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Capital Markets / Treasury Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
  ],
  "brookfield asset management": [
    {
      title: "Private Equity / Private Funds Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Infrastructure / Renewable Power Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Real Estate / Credit Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
  ],
  onex: [
    {
      title: "Private Equity Summer Analyst",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Onex Partners / Investing Team Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Credit / Structured Products Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
  ],
  omers: [
    {
      title: "Private Equity Summer Analyst",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Infrastructure Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Borealis / Portfolio Operations Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
  ],
  "psp investments": [
    {
      title: "Private Equity Summer Analyst",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Infrastructure / Natural Resources Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Private Debt / Credit Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
  ],
  aimco: [
    {
      title: "Private Equity / Direct Investing Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Infrastructure / Real Assets Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
    {
      title: "Real Estate / Private Debt Intern",
      track: "PE",
      applicationDue: DUE_PENSION,
    },
  ],
  "kkr canada": [
    {
      title: "Private Equity Summer Analyst",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Capital Markets / Private Credit Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Infrastructure / Real Estate Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
  ],
  "carlyle canada": [
    {
      title: "Corporate Private Equity Summer Analyst",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Global Credit / CLO Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
    {
      title: "Infrastructure / Energy Intern",
      track: "PE",
      applicationDue: DUE_PE,
    },
  ],
};

const DEFAULT_MAJOR_BANK: SummerInternshipRow[] = [
  {
    title: "Investment Banking Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_MAJOR,
  },
  {
    title: "Capital Markets Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_MAJOR,
  },
  {
    title: "Leveraged Finance / DCM Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_MAJOR,
  },
];

const DEFAULT_BOUTIQUE: SummerInternshipRow[] = [
  {
    title: "Investment Banking / M&A Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_BOUTIQUE,
  },
  {
    title: "Capital Markets / Equity Sales & Trading Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_BOUTIQUE,
  },
  {
    title: "Equity Research Summer Analyst",
    track: "IB",
    applicationDue: DUE_IB_BOUTIQUE,
  },
];

const DEFAULT_PE: SummerInternshipRow[] = [
  {
    title: "Private Equity Summer Analyst",
    track: "PE",
    applicationDue: DUE_PE,
  },
  {
    title: "Direct Investments / Deal Team Intern",
    track: "PE",
    applicationDue: DUE_PE,
  },
  {
    title: "Infrastructure / Real Assets Summer Intern",
    track: "PE",
    applicationDue: DUE_PE,
  },
];

const DEFAULT_OTHER: SummerInternshipRow[] = [
  {
    title: "Investment Banking Summer Analyst",
    track: "IB",
    applicationDue: DUE_OTHER,
  },
  {
    title: "Private Equity Summer Analyst",
    track: "PE",
    applicationDue: DUE_OTHER,
  },
  {
    title: "Corporate Development / M&A Summer Intern",
    track: "IB",
    applicationDue: DUE_OTHER,
  },
];

export function getInternshipsForFirmKey(
  key: string,
  category: FirmCategory
): SummerInternshipRow[] {
  const o = INTERNSHIP_OVERRIDES[key];
  if (o) return o;
  switch (category) {
    case "major_bank":
      return DEFAULT_MAJOR_BANK;
    case "boutique":
      return DEFAULT_BOUTIQUE;
    case "pe":
      return DEFAULT_PE;
    default:
      return DEFAULT_OTHER;
  }
}
