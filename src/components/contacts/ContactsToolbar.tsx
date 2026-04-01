"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  ListFilter,
  Search,
  Table2,
  X,
} from "lucide-react";
import type { OutreachStatus } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/types";
import { AddContactForm } from "@/components/AddContactForm";
import { ContactsImportExportButtons } from "@/components/contacts/ContactsImportExportButtons";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type SortKey = "followUp" | "name" | "firm";

type ViewMode = "board" | "table";

export function ContactsToolbar({
  search,
  onSearchChange,
  statusFilters,
  onStatusFiltersChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  totalCount,
  filteredCount,
  highlights,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilters: OutreachStatus[];
  onStatusFiltersChange: (v: OutreachStatus[]) => void;
  sort: SortKey;
  onSortChange: (v: SortKey) => void;
  view: ViewMode;
  onViewChange: (v: ViewMode) => void;
  totalCount: number;
  filteredCount: number;
  /** Renders between the page title and the search row (e.g. top firms / schools). */
  highlights?: ReactNode;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleStatus(s: OutreachStatus) {
    if (statusFilters.includes(s)) {
      onStatusFiltersChange(statusFilters.filter((x) => x !== s));
    } else {
      onStatusFiltersChange([...statusFilters, s]);
    }
  }

  function clearFilters() {
    onStatusFiltersChange([]);
    onSearchChange("");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted-foreground">
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Outreach
            </Link>
            <span className="mx-1.5 text-border">/</span>
            <span className="text-foreground">Contacts</span>
          </nav>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Contacts
            </h1>
            <span className="text-sm tabular-nums text-muted-foreground">
              {filteredCount === totalCount
                ? `${totalCount} total`
                : `${filteredCount} of ${totalCount}`}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:pt-0.5">
          <kbd className="pointer-events-none hidden h-7 select-none items-center gap-1 rounded-md border border-border/80 bg-muted/50 px-2 font-mono text-[11px] font-medium text-muted-foreground sm:inline-flex">
            <span className="text-xs">⌘</span>K
          </kbd>
          <ContactsImportExportButtons />
          <AddContactForm
            trigger={
              <Button type="button" size="sm" className="h-9 rounded-lg px-4 font-medium">
                Add contact
              </Button>
            }
          />
        </div>
      </div>

      {highlights}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
            aria-hidden
          />
          <Input
            ref={searchRef}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, firm, title, notes…"
            className="h-10 rounded-lg border-border/80 bg-muted/30 pl-9 pr-3 text-[13px] shadow-sm transition-colors placeholder:text-muted-foreground/70 focus-visible:bg-background"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 gap-1.5 rounded-lg border-border/80 bg-background px-3 font-normal",
                statusFilters.length > 0 &&
                  "border-foreground/20 bg-muted/80 text-foreground ring-1 ring-border/60"
              )}
            >
              <ListFilter className="size-3.5 shrink-0" />
              Filters
              {statusFilters.length > 0 ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-background/80 text-[11px] font-medium text-foreground">
                  {statusFilters.length}
                </span>
              ) : null}
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Status
              </p>
              <div className="flex flex-col gap-2">
                {STATUS_ORDER.map((s) => (
                  <label
                    key={s}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-muted/80"
                  >
                    <input
                      type="checkbox"
                      className="size-3.5 rounded border-border"
                      checked={statusFilters.includes(s)}
                      onChange={() => toggleStatus(s)}
                    />
                    {STATUS_LABELS[s]}
                  </label>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <div className="flex items-center gap-1.5">
            <Label htmlFor="contact-sort" className="sr-only">
              Sort
            </Label>
            <select
              id="contact-sort"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              className="h-9 rounded-lg border border-border/80 bg-background px-2.5 text-[13px] text-foreground shadow-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="followUp">Sort: Follow-up</option>
              <option value="name">Sort: Name</option>
              <option value="firm">Sort: Firm</option>
            </select>
          </div>

          <div className="ml-auto flex items-center rounded-lg border border-border/80 bg-muted/20 p-0.5 sm:ml-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 gap-1.5 rounded-md px-3 font-normal",
                view === "board" && "bg-background shadow-sm"
              )}
              onClick={() => onViewChange("board")}
            >
              <LayoutGrid className="size-3.5" />
              Board
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 gap-1.5 rounded-md px-3 font-normal",
                view === "table" && "bg-background shadow-sm"
              )}
              onClick={() => onViewChange("table")}
            >
              <Table2 className="size-3.5" />
              Table
            </Button>
          </div>
        </div>
      </div>

      {(statusFilters.length > 0 || search.trim()) && (
        <div className="flex flex-wrap items-center gap-2">
          {statusFilters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleStatus(s)}
              className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {STATUS_LABELS[s]}
              <X className="size-3 opacity-60" />
            </button>
          ))}
          {(search.trim() || statusFilters.length > 0) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground"
              onClick={clearFilters}
            >
              Clear all
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
