"use client";

import { useEffect, useState } from "react";
import { addMonths, format } from "date-fns";
import type { ChatLogEntry, Contact } from "@/lib/types";
import type { ChatLogInput } from "@/hooks/useChatLog";
import { isoFromDateYmd, todayYmd, ymdFromIso } from "@/lib/chat-dates";
import { contactDisplayName } from "@/lib/outreach-helpers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function ymdFromDate(d: Date) {
  return format(d, "yyyy-MM-dd");
}

function presetReminder(months: number) {
  return ymdFromDate(addMonths(new Date(), months));
}

export function ChatLogDialog({
  open,
  onOpenChange,
  contacts,
  editing,
  defaultContactId,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contacts: Contact[];
  editing: ChatLogEntry | null;
  defaultContactId?: string | null;
  onSave: (input: ChatLogInput, id?: string) => void;
}) {
  const [contactId, setContactId] = useState<string>("__none__");
  const [happenedYmd, setHappenedYmd] = useState(todayYmd());
  const [notes, setNotes] = useState("");
  const [reminderYmd, setReminderYmd] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      if (editing) {
        const cid = editing.contactId;
        setContactId(
          cid && contacts.some((c) => c.id === cid) ? cid : "__none__"
        );
        setHappenedYmd(ymdFromIso(editing.happenedAt));
        setNotes(editing.notes);
        setReminderYmd(editing.followUpReminderDate ?? "");
      } else {
        setContactId(
          defaultContactId && contacts.some((c) => c.id === defaultContactId)
            ? defaultContactId
            : "__none__"
        );
        setHappenedYmd(todayYmd());
        setNotes("");
        setReminderYmd("");
      }
    });
  }, [open, editing, defaultContactId, contacts]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input: ChatLogInput = {
      contactId:
        contactId === "__none__" || !contactId ? null : contactId,
      happenedAt: isoFromDateYmd(happenedYmd),
      notes,
      followUpReminderDate: reminderYmd.trim() ? reminderYmd.trim() : null,
    };
    onSave(input, editing?.id);
    onOpenChange(false);
  }

  const sortedContacts = [...contacts].sort((a, b) =>
    contactDisplayName(a).localeCompare(contactDisplayName(b))
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit chat" : "Log a chat"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="chat-contact">Contact (optional)</Label>
            <Select
              value={contactId}
              onValueChange={(v) => setContactId(v ?? "__none__")}
            >
              <SelectTrigger id="chat-contact">
                <SelectValue placeholder="Link to pipeline" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">No link</SelectItem>
                {sortedContacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {contactDisplayName(c)}
                    {c.firm ? ` · ${c.firm}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="chat-date">When</Label>
            <Input
              id="chat-date"
              type="date"
              required
              value={happenedYmd}
              onChange={(e) => setHappenedYmd(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="chat-notes">Notes</Label>
            <Textarea
              id="chat-notes"
              rows={5}
              placeholder="What you talked about, next steps, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="chat-reminder">Follow-up reminder (optional)</Label>
            <Input
              id="chat-reminder"
              type="date"
              value={reminderYmd}
              onChange={(e) => setReminderYmd(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setReminderYmd(presetReminder(1))}
              >
                +1 month
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setReminderYmd(presetReminder(3))}
              >
                +3 months
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setReminderYmd(presetReminder(6))}
              >
                +6 months
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => setReminderYmd("")}
              >
                Clear
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              You’ll see this on the Chats page when the date is coming up.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="submit">{editing ? "Save" : "Add chat"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
