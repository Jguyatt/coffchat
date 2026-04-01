import type { ChatLogEntry } from "@/lib/types";

export const CHAT_LOG_STORAGE_KEY = "coffchat_chat_logs";

export function loadChatLogs(): ChatLogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as ChatLogEntry[];
  } catch {
    return [];
  }
}

export function saveChatLogs(chats: ChatLogEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHAT_LOG_STORAGE_KEY, JSON.stringify(chats));
}
