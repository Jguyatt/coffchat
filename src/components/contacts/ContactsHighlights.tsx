"use client";

import { FirmLogo } from "@/components/firms/FirmLogo";
import { SchoolLogo } from "@/components/contacts/SchoolLogo";
import type {
  ScoredFirmRow,
  SchoolChatHighlight,
  SchoolHighlight,
} from "@/lib/outreach-highlights";
import type { FirmStatRow } from "@/lib/toronto-firms";

type HighlightsVariant = "outreach" | "chats";

export function ContactsHighlights({
  variant = "outreach",
  firms,
  schools,
  onFirmClick,
}: {
  variant?: HighlightsVariant;
  firms: ScoredFirmRow[];
  schools: SchoolHighlight[] | SchoolChatHighlight[];
  onFirmClick: (row: FirmStatRow) => void;
}) {
  if (firms.length === 0 && schools.length === 0) return null;

  const sectionAria =
    variant === "chats"
      ? "Top firms and schools by logged chats"
      : "Top firms and schools by outreach";
  const heading = variant === "chats" ? "Most chats" : "Most outreach";

  return (
    <section
      className="rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-4 ring-1 ring-black/[0.04] dark:ring-white/[0.06] md:p-5"
      aria-label={sectionAria}
    >
      <h2 className="mb-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {heading}
      </h2>
      <div className="grid gap-5 md:grid-cols-2 md:gap-8">
        {firms.length > 0 ? (
          <div className="min-w-0 space-y-2">
            <p className="text-[12px] font-medium text-foreground">Firms</p>
            <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {firms.map((s, i) => (
                <li key={s.row.key} className="min-w-0 flex-1 sm:min-w-[180px]">
                  <button
                    type="button"
                    onClick={() => onFirmClick(s.row)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border/40 bg-background/50 px-3 py-2.5 text-left transition-colors hover:bg-muted/50"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/60 text-[11px] font-semibold tabular-nums text-muted-foreground">
                      {i + 1}
                    </span>
                    <FirmLogo
                      firmKey={s.row.key}
                      displayName={s.row.displayName}
                      size={32}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-foreground">
                        {s.row.displayName}
                      </span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {variant === "chats" ? (
                          <>
                            {s.chatCount} chat{s.chatCount === 1 ? "" : "s"}
                            {s.contactedCount > 0
                              ? ` · ${s.contactedCount} contacted`
                              : ""}
                          </>
                        ) : (
                          <>
                            {s.contactedCount} contacted
                            {s.chatCount > 0
                              ? ` · ${s.chatCount} chat${s.chatCount === 1 ? "" : "s"}`
                              : ""}
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {schools.length > 0 ? (
          <div className="min-w-0 space-y-2">
            <p className="text-[12px] font-medium text-foreground">Schools</p>
            <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {schools.map((s, i) => (
                <li key={s.key} className="min-w-0 flex-1 sm:min-w-[180px]">
                  <div className="flex w-full items-center gap-3 rounded-xl border border-border/40 bg-background/50 px-3 py-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/60 text-[11px] font-semibold tabular-nums text-muted-foreground">
                      {i + 1}
                    </span>
                    <SchoolLogo school={s.displayName} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-foreground">
                        {s.displayName}
                      </span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {variant === "chats" &&
                        "chatCount" in s &&
                        typeof s.chatCount === "number"
                          ? `${s.chatCount} chat${s.chatCount === 1 ? "" : "s"}`
                          : "contactedCount" in s
                            ? `${s.contactedCount} contacted`
                            : ""}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
