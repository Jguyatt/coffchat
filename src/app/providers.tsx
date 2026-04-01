"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { ChatLogProvider } from "@/context/chat-log-context";
import { OutreachProvider } from "@/context/outreach-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <OutreachProvider>
        <ChatLogProvider>{children}</ChatLogProvider>
      </OutreachProvider>
    </ThemeProvider>
  );
}
