import type { ChatLogEntry, Contact } from "@/lib/types";

export type UserLeaderboardRow = {
  rank: number;
  userId: string;
  name: string;
  email: string | null;
  imageUrl: string | null;
  school: string;
  chats: number;
  sentEmails: number;
  conversionRate: number;
};

/** Identity shown on the leaderboard row (e.g. from Clerk). */
export type LeaderboardUserProfile = {
  userId: string;
  name: string;
  email: string | null;
  imageUrl: string | null;
};

function primarySchool(contacts: Contact[]): string {
  const counts = new Map<string, number>();
  for (const c of contacts) {
    const s = c.school.trim();
    if (!s) continue;
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  if (counts.size === 0) return "—";
  return Array.from(counts.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], undefined, { sensitivity: "base" });
    })[0][0];
}

function countSentEmails(contacts: Contact[]): number {
  let sentFromActivities = 0;
  let fallbackFromStatus = 0;

  for (const c of contacts) {
    const emailedActivities = c.activities.filter(
      (a) => a.kind === "status_change" && a.newStatus === "emailed"
    ).length;
    sentFromActivities += emailedActivities;

    // Some contacts may already be in "emailed" without historical activity
    // (imports / legacy rows). Count those as one sent email only when we saw
    // zero explicit emailed events.
    if (
      emailedActivities === 0 &&
      c.status === "emailed"
    ) {
      fallbackFromStatus += 1;
    }
  }

  return sentFromActivities + fallbackFromStatus;
}

export function buildUserLeaderboardRows(
  contacts: Contact[],
  chats: ChatLogEntry[],
  profile: LeaderboardUserProfile
): UserLeaderboardRow[] {
  const chatsCount = chats.length;
  const sentEmails = countSentEmails(contacts);
  const conversionRate = sentEmails > 0 ? (chatsCount / sentEmails) * 100 : 0;

  // Single-user local app for now; backend can later supply multi-user rows.
  return [
    {
      rank: 1,
      userId: profile.userId,
      name: profile.name,
      email: profile.email,
      imageUrl: profile.imageUrl,
      school: primarySchool(contacts),
      chats: chatsCount,
      sentEmails,
      conversionRate,
    },
  ];
}
