"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  ChevronDown,
  CircleDashed,
  Mail,
  MessageSquareReply,
  Send,
  XCircle,
} from "lucide-react";
import { useOutreach } from "@/context/outreach-context";
import { STATUS_BADGE_STYLES } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format, parse } from "date-fns";
import {
  followUpScheduleFromAnchor,
  isYmdFuture,
  recomputeFollowUpDueDate,
} from "@/lib/outreach-helpers";
import type { Contact } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER, type OutreachStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { ComponentType } from "react";

const STATUS_ICONS: Record<
  OutreachStatus,
  ComponentType<{ className?: string }>
> = {
  not_started: CircleDashed,
  emailed: Mail,
  followed_up: Send,
  replied: MessageSquareReply,
  meeting_booked: CalendarCheck,
  closed_dead: XCircle,
};

export function StatusStagePopover({
  contact,
  compact,
}: {
  contact: Contact;
  compact?: boolean;
}) {
  const { applyContactPipeline, markFollowUpSent } = useOutreach();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<OutreachStatus>(contact.status);
  const [anchor, setAnchor] = useState(contact.firstMessageDate ?? "");

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      setStage(contact.status);
      setAnchor(contact.firstMessageDate ?? "");
    });
  }, [open, contact.status, contact.firstMessageDate]);

  const anchorYmd = anchor.trim();
  const anchorScheduledFuture = anchorYmd ? isYmdFuture(anchorYmd) : false;
  const schedule =
    anchorYmd ? followUpScheduleFromAnchor(anchorYmd) : null;
  const nextDue = recomputeFollowUpDueDate({
    firstMessageDate: anchorYmd || null,
    followUpsSent: contact.followUpsSent,
    followUpDueDate: contact.followUpDueDate,
  });
  const sent = contact.followUpsSent ?? 0;
  const showFollowUpSent =
    contact.status === "followed_up" &&
    !!contact.firstMessageDate &&
    sent < 3;

  function apply() {
    applyContactPipeline(contact.id, {
      status: stage,
      firstMessageDate: anchorYmd ? anchorYmd : null,
    });
    setOpen(false);
  }

  function onFollowUpSent() {
    markFollowUpSent(contact.id);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        className={cn(
          "inline-flex max-w-full items-center gap-1 font-medium outline-none transition-[box-shadow] focus-visible:ring-2 focus-visible:ring-ring/50",
          compact &&
            "h-6 min-h-6 rounded-md px-2 py-0 text-[11px] font-semibold leading-none",
          !compact && "rounded-md px-2.5 py-1 text-xs",
          STATUS_BADGE_STYLES[contact.status]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="truncate">{STATUS_LABELS[contact.status]}</span>
        <ChevronDown className="size-3 shrink-0 opacity-60" aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(100vw-2rem,22rem)] overflow-visible p-3"
        align="start"
        onClick={(e) => e.stopPropagation()}
      >
        <PopoverHeader className="space-y-1 pb-2">
          <PopoverTitle className="text-sm">Pipeline stage</PopoverTitle>
          <PopoverDescription className="text-xs">
            Set the first message date (sent or scheduled). Follow-ups are due
            every 2 weeks after that date.
          </PopoverDescription>
        </PopoverHeader>
        <div className="flex flex-col gap-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Stage</span>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_ORDER.map((s) => {
                const Icon = STATUS_ICONS[s];
                const active = stage === s;
                return (
                  <button
                    key={s}
                    type="button"
                    title={STATUS_LABELS[s]}
                    aria-label={STATUS_LABELS[s]}
                    onClick={() => setStage(s)}
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors",
                      active
                        ? "border-foreground/35 bg-muted text-foreground"
                        : "border-border/80 bg-muted/40 hover:bg-muted"
                    )}
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {STATUS_LABELS[stage]}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={`anchor-${contact.id}`}
                className="text-xs leading-tight"
              >
                First message sent / scheduled
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 shrink-0 px-2 text-[11px] font-medium"
                onClick={() =>
                  setAnchor(format(new Date(), "yyyy-MM-dd"))
                }
              >
                Today
              </Button>
            </div>
            <Input
              id={`anchor-${contact.id}`}
              type="date"
              value={anchor}
              onChange={(e) => setAnchor(e.target.value)}
              className="h-9"
            />
            {anchorYmd && anchorScheduledFuture ? (
              <p className="text-[11px] leading-snug text-muted-foreground">
                Scheduled for{" "}
                <span className="font-medium text-foreground">
                  {format(
                    parse(anchorYmd, "yyyy-MM-dd", new Date()),
                    "MMMM d, yyyy"
                  )}
                </span>
              </p>
            ) : null}
            {schedule ? (
              <ul className="space-y-1 rounded-md border border-border/60 bg-muted/30 px-2 py-2 text-[11px] text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">1st FU:</span>{" "}
                  {schedule.first}
                </li>
                <li>
                  <span className="font-medium text-foreground">2nd FU:</span>{" "}
                  {schedule.second}
                </li>
                <li>
                  <span className="font-medium text-foreground">3rd FU:</span>{" "}
                  {schedule.third}
                </li>
              </ul>
            ) : null}
            <p className="text-[11px] leading-snug text-muted-foreground">
              {anchorScheduledFuture
                ? "Next follow-up will be due: "
                : "Next follow-up due: "}
              <span className="font-medium text-foreground">
                {nextDue ?? "—"}
              </span>
              {sent > 0 ? (
                <span className="block pt-0.5">
                  Follow-ups logged: {sent} / 3
                </span>
              ) : null}
            </p>
          </div>

          {showFollowUpSent ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => {
                onFollowUpSent();
              }}
            >
              Follow up sent
            </Button>
          ) : null}

          <Button type="button" size="sm" className="w-full" onClick={apply}>
            Save
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
