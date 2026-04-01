import type { Contact } from "@/lib/types";

export function countSentEmails(contacts: Contact[]): number {
  let sentFromActivities = 0;
  let fallbackFromStatus = 0;

  for (const c of contacts) {
    const emailedActivities = c.activities.filter(
      (a) => a.kind === "status_change" && a.newStatus === "emailed"
    ).length;
    sentFromActivities += emailedActivities;

    if (emailedActivities === 0 && c.status === "emailed") {
      fallbackFromStatus += 1;
    }
  }

  return sentFromActivities + fallbackFromStatus;
}
