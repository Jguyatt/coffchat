export type OutreachStatus =
  | "not_started"
  | "emailed"
  | "followed_up"
  | "replied"
  | "meeting_booked"
  | "closed_dead";

export type ResponseLogType =
  | "positive"
  | "negative"
  | "no_reply"
  | "meeting_booked";

export type ActivityKind = "status_change" | "response_logged" | "note";

export type ActivityEntry = {
  id: string;
  at: string;
  kind: ActivityKind;
  previousStatus?: OutreachStatus;
  newStatus?: OutreachStatus;
  responseType?: ResponseLogType;
  notes?: string;
};

/** A coffee chat / call you want to remember separately from the pipeline board. */
export type ChatLogEntry = {
  id: string;
  /** Optional link to a contact in your pipeline */
  contactId: string | null;
  /** When the chat happened (ISO string) */
  happenedAt: string;
  notes: string;
  /** YYYY-MM-DD — remind yourself to follow up (e.g. in a few months) */
  followUpReminderDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  /** University / college — required for every contact */
  school: string;
  firm: string;
  title: string;
  email: string;
  /** Hunter.io: verification.status when email came from Email Finder; unset otherwise */
  emailVerificationStatus?: string | null;
  /** True when Hunter marked the address as valid (show verified badge) */
  emailVerified?: boolean;
  linkedInUrl: string;
  notes: string;
  status: OutreachStatus;
  createdAt: string;
  updatedAt: string;
  /** Last outreach touch (email, follow-up, etc.) */
  lastContactAt?: string;
  /** YYYY-MM-DD in local convention — compare with today for reminders */
  followUpDueDate?: string | null;
  /** When the first outreach was sent or scheduled (anchors follow-up sequence). */
  firstMessageDate?: string | null;
  /** Follow-up messages logged via “Follow up sent” (0–3). */
  followUpsSent?: number;
  activities: ActivityEntry[];
};

export const STATUS_ORDER: OutreachStatus[] = [
  "not_started",
  "emailed",
  "followed_up",
  "replied",
  "meeting_booked",
  "closed_dead",
];

export const STATUS_LABELS: Record<OutreachStatus, string> = {
  not_started: "Not Started",
  emailed: "Emailed",
  followed_up: "Followed Up",
  replied: "Replied",
  meeting_booked: "Meeting Booked",
  closed_dead: "Closed/Dead",
};
