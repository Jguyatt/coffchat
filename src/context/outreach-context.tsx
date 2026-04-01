"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useOutreachInternal } from "@/hooks/useOutreach";

type OutreachValue = ReturnType<typeof useOutreachInternal>;

const OutreachContext = createContext<OutreachValue | null>(null);

export function OutreachProvider({ children }: { children: ReactNode }) {
  const value = useOutreachInternal();
  return (
    <OutreachContext.Provider value={value}>{children}</OutreachContext.Provider>
  );
}

export function useOutreach() {
  const ctx = useContext(OutreachContext);
  if (!ctx) {
    throw new Error("useOutreach must be used within OutreachProvider");
  }
  return ctx;
}
