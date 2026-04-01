"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ActivityLog } from "@/components/ActivityLog";
import { DraftModal } from "@/components/DraftModal";
import { StatusBadge } from "@/components/StatusBadge";
import { useOutreach } from "@/context/outreach-context";
import {
  contactDisplayName,
  daysSince,
  defaultFollowUpDateSuggestion,
} from "@/lib/outreach-helpers";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  type OutreachStatus,
} from "@/lib/types";
import type { ResponseLogType } from "@/lib/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EmailVerifiedBadge } from "@/components/contacts/EmailVerifiedBadge";
import { FirmLogo } from "@/components/firms/FirmLogo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
export default function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    hydrated,
    getById,
    updateContact,
    deleteContact,
    setStatus,
    logResponse,
  } = useOutreach();

  const contact = getById(id);
  const [draftOpen, setDraftOpen] = useState(false);
  const [emailPrompt, setEmailPrompt] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<OutreachStatus | null>(
    null
  );
  const [fuDate, setFuDate] = useState(() =>
    defaultFollowUpDateSuggestion(contact)
  );

  const [responseType, setResponseType] = useState<ResponseLogType | "">("");
  const [responseNotes, setResponseNotes] = useState("");
  const [contactFormError, setContactFormError] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Loading…</p>
      </AppShell>
    );
  }

  if (!contact) {
    return (
      <AppShell>
        <p className="text-muted-foreground">Contact not found.</p>
        <Link
          href="/contacts"
          className={cn(buttonVariants({ variant: "outline" }), "mt-4 inline-flex")}
        >
          Back
        </Link>
      </AppShell>
    );
  }

  const c = contact;
  const d = daysSince(c.lastContactAt);

  function handleStatusChange(next: OutreachStatus) {
    if (next === "emailed" && c.status !== "emailed") {
      setPendingStatus(next);
      setFuDate(defaultFollowUpDateSuggestion(c));
      setEmailPrompt(true);
      return;
    }
    setStatus(c.id, next);
  }

  function confirmEmailed() {
    if (!pendingStatus) return;
    setStatus(c.id, pendingStatus, { followUpDueDate: fuDate });
    setEmailPrompt(false);
    setPendingStatus(null);
  }

  function submitResponse(e: React.FormEvent) {
    e.preventDefault();
    if (!responseType) return;
    logResponse(c.id, responseType, responseNotes);
    setResponseType("");
    setResponseNotes("");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 pb-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/contacts"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "-ml-2 mb-2 inline-flex"
              )}
            >
              ← Contacts
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight">
              {contactDisplayName(c)}
            </h1>
            <p className="text-muted-foreground">
              {[c.title, c.firm, c.school].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/chats?contactId=${c.id}`}
              className={cn(buttonVariants({ variant: "outline" }), "inline-flex")}
            >
              Log chat
            </Link>
            <Button type="button" onClick={() => setDraftOpen(true)}>
              Draft email
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (typeof window !== "undefined" && window.confirm("Delete?")) {
                  deleteContact(c.id);
                  router.push("/contacts");
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <StatusBadge status={c.status} />
              <Select
                value={c.status}
                onValueChange={(v) => handleStatusChange(v as OutreachStatus)}
              >
                <SelectTrigger className="w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Touch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>
                <span className="text-muted-foreground">Days since contact: </span>
                {d != null ? `${d}d` : "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Follow-up due: </span>
                {c.followUpDueDate ?? "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              key={c.updatedAt}
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const school = String(fd.get("school") ?? "").trim();
                if (!school) {
                  setContactFormError("School is required.");
                  return;
                }
                setContactFormError(null);
                updateContact(c.id, {
                  firstName: String(fd.get("firstName") ?? "").trim(),
                  lastName: String(fd.get("lastName") ?? "").trim(),
                  school,
                  firm: String(fd.get("firm") ?? "").trim(),
                  title: String(fd.get("title") ?? "").trim(),
                  email: String(fd.get("email") ?? "").trim(),
                  linkedInUrl: String(fd.get("linkedInUrl") ?? "").trim(),
                  notes: String(fd.get("notes") ?? "").trim(),
                });
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  defaultValue={c.firstName}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  defaultValue={c.lastName}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="school">School</Label>
                <Input
                  id="school"
                  name="school"
                  defaultValue={c.school}
                  required
                  onChange={() => setContactFormError(null)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="firm">Firm</Label>
                <div className="flex items-center gap-3">
                  <FirmLogo displayName={c.firm} size={40} />
                  <Input
                    id="firm"
                    name="firm"
                    defaultValue={c.firm}
                    className="min-w-0 flex-1"
                  />
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" defaultValue={c.title} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Label htmlFor="email">Email</Label>
                  <EmailVerifiedBadge contact={c} compact />
                </div>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={c.email}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="linkedInUrl">LinkedIn URL</Label>
                <Input
                  id="linkedInUrl"
                  name="linkedInUrl"
                  type="url"
                  placeholder="https://www.linkedin.com/in/…"
                  defaultValue={c.linkedInUrl}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  defaultValue={c.notes}
                />
              </div>
              {contactFormError ? (
                <p className="text-sm text-destructive sm:col-span-2">
                  {contactFormError}
                </p>
              ) : null}
              <Button type="submit" className="sm:col-span-2 w-fit">
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Log response</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submitResponse}>
              <div className="space-y-1.5">
                <Label>Response</Label>
                <Select
                  value={responseType}
                  onValueChange={(v) => setResponseType(v as ResponseLogType)}
                >
                  <SelectTrigger className="w-full min-w-0">
                    <SelectValue placeholder="Select…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                    <SelectItem value="no_reply">No reply</SelectItem>
                    <SelectItem value="meeting_booked">Meeting booked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="respNotes">Notes</Label>
                <Textarea
                  id="respNotes"
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <Button type="submit" disabled={!responseType}>
                Log response
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityLog entries={c.activities} />
          </CardContent>
        </Card>
      </div>

      <DraftModal
        open={draftOpen}
        onOpenChange={setDraftOpen}
        contact={c}
      />

      <Dialog open={emailPrompt} onOpenChange={setEmailPrompt}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Follow-up reminder</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Reminders use a <span className="font-medium text-foreground">2-week</span> cadence
            when you set a first message date in the pipeline. Otherwise defaults to 2 weeks
            from today.
          </p>
          <div className="space-y-2">
            <Label htmlFor="fu">Date</Label>
            <Input
              id="fu"
              type="date"
              value={fuDate}
              onChange={(e) => setFuDate(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEmailPrompt(false);
                setPendingStatus(null);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={confirmEmailed}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
