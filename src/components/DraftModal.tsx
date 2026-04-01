"use client";

import { useMemo, useState } from "react";
import { Copy, Mail } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { Contact } from "@/lib/types";
import {
  draftTierFromSchool,
  type DraftTier,
} from "@/lib/draft-email-tier";

function buildMailto(contact: Contact, subject: string, body: string) {
  const params = new URLSearchParams({
    subject: subject || "Quick question",
    body,
  });
  const to = contact.email.trim();
  const base = to ? `mailto:${encodeURIComponent(to)}?` : "mailto:?";
  return base + params.toString();
}

const TIER_LABEL: Record<DraftTier, string> = {
  uoft: "UofT — subject uses a club / campus tie when possible",
  canadian: "Canadian — subject uses a Canadian tie or “Canadian student”",
  generic: "Generic — minimal subject (name / firm / city); fewer replies expected",
};

export function DraftModal({
  open,
  onOpenChange,
  contact,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  contact: Contact | null;
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tier, setTier] = useState<DraftTier | null>(null);
  const [planningNycVisit, setPlanningNycVisit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const expectedTier = useMemo(
    () => (contact ? draftTierFromSchool(contact.school) : null),
    [contact]
  );

  async function runDraft() {
    if (!contact) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: contact.firstName,
          lastName: contact.lastName,
          firm: contact.firm,
          title: contact.title,
          school: contact.school,
          notes: contact.notes,
          planningNycVisit,
        }),
      });
      const data = (await res.json()) as {
        subject?: string;
        body?: string;
        tier?: DraftTier;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setSubject(data.subject ?? "");
      setBody(data.body ?? "");
      setTier(data.tier ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Draft failed");
    } finally {
      setLoading(false);
    }
  }

  function copyAll() {
    const block = [
      subject.trim() ? `Subject: ${subject.trim()}` : "",
      "",
      body.trim(),
    ]
      .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
      .join("\n");
    if (!block.trim()) return;
    void navigator.clipboard.writeText(block.trim());
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          setSubject("");
          setBody("");
          setTier(null);
          setError(null);
          setPlanningNycVisit(false);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Draft email</DialogTitle>
        </DialogHeader>
        {contact ? (
          <p className="text-sm text-muted-foreground">
            To: {contact.email || "—"} · {contact.firm}
            {contact.school ? (
              <>
                {" "}
                · <span className="text-foreground/80">{contact.school}</span>
              </>
            ) : null}
          </p>
        ) : null}
        {(tier ?? expectedTier) ? (
          <p className="text-[12px] leading-snug text-muted-foreground">
            {TIER_LABEL[tier ?? expectedTier!]}
            {!tier && expectedTier ? (
              <span className="text-muted-foreground/80">
                {" "}
                (from school field — generate to apply)
              </span>
            ) : null}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-tight">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 rounded border-border"
              checked={planningNycVisit}
              onChange={(e) => setPlanningNycVisit(e.target.checked)}
            />
            <span>
              Mention a planned <span className="font-medium">NYC</span> trip in
              the body (one short sentence)
            </span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => void runDraft()}
            disabled={loading || !contact}
          >
            {loading ? "Generating…" : "Generate with Perplexity"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={copyAll}
            disabled={!body.trim()}
          >
            <Copy className="mr-2 size-4" />
            Copy subject & body
          </Button>
          <a
            href={contact ? buildMailto(contact, subject, body) : "#"}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "inline-flex"
            )}
          >
            <Mail className="mr-2 size-4" />
            Open in Outlook
          </a>
        </div>
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="draft-subject">Subject</Label>
          <Input
            id="draft-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Generate to fill…"
            className="font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="draft-body">Body</Label>
          <Textarea
            id="draft-body"
            className="min-h-[220px] font-mono text-sm"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Short, times you’re free, resume attached — generate or write your own…"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
