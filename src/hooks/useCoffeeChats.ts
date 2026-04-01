"use client";

import { useCallback, useEffect, useState, startTransition } from "react";
import type { CoffeeChat } from "@/lib/coffee-chats";
import { STORAGE_KEY, sortChatsByDate } from "@/lib/coffee-chats";

function load(): CoffeeChat[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return sortChatsByDate(parsed as CoffeeChat[]);
  } catch {
    return [];
  }
}

export function useCoffeeChats() {
  const [chats, setChats] = useState<CoffeeChat[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    startTransition(() => {
      setChats(load());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats, hydrated]);

  const add = useCallback((chat: Omit<CoffeeChat, "id" | "createdAt">) => {
    const now = new Date().toISOString();
    const row: CoffeeChat = {
      ...chat,
      id: crypto.randomUUID(),
      createdAt: now,
    };
    setChats((prev) => sortChatsByDate([...prev, row]));
  }, []);

  const update = useCallback((id: string, patch: Partial<CoffeeChat>) => {
    setChats((prev) =>
      sortChatsByDate(
        prev.map((c) => (c.id === id ? { ...c, ...patch, id: c.id } : c))
      )
    );
  }, []);

  const remove = useCallback((id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { chats, hydrated, add, update, remove };
}
