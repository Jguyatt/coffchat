"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useChatLogInternal } from "@/hooks/useChatLog";

type ChatLogValue = ReturnType<typeof useChatLogInternal>;

const ChatLogContext = createContext<ChatLogValue | null>(null);

export function ChatLogProvider({ children }: { children: ReactNode }) {
  const value = useChatLogInternal();
  return (
    <ChatLogContext.Provider value={value}>{children}</ChatLogContext.Provider>
  );
}

export function useChatLog() {
  const ctx = useContext(ChatLogContext);
  if (!ctx) {
    throw new Error("useChatLog must be used within ChatLogProvider");
  }
  return ctx;
}
