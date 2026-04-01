import type { Contact, OutreachStatus } from "@/lib/types";

export function todayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Local-calendar YYYY-MM-DD strictly after today (e.g. scheduled outreach). */
export function isYmdFuture(ymd: string): boolean {
  const t = ymd.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  return t > todayDateString();
}

export function addDaysDateString(days: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Add days to a calendar date YYYY-MM-DD (local). */
export function addDaysFromYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const base = new Date(y, m - 1, d);
  return addDaysDateString(days, base);
}

const FOLLOW_UP_GAP_DAYS = 14;

/** 1st / 2nd / 3rd follow-up due dates from the first message date. */
export function followUpScheduleFromAnchor(firstMessageYmd: string) {
  return {
    first: addDaysFromYmd(firstMessageYmd, FOLLOW_UP_GAP_DAYS),
    second: addDaysFromYmd(firstMessageYmd, FOLLOW_UP_GAP_DAYS * 2),
    third: addDaysFromYmd(firstMessageYmd, FOLLOW_UP_GAP_DAYS * 3),
  };
}

/** Next due date in the sequence, or null if none left / no anchor. */
export function recomputeFollowUpDueDate(c: {
  firstMessageDate?: string | null;
  followUpsSent?: number;
  followUpDueDate?: string | null;
}): string | null {
  if (!c.firstMessageDate) return c.followUpDueDate ?? null;
  const sent = Math.min(3, c.followUpsSent ?? 0);
  if (sent >= 3) return null;
  return addDaysFromYmd(c.firstMessageDate, FOLLOW_UP_GAP_DAYS * (sent + 1));
}

/** YYYY-MM-DD for UI defaults — matches 14-day cadence when first message is set. */
export function defaultFollowUpDateSuggestion(
  c?: {
    firstMessageDate?: string | null;
    followUpsSent?: number;
    followUpDueDate?: string | null;
  } | null
): string {
  if (c?.firstMessageDate) {
    const due = recomputeFollowUpDueDate({
      firstMessageDate: c.firstMessageDate,
      followUpsSent: c.followUpsSent ?? 0,
      followUpDueDate: c.followUpDueDate,
    });
    if (due) return due;
  }
  return addDaysDateString(FOLLOW_UP_GAP_DAYS);
}

export function daysSince(iso?: string | null): number | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return null;
  const diff = Date.now() - t;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function compareDateStrings(a: string, b: string): number {
  return a.localeCompare(b);
}

export function isOverdueOrDueToday(due?: string | null): boolean {
  if (!due) return false;
  const today = todayDateString();
  return due <= today;
}

export function isOverdue(due?: string | null): boolean {
  if (!due) return false;
  return due < todayDateString();
}

export function contactDisplayName(c: Contact): string {
  return [c.firstName, c.lastName].filter(Boolean).join(" ") || "Unnamed";
}

const PIPELINE: OutreachStatus[] = [
  "emailed",
  "followed_up",
  "replied",
  "meeting_booked",
];

export function stats(contacts: Contact[]) {
  const total = contacts.length;
  const emailed = contacts.filter((c) => PIPELINE.includes(c.status)).length;
  const repliedOnly = contacts.filter((c) => c.status === "replied").length;
  const meetings = contacts.filter((c) => c.status === "meeting_booked").length;
  const repliedOrMeeting = repliedOnly + meetings;
  const replyRate =
    emailed > 0 ? Math.round((repliedOrMeeting / emailed) * 1000) / 10 : 0;
  return {
    total,
    emailed,
    replied: repliedOrMeeting,
    replyRate,
    meetings,
  };
}

/** Activity-based counts + funnel metrics for the dashboard */
export function computeDashboardMetrics(contacts: Contact[]) {
  let emailsSentActions = 0;
  let followUpActions = 0;
  let responseLogs = 0;
  let positiveResponses = 0;

  for (const c of contacts) {
    /** One per contact — multiple board moves to Emailed for the same person no longer stack. */
    if (c.activities.some((a) => a.kind === "status_change" && a.newStatus === "emailed")) {
      emailsSentActions++;
    }
    if (c.activities.some((a) => a.kind === "status_change" && a.newStatus === "followed_up")) {
      followUpActions++;
    }
    for (const a of c.activities) {
      if (a.kind === "response_logged") {
        responseLogs++;
        if (a.responseType === "positive" || a.responseType === "meeting_booked") {
          positiveResponses++;
        }
      }
    }
  }

  const s = stats(contacts);
  const meetingsBooked = contacts.filter((c) => c.status === "meeting_booked").length;
  const repliedOnly = contacts.filter((c) => c.status === "replied").length;
  const closedDead = contacts.filter((c) => c.status === "closed_dead").length;

  const inOutreach = s.emailed;

  /** Meetings booked as % of contacts currently in outreach pipeline */
  const meetingConversionRate =
    inOutreach > 0
      ? Math.round((meetingsBooked / inOutreach) * 1000) / 10
      : 0;

  return {
    ...s,
    inOutreach,
    emailsSentActions,
    followUpActions,
    responseLogs,
    positiveResponses,
    meetingsBooked,
    repliedOnly,
    closedDead,
    meetingConversionRate,
  };
}
