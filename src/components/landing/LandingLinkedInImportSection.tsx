"use client";

import { Sparkles, Upload } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Static visual — matches Add contact drop zone + form field styling (no upload).
 */
export function LandingLinkedInImportSection() {
  return (
    <section
      id="linkedin-import"
      className="border-b border-border/30 bg-[color-mix(in_srgb,var(--background)_97%,_white_3%)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Drag in a LinkedIn screenshot
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            In{" "}
            <span className="font-medium text-foreground/90">Add contact</span>
            , drop one or more screenshots of a profile (mobile or desktop).
            We read the images, fill the form with name, school, firm, title,
            and profile link, then try to find a work email. After that we can
            append short background notes—clubs, past roles, or other details
            worth referencing in outreach—so you are not starting from a blank
            notes field.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-stretch lg:gap-12">
          {/* Drop zone — same pattern as AddContactForm */}
          <div
            className={cn(
              "flex h-full flex-col rounded-xl border border-dashed border-border bg-muted/40 p-4 text-left",
              "ring-1 ring-black/[0.03]"
            )}
            aria-hidden
          >
            <div className="flex gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background/80 ring-1 ring-border/60">
                <Upload className="size-5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-sm font-medium text-foreground">
                  Drop files or click to upload
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground/90">
                    LinkedIn screenshots
                  </span>{" "}
                  — profile header, About, Experience, or education. Multiple
                  images merge into one contact. Images are compressed in your
                  browser before anything is sent.
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center rounded-lg border border-border/50 bg-background/60 py-6 text-muted-foreground">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex size-14 items-center justify-center rounded-lg border border-border/60 bg-muted/50">
                  <span className="text-[10px] font-semibold uppercase tracking-wider">
                    PNG
                  </span>
                </div>
                <span className="text-[11px]">linkedin-profile.png</span>
              </div>
            </div>
          </div>

          {/* Autofill preview — mirrors add-contact field layout */}
          <div
            className="flex h-full flex-col rounded-2xl border border-border/50 bg-card p-5 shadow-sm ring-1 ring-black/[0.04] sm:p-6"
            aria-hidden
          >
            <div className="mb-4 flex items-center gap-2 text-[13px] font-medium text-foreground">
              <Sparkles className="size-4 text-amber-600/90 dark:text-amber-400/90" />
              Filled for you (example)
            </div>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    First name
                  </Label>
                  <div className="h-9 rounded-md border border-input bg-field px-3 text-[13px] leading-9 text-foreground">
                    Sarah
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Last name
                  </Label>
                  <div className="h-9 rounded-md border border-input bg-field px-3 text-[13px] leading-9 text-foreground">
                    Chen
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">School</Label>
                <div className="h-9 rounded-md border border-input bg-field px-3 text-[13px] leading-9 text-foreground">
                  Wharton
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Firm</Label>
                <div className="h-9 rounded-md border border-input bg-field px-3 text-[13px] leading-9 text-foreground">
                  CPP Investments
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Title</Label>
                <div className="h-9 rounded-md border border-input bg-field px-3 text-[13px] leading-9 text-foreground">
                  Associate, Private Equity
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  LinkedIn URL
                </Label>
                <div className="h-9 truncate rounded-md border border-input bg-field px-3 text-[12px] leading-9 text-foreground/90">
                  https://www.linkedin.com/in/sarah-chen-example
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Notes</Label>
                <div className="min-h-[72px] rounded-md border border-input bg-field px-3 py-2 text-[12px] leading-relaxed text-foreground/90">
                  VP Women in Finance (2023). Prior summer at RBC Capital
                  Markets. Interested in consumer and tech buyouts—worth
                  mentioning in a cold email intro.
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Extra lines are added when they are not already covered by
                  title, firm, or school—review before you save.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
