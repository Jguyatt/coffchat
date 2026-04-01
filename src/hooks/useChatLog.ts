"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  startTransition,
} from "react";
import type { ChatLogEntry } from "@/lib/types";
import { loadChatLogs, saveChatLogs } from "@/lib/chat-log-storage";

function newId() {
  return crypto.randomUUID();
}

function nowIso() {
  return new Date().toISOString();
}

export type ChatLogInput = {
  contactId: string | null;
  happenedAt: string;
  notes: string;
  followUpReminderDate: string | null;
};

export function useChatLogInternal() {
  const [chats, setChats] = useState<ChatLogEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    startTransition(() => {
      setChats(loadChatLogs());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveChatLogs(chats);
  }, [chats, hydrated]);

  const addChat = useCallback((input: ChatLogInput) => {
    const t = nowIso();
    const entry: ChatLogEntry = {
      id: newId(),
      contactId: input.contactId,
      happenedAt: input.happenedAt,
      notes: input.notes.trim(),
      followUpReminderDate: input.followUpReminderDate,
      createdAt: t,
      updatedAt: t,
    };
    setChats((prev) => [entry, ...prev]);
    return entry.id;
  }, []);

  const updateChat = useCallback((id: string, patch: Partial<ChatLogInput>) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next: ChatLogEntry = {
          ...c,
          updatedAt: nowIso(),
        };
        if (patch.contactId !== undefined) next.contactId = patch.contactId;
        if (patch.happenedAt !== undefined) next.happenedAt = patch.happenedAt;
        if (patch.notes !== undefined) next.notes = patch.notes.trim();
        if (patch.followUpReminderDate !== undefined) {
          next.followUpReminderDate = patch.followUpReminderDate;
        }
        return next;
      })
    );
  }, []);

  const deleteChat = useCallback((id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
  }, []);

  /** Chats with a reminder date in the next 60 days or overdue, soonest first */
  const reminderQueue = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const horizon = new Date(today);
    horizon.setDate(horizon.getDate() + 60);

    const withReminder = chats.filter((c) => c.followUpReminderDate);
    const ymd = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    return withReminder
      .filter((c) => {
        if (!c.followUpReminderDate) return false;
        return c.followUpReminderDate <= ymd(horizon);
      })
      .sort((a, b) =>
        (a.followUpReminderDate ?? "").localeCompare(b.followUpReminderDate ?? "")
      );
  }, [chats]);

  const sortedChats = useMemo(
    () =>
      [...chats].sort((a, b) =>
        b.happenedAt.localeCompare(a.happenedAt)
      ),
    [chats]
  );

  return {
    chats: sortedChats,
    hydrated,
    addChat,
    updateChat,
    deleteChat,
    reminderQueue,
  };
}
