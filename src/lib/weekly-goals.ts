import type { Contact } from "@/lib/types";
import {
  endOfWeek,
  format,
  getISODay,
  isSameDay,
  isWithinInterval,
  startOfWeek,
} from "date-fns";

export type WeeklyGoals = {
  emailsTarget: number;
  newContactsTarget: number;
  followUpsTarget: number;
};

export const DEFAULT_WEEKLY_GOALS: WeeklyGoals = {
  emailsTarget: 5,
  newContactsTarget: 3,
  followUpsTarget: 3,
};

const STORAGE_KEY = "outreach_weekly_goals";

export function loadWeeklyGoals(): WeeklyGoals {
  if (typeof window === "undefined") return DEFAULT_WEEKLY_GOALS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WEEKLY_GOALS;
    const p = JSON.parse(raw) as Partial<WeeklyGoals>;
    return {
      emailsTarget: Math.max(0, Number(p.emailsTarget) || DEFAULT_WEEKLY_GOALS.emailsTarget),
      newContactsTarget: Math.max(
        0,
        Number(p.newContactsTarget) || DEFAULT_WEEKLY_GOALS.newContactsTarget
      ),
      followUpsTarget: Math.max(
        0,
        Number(p.followUpsTarget) || DEFAULT_WEEKLY_GOALS.followUpsTarget
      ),
    };
  } catch {
    return DEFAULT_WEEKLY_GOALS;
  }
}

export function saveWeeklyGoals(g: WeeklyGoals): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(g));
}

export type WeeklyActuals = {
  emails: number;
  newContacts: number;
  followUps: number;
};

function isoToLocalYmd(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function inInterval(iso: string, start: Date, end: Date): boolean {
  return isWithinInterval(new Date(iso), { start, end });
}

function contactHadStatusInWeek(
  c: Contact,
  newStatus: "emailed" | "followed_up",
  start: Date,
  end: Date
): boolean {
  return c.activities.some(
    (a) =>
      a.kind === "status_change" &&
      a.newStatus === newStatus &&
      inInterval(a.at, start, end)
  );
}

function contactHadStatusOnDay(
  c: Contact,
  newStatus: "emailed" | "followed_up",
  day: Date
): boolean {
  return c.activities.some(
    (a) =>
      a.kind === "status_change" &&
      a.newStatus === newStatus &&
      isSameDay(new Date(a.at), day)
  );
}

/** Counts for Mon–Sun week containing `ref`. Emails/follow-ups = distinct contacts (avoids double-count if status is toggled). */
export function computeWeeklyActuals(
  contacts: Contact[],
  ref: Date = new Date()
): WeeklyActuals {
  const start = startOfWeek(ref, { weekStartsOn: 1 });
  const end = endOfWeek(ref, { weekStartsOn: 1 });

  let emails = 0;
  let newContacts = 0;
  let followUps = 0;

  for (const c of contacts) {
    if (inInterval(c.createdAt, start, end)) newContacts++;

    if (contactHadStatusInWeek(c, "emailed", start, end)) emails++;

    const followUpTouch =
      contactHadStatusInWeek(c, "followed_up", start, end) ||
      c.activities.some(
        (a) =>
          a.kind === "note" &&
          /follow-up/i.test(a.notes ?? "") &&
          inInterval(a.at, start, end)
      );
    if (followUpTouch) followUps++;
  }

  return { emails, newContacts, followUps };
}

/** Same metrics but only for calendar day `day`. */
export function computeDayActuals(contacts: Contact[], day: Date): WeeklyActuals {
  let emails = 0;
  let newContacts = 0;
  let followUps = 0;

  for (const c of contacts) {
    if (isSameDay(new Date(c.createdAt), day)) newContacts++;

    if (contactHadStatusOnDay(c, "emailed", day)) emails++;

    const followUpTouch =
      contactHadStatusOnDay(c, "followed_up", day) ||
      c.activities.some(
        (a) =>
          a.kind === "note" &&
          /follow-up/i.test(a.notes ?? "") &&
          isSameDay(new Date(a.at), day)
      );
    if (followUpTouch) followUps++;
  }

  return { emails, newContacts, followUps };
}

export type PaceStatus = "ahead" | "on_track" | "behind" | "neutral";

/** Prorated Mon–Sun: by end of today you should have hit ~ (goal × ISO weekday / 7). */
export function paceForMetric(
  actualWeekSoFar: number,
  weeklyGoal: number,
  ref: Date = new Date()
): PaceStatus {
  if (weeklyGoal <= 0) return "neutral";
  const day = getISODay(ref);
  const expected = (weeklyGoal * day) / 7;
  if (expected < 0.01) return "neutral";
  const ratio = actualWeekSoFar / expected;
  if (ratio >= 1) return "ahead";
  if (ratio >= 0.72) return "on_track";
  return "behind";
}

/** Days (yyyy-MM-dd) with at least one outreach touch (activity or new contact). */
export function buildConsistencyDaySet(contacts: Contact[]): Set<string> {
  const set = new Set<string>();
  for (const c of contacts) {
    set.add(isoToLocalYmd(c.createdAt));
    for (const a of c.activities) {
      set.add(isoToLocalYmd(a.at));
    }
  }
  return set;
}

/** Whole emails per day implied by weekly target (weekly ÷ 7, rounded up). */
export function emailsPerDayFromWeekly(weeklyGoal: number): number {
  if (weeklyGoal <= 0) return 0;
  return Math.ceil(weeklyGoal / 7);
}

/** Compare today’s count to the daily email target (ceil(weekly / 7)). */
export function paceForDailySlice(
  actualToday: number,
  weeklyGoal: number
): PaceStatus {
  if (weeklyGoal <= 0) return "neutral";
  const daily = emailsPerDayFromWeekly(weeklyGoal);
  if (daily < 1) return "neutral";
  const ratio = actualToday / daily;
  if (ratio >= 1) return "ahead";
  if (ratio >= 0.72) return "on_track";
  return "behind";
}

export function paceLabel(status: PaceStatus): string {
  switch (status) {
    case "ahead":
      return "Ahead";
    case "on_track":
      return "On track";
    case "behind":
      return "Behind";
    default:
      return "—";
  }
}

export function formatMonthYear(d: Date): string {
  return format(d, "MMMM yyyy");
}
