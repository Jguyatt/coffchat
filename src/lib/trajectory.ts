import { differenceInCalendarDays } from "date-fns";
import type { ChatLogEntry } from "@/lib/types";

/**
 * Competitive prep benchmarks for Toronto IB / buy-side–oriented students targeting
 * a strong summer analyst cycle. These are planning numbers commonly cited in
 * campus recruiting prep (volume + consistency), not official bank requirements.
 */

/** Linear ramp for “expected” chat pace starts here. */
export const TRAJECTORY_ANCHOR_START = "2026-01-01";

/** Typical cold emails (new names) per booked coffee chat for a prepared student. */
export const COMPETITIVE_EMAILS_PER_CHAT_BOOKED = 18;

/** Minimum weekly new cold emails many competitive candidates sustain during heavy networking. */
export const COMPETITIVE_WEEKLY_EMAILS_FLOOR = 10;

/** Upper bound so suggestions stay humanly sustainable (quality > blast). */
export const COMPETITIVE_WEEKLY_EMAILS_CAP = 28;

/** Target pipeline: unique contacts you’ve at least emailed once by peak app season. */
export const COMPETITIVE_CONTACTS_EMAILED_BY_PEAK_APPS = 55;

/** Target cumulative cold email attempts from Jan 2026 → peak apps (ballpark). */
export const COMPETITIVE_COLD_TOUCHES_BY_PEAK_APPS = 220;

function parseYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/** Expected cumulative chats if you linearly ramp from the anchor through each milestone. */
export function expectedLinearChats(todayYmd: string): number {
  const today = parseYmd(todayYmd);
  const anchor = parseYmd(TRAJECTORY_ANCHOR_START);
  if (today < anchor) return 0;

  let prevDate = anchor;
  let prevTarget = 0;
  for (const m of TRAJECTORY_MILESTONES) {
    const end = parseYmd(m.byDate);
    if (today <= end) {
      const range = Math.max(1, differenceInCalendarDays(end, prevDate));
      const pos = Math.max(
        0,
        Math.min(1, differenceInCalendarDays(today, prevDate) / range)
      );
      return pos * (m.chatsTargetCumulative - prevTarget) + prevTarget;
    }
    prevDate = end;
    prevTarget = m.chatsTargetCumulative;
  }
  return TRAJECTORY_MILESTONES.at(-1)!.chatsTargetCumulative;
}

export type TrajectoryPace = "ahead" | "on_track" | "behind";

export function paceFromChats(actual: number, expected: number): TrajectoryPace {
  if (expected < 0.01) return "on_track";
  const ratio = actual / expected;
  if (ratio >= 1.05) return "ahead";
  if (ratio >= 0.90) return "on_track";
  return "behind";
}

/** Index of the milestone you’re working toward (first with byDate ≥ today). */
export function getCurrentMilestoneIndex(todayYmd: string): number {
  for (let i = 0; i < TRAJECTORY_MILESTONES.length; i++) {
    if (todayYmd <= TRAJECTORY_MILESTONES[i].byDate) return i;
  }
  return TRAJECTORY_MILESTONES.length - 1;
}

export function suggestedWeeklyColdEmails(
  todayYmd: string,
  totalChatsNow: number
): {
  /** Weekly new cold emails to hit the next chat milestone on time, bounded. */
  weeklyEmails: number;
  chatsNeeded: number;
  weeksLeft: number;
  nextMilestone: TrajectoryMilestone;
  /** Same as COMPETITIVE_WEEKLY_EMAILS_FLOOR — shown in UI. */
  weeklyFloor: number;
} {
  const idx = getCurrentMilestoneIndex(todayYmd);
  const nextM = TRAJECTORY_MILESTONES[idx];
  const today = parseYmd(todayYmd);
  const end = parseYmd(nextM.byDate);
  const daysLeft = Math.max(1, differenceInCalendarDays(end, today));
  const weeksLeft = Math.max(0.25, daysLeft / 7);
  const chatsNeeded = Math.max(0, nextM.chatsTargetCumulative - totalChatsNow);
  const chatsPerWeek = chatsNeeded / weeksLeft;
  const fromGap = Math.ceil(chatsPerWeek * COMPETITIVE_EMAILS_PER_CHAT_BOOKED);
  const weeklyEmails = Math.min(
    COMPETITIVE_WEEKLY_EMAILS_CAP,
    Math.max(COMPETITIVE_WEEKLY_EMAILS_FLOOR, fromGap)
  );
  return {
    weeklyEmails,
    chatsNeeded,
    weeksLeft,
    nextMilestone: nextM,
    weeklyFloor: COMPETITIVE_WEEKLY_EMAILS_FLOOR,
  };
}

/** End of local calendar day for YYYY-MM-DD. */
export function endOfLocalDayYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function countChatsOnOrBefore(chats: ChatLogEntry[], endYmd: string): number {
  const end = endOfLocalDayYmd(endYmd);
  return chats.filter((ch) => new Date(ch.happenedAt) <= end).length;
}

export type TrajectoryMilestone = {
  id: string;
  /** Checkpoint at end of this calendar day (YYYY-MM-DD) */
  byDate: string;
  title: string;
  /** Cumulative coffee chats / calls you aim to have logged by this date */
  chatsTargetCumulative: number;
  focus: string[];
};

/**
 * Cumulative logged coffee chats by checkpoint — competitive trajectory for a serious
 * Toronto IB / buyside-oriented summer 2027 candidate (many strong candidates land
 * in similar ranges; PE-heavy paths often run higher touch per firm).
 */
export const TRAJECTORY_MILESTONES: TrajectoryMilestone[] = [
  {
    id: "q2-2026",
    byDate: "2026-05-31",
    title: "Spring recruiting prep",
    chatsTargetCumulative: 18,
    focus: [
      "18 logged chats (mix of warm intros and cold)",
      "35+ unique professionals in CRM at target firms",
      "10+ new cold emails/week sustained during active weeks",
      "One-page resume + tight “why IB / why PE / why Toronto” narrative",
    ],
  },
  {
    id: "summer-2026",
    byDate: "2026-08-31",
    title: "Summer momentum",
    chatsTargetCumulative: 35,
    focus: [
      "35 logged chats cumulative (follow-ups + new names)",
      "55+ contacts at least emailed once (pipeline breadth)",
      "12–15 new cold emails/week during peak networking blocks",
      "Start timed technical drills (accounting, valuation, simple M&A)",
    ],
  },
  {
    id: "fall-2026",
    byDate: "2026-11-30",
    title: "Peak application season",
    chatsTargetCumulative: 50,
    focus: [
      "50 logged chats — competitive depth for Toronto IB-style cycles",
      "220+ cumulative cold touches Jan → Nov (first + follow-ups counted in your CRM)",
      "Submit every window on time; treat deadlines as hard cutoffs",
      "HireVue + first-round reps weekly once invites start",
    ],
  },
  {
    id: "winter-2027",
    byDate: "2027-02-28",
    title: "Interviews & late cycles",
    chatsTargetCumulative: 65,
    focus: [
      "65 logged chats — keeps optionality for late boutiques / PE",
      "Superday thank-you within 24h; journal every feedback loop",
      "Keep 8–12 emails/week until offers to chase late screens",
    ],
  },
];

export type ApplicationWindowRow = {
  label: string;
  window: string;
  note: string;
};

/** Illustrative windows — always confirm on each employer’s campus site. */
export const APPLICATION_WINDOWS: ApplicationWindowRow[] = [
  {
    label: "Canadian big-bank summer analyst (2027)",
    window: "Often Jan–Mar 2026 and/or Sep–Nov 2026",
    note: "Banks differ; some post in winter, others in fall for the next summer.",
  },
  {
    label: "U.S. banks with Toronto offices",
    window: "Often Dec 2025–Feb 2026 (rolling)",
    note: "Earlier than some domestic cycles — watch campus sites weekly.",
  },
  {
    label: "Boutique / independent dealers",
    window: "Often Feb–Apr 2026",
    note: "Smaller cohorts; networking weight is high.",
  },
  {
    label: "PE / pension / alternatives",
    window: "Often Oct 2026–Jan 2027 or rolling",
    note: "Fewer seats; prior internship + fit matter a lot.",
  },
];

export type PrepChecklistItem = {
  id: string;
  label: string;
  timing: string;
};

export const PREP_CHECKLIST: PrepChecklistItem[] = [
  {
    id: "resume",
    label: "One-page finance resume; aim to finalize before your first 20+ chats",
    timing: "Before first applications",
  },
  {
    id: "network",
    label: `Pipeline breadth: ${COMPETITIVE_CONTACTS_EMAILED_BY_PEAK_APPS}+ distinct contacts emailed by peak apps; ${COMPETITIVE_WEEKLY_EMAILS_FLOOR}–15 new cold emails/week in heavy months`,
    timing: "Jan 2026 → Feb 2027",
  },
  {
    id: "technical",
    label: "Technicals: 100+ timed reps (accounting, EV / Eq value, comps, DCF, deal math)",
    timing: "Aug 2026 → offers",
  },
  {
    id: "behavioral",
    label: "Behavioral: 12–18 polished stories (leadership, conflict, failure, ethical, teamwork)",
    timing: "Drill weekly once interviews start",
  },
  {
    id: "firms",
    label: "Firms tracer: track every target on Firms; 3 internship names + deadlines per bank",
    timing: "Before each application wave",
  },
];
