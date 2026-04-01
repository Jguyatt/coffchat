"use client";

import { format } from "date-fns";
import type { ActivityEntry } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

function formatTime(iso: string) {
  try {
    return format(new Date(iso), "MMM d, yyyy · h:mm a");
  } catch {
    return iso;
  }
}

export function ActivityLog({ entries }: { entries: ActivityEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No activity yet.</p>
    );
  }

  return (
    <ScrollArea className="h-[min(60vh,420px)] pr-4">
      <ol className="space-y-4">
        {entries.map((a, i) => (
          <li key={a.id}>
            {i > 0 && <Separator className="mb-4" />}
            <div className="text-xs text-muted-foreground">
              {formatTime(a.at)}
            </div>
            {a.kind === "status_change" && (
              <p className="mt-1 text-sm">
                Status:{" "}
                {a.previousStatus != null && (
                  <span className="text-muted-foreground">
                    {STATUS_LABELS[a.previousStatus]}
                  </span>
                )}
                {a.previousStatus != null && a.newStatus != null && (
                  <span className="mx-1">→</span>
                )}
                {a.newStatus != null && (
                  <span className="font-medium text-foreground">
                    {STATUS_LABELS[a.newStatus]}
                  </span>
                )}
              </p>
            )}
            {a.kind === "response_logged" && (
              <div className="mt-1 text-sm">
                <span className="font-medium capitalize">
                  {a.responseType?.replace("_", " ")}
                </span>
                {a.notes ? (
                  <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                    {a.notes}
                  </p>
                ) : null}
              </div>
            )}
            {a.kind === "note" && a.notes && (
              <p className="mt-1 text-sm text-foreground">{a.notes}</p>
            )}
          </li>
        ))}
      </ol>
    </ScrollArea>
  );
}
