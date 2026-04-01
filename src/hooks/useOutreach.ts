"use client";

import { useAuth } from "@clerk/nextjs";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  startTransition,
} from "react";
import type {
  ActivityEntry,
  Contact,
  OutreachStatus,
  ResponseLogType,
} from "@/lib/types";
import { mergeContactsByUpdatedAt } from "@/lib/contact-merge";
import { loadContacts, saveContacts } from "@/lib/storage";
import type { ParsedContactFields } from "@/lib/csv";
import { recomputeFollowUpDueDate } from "@/lib/outreach-helpers";
import { normalizeLinkedInUrl } from "@/lib/linkedin-url";

function newId() {
  return crypto.randomUUID();
}

function nowIso() {
  return new Date().toISOString();
}

const CLOUD_PUSH_DEBOUNCE_MS = 1100;

export function useOutreachInternal() {
  const { isLoaded: clerkLoaded, isSignedIn, userId } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [hydrated, setHydrated] = useState(false);
  /** After first GET /api/sync-contacts finishes — blocks auto-push from overwriting cloud before merge. */
  const [cloudPullDone, setCloudPullDone] = useState(false);
  const [lastCloudPushAt, setLastCloudPushAt] = useState<number | null>(null);

  useEffect(() => {
    startTransition(() => {
      setContacts(loadContacts());
      setHydrated(true);
    });
  }, []);

  /** Pull from Supabase when signed in, then merge with local by updatedAt. */
  useEffect(() => {
    if (!hydrated || !clerkLoaded) return;
    if (!isSignedIn || !userId) {
      setCloudPullDone(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/sync-contacts", {
          credentials: "same-origin",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          configured?: boolean;
          contacts?: Contact[];
        };
        if (data.configured === false) return;
        const cloud = Array.isArray(data.contacts) ? data.contacts : [];
        if (cloud.length === 0) return;

        setContacts((prev) => {
          if (prev.length === 0) return cloud;
          return mergeContactsByUpdatedAt(prev, cloud);
        });
      } catch {
        /* offline or misconfigured Supabase */
      } finally {
        if (!cancelled) setCloudPullDone(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrated, clerkLoaded, isSignedIn, userId]);

  /** Debounced push to Supabase whenever contacts change (signed-in users only). */
  useEffect(() => {
    if (!hydrated || !cloudPullDone || !clerkLoaded || !isSignedIn || !userId) {
      return;
    }

    const id = setTimeout(() => {
      void (async () => {
        try {
          const res = await fetch("/api/sync-contacts", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contacts }),
          });
          if (res.ok) setLastCloudPushAt(Date.now());
        } catch {
          /* offline */
        }
      })();
    }, CLOUD_PUSH_DEBOUNCE_MS);

    return () => clearTimeout(id);
  }, [contacts, hydrated, cloudPullDone, clerkLoaded, isSignedIn, userId]);

  useEffect(() => {
    if (!hydrated) return;
    saveContacts(contacts);
  }, [contacts, hydrated]);

  const addContact = useCallback(
    (
      partial: Omit<
        Contact,
        "id" | "createdAt" | "updatedAt" | "activities"
      > & { activities?: ActivityEntry[] }
    ) => {
      const c: Contact = {
        id: newId(),
        firstName: partial.firstName,
        lastName: partial.lastName,
        school: partial.school,
        firm: partial.firm,
        title: partial.title,
        email: partial.email,
        emailVerificationStatus: partial.emailVerificationStatus ?? null,
        emailVerified: partial.emailVerified ?? false,
        linkedInUrl: normalizeLinkedInUrl(partial.linkedInUrl ?? ""),
        notes: partial.notes,
        status: partial.status,
        createdAt: nowIso(),
        updatedAt: nowIso(),
        lastContactAt: partial.lastContactAt,
        followUpDueDate: partial.followUpDueDate ?? null,
        firstMessageDate: partial.firstMessageDate ?? null,
        followUpsSent: partial.followUpsSent ?? 0,
        activities: partial.activities ?? [],
      };
      c.followUpDueDate = recomputeFollowUpDueDate(c);
      setContacts((prev) => [...prev, c]);
      return c.id;
    },
    []
  );

  /** Merge a backup (e.g. from another browser) into this session; newer `updatedAt` wins per id. */
  const importContactsBackup = useCallback((incoming: Contact[]) => {
    setContacts((prev) => mergeContactsByUpdatedAt(prev, incoming));
  }, []);

  const importRows = useCallback((rows: ParsedContactFields[]) => {
    const ids: string[] = [];
    setContacts((prev) => {
      const next = [...prev];
      for (const row of rows) {
        if (!row.firstName && !row.lastName && !row.email) continue;
        if (!row.school.trim()) continue;
        const c: Contact = {
          id: newId(),
          firstName: row.firstName,
          lastName: row.lastName,
          school: row.school,
          firm: row.firm,
          title: row.title,
          email: row.email,
          emailVerificationStatus: null,
          emailVerified: false,
          linkedInUrl: normalizeLinkedInUrl(row.linkedInUrl),
          notes: row.notes,
          status: "not_started",
          createdAt: nowIso(),
          updatedAt: nowIso(),
          followUpDueDate: null,
          firstMessageDate: null,
          followUpsSent: 0,
          activities: [],
        };
        c.followUpDueDate = recomputeFollowUpDueDate(c);
        next.push(c);
        ids.push(c.id);
      }
      return next;
    });
    return ids;
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<Contact>) => {
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const patchNorm =
          patch.linkedInUrl !== undefined
            ? { ...patch, linkedInUrl: normalizeLinkedInUrl(patch.linkedInUrl) }
            : patch;
        const merged: Contact = {
          ...c,
          ...patchNorm,
          id: c.id,
          updatedAt: nowIso(),
        };
        if (patchNorm.email !== undefined) {
          const pe = String(patchNorm.email ?? "").trim();
          const ce = String(c.email ?? "").trim();
          if (pe !== ce) {
            merged.emailVerified = false;
            merged.emailVerificationStatus = null;
          }
        }
        if (merged.firstMessageDate) {
          merged.followUpDueDate = recomputeFollowUpDueDate(merged);
        } else if (patch.followUpDueDate !== undefined) {
          merged.followUpDueDate = patch.followUpDueDate;
        }
        return merged;
      })
    );
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const pushActivity = useCallback(
    (contactId: string, activity: Omit<ActivityEntry, "id" | "at">) => {
      const entry: ActivityEntry = {
        id: newId(),
        at: nowIso(),
        ...activity,
      };
      setContacts((prev) =>
        prev.map((c) =>
          c.id === contactId
            ? {
                ...c,
                activities: [entry, ...c.activities],
                updatedAt: nowIso(),
              }
            : c
        )
      );
    },
    []
  );

  const setStatus = useCallback(
    (
      id: string,
      newStatus: OutreachStatus,
      options?: {
        followUpDueDate?: string | null;
        touchLastContact?: boolean;
      }
    ) => {
      setContacts((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const prevStatus = c.status;
          const onlyFollowUp =
            prevStatus === newStatus &&
            options?.followUpDueDate !== undefined;

          if (prevStatus === newStatus && !onlyFollowUp) return c;

          let lastContactAt = c.lastContactAt;
          if (options?.touchLastContact !== false && !onlyFollowUp) {
            if (
              newStatus === "emailed" ||
              newStatus === "followed_up" ||
              newStatus === "replied"
            ) {
              lastContactAt = nowIso();
            }
          }

          let followUpDueDate = c.followUpDueDate;
          if (options?.followUpDueDate !== undefined) {
            followUpDueDate = options.followUpDueDate;
          }

          const activities = [...c.activities];
          if (!onlyFollowUp) {
            const act: ActivityEntry = {
              id: newId(),
              at: nowIso(),
              kind: "status_change",
              previousStatus: prevStatus,
              newStatus,
            };
            activities.unshift(act);
          }

          let next: Contact = {
            ...c,
            status: newStatus,
            lastContactAt,
            followUpDueDate,
            activities,
            updatedAt: nowIso(),
          };
          if (next.firstMessageDate) {
            next = {
              ...next,
              followUpDueDate: recomputeFollowUpDueDate(next),
            };
          }
          return next;
        })
      );
    },
    []
  );

  const applyContactPipeline = useCallback(
    (
      id: string,
      args: { status: OutreachStatus; firstMessageDate: string | null }
    ) => {
      setContacts((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const prevStatus = c.status;
          const newStatus = args.status;
          const firstMessageDate = args.firstMessageDate;
          const statusChanged = prevStatus !== newStatus;
          const dateChanged =
            (c.firstMessageDate ?? null) !== (firstMessageDate ?? null);
          if (!statusChanged && !dateChanged) return c;

          let lastContactAt = c.lastContactAt;
          if (statusChanged) {
            if (
              newStatus === "emailed" ||
              newStatus === "followed_up" ||
              newStatus === "replied"
            ) {
              lastContactAt = nowIso();
            }
          }

          const activities = [...c.activities];
          if (statusChanged) {
            activities.unshift({
              id: newId(),
              at: nowIso(),
              kind: "status_change",
              previousStatus: prevStatus,
              newStatus,
            });
          }

          const next: Contact = {
            ...c,
            firstMessageDate,
            status: newStatus,
            lastContactAt,
            activities,
            updatedAt: nowIso(),
          };
          next.followUpDueDate = recomputeFollowUpDueDate(next);
          return next;
        })
      );
    },
    []
  );

  const markFollowUpSent = useCallback((id: string) => {
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (!c.firstMessageDate) return c;
        if ((c.followUpsSent ?? 0) >= 3) return c;
        const sent = Math.min(3, (c.followUpsSent ?? 0) + 1);
        const noteEntry: ActivityEntry = {
          id: newId(),
          at: nowIso(),
          kind: "note",
          notes: `Follow-up ${sent} sent`,
        };
        const next: Contact = {
          ...c,
          followUpsSent: sent,
          lastContactAt: nowIso(),
          activities: [noteEntry, ...c.activities],
          updatedAt: nowIso(),
        };
        next.followUpDueDate = recomputeFollowUpDueDate(next);
        return next;
      })
    );
  }, []);

  const logResponse = useCallback(
    (id: string, responseType: ResponseLogType, notes: string) => {
      setContacts((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const trimmed = notes.trim();
          const responseAct: ActivityEntry = {
            id: newId(),
            at: nowIso(),
            kind: "response_logged",
            responseType,
            notes: trimmed || undefined,
          };

          let nextStatus = c.status;
          if (responseType === "meeting_booked") nextStatus = "meeting_booked";
          else if (responseType === "positive") nextStatus = "replied";
          else if (responseType === "negative") nextStatus = "closed_dead";

          const entries: ActivityEntry[] = [responseAct];
          if (nextStatus !== c.status) {
            entries.unshift({
              id: newId(),
              at: nowIso(),
              kind: "status_change",
              previousStatus: c.status,
              newStatus: nextStatus,
            });
          }

          return {
            ...c,
            status: nextStatus,
            lastContactAt:
              responseType === "no_reply" ? c.lastContactAt : nowIso(),
            activities: [...entries, ...c.activities],
            updatedAt: nowIso(),
          };
        })
      );
    },
    []
  );

  const getById = useCallback(
    (id: string) => contacts.find((c) => c.id === id),
    [contacts]
  );

  const recentActivity = useMemo(() => {
    const flat: (ActivityEntry & { contactId: string; name: string })[] = [];
    for (const c of contacts) {
      const name = [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email;
      for (const a of c.activities) {
        flat.push({ ...a, contactId: c.id, name });
      }
    }
    flat.sort((a, b) => b.at.localeCompare(a.at));
    return flat.slice(0, 10);
  }, [contacts]);

  return {
    contacts,
    hydrated,
    lastCloudPushAt,
    addContact,
    importContactsBackup,
    importRows,
    updateContact,
    deleteContact,
    setStatus,
    applyContactPipeline,
    markFollowUpSent,
    logResponse,
    pushActivity,
    getById,
    recentActivity,
  };
}
