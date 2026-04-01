"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef } from "react";
import { useChatLog } from "@/context/chat-log-context";
import { useOutreach } from "@/context/outreach-context";
import { countSentEmails } from "@/lib/leaderboard";

const DEBOUNCE_MS = 2500;

/**
 * Registers the signed-in user on the Supabase leaderboard and keeps stats in sync.
 */
export function LeaderboardSync() {
  const { isLoaded: clerkLoaded, isSignedIn } = useAuth();
  const { contacts, hydrated: outreachHydrated } = useOutreach();
  const { chats, hydrated: chatsHydrated } = useChatLog();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!outreachHydrated || !chatsHydrated || !clerkLoaded || !isSignedIn) {
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      const sentEmails = countSentEmails(contacts);
      void (async () => {
        try {
          const res = await fetch("/api/leaderboard/me", {
            method: "PUT",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chatsCount: chats.length,
              sentEmailsCount: sentEmails,
            }),
          });
          if (res.ok) {
            window.dispatchEvent(new CustomEvent("leaderboard-updated"));
          }
        } catch {
          /* offline */
        }
      })();
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    outreachHydrated,
    chatsHydrated,
    clerkLoaded,
    isSignedIn,
    contacts,
    chats,
  ]);

  return null;
}
