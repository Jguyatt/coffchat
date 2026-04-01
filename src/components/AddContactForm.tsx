"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useOutreach } from "@/context/outreach-context";
import { parseContactsCsv } from "@/lib/csv";
import type { ParsedContactFields } from "@/lib/csv";
import { mergeExtracted } from "@/lib/parse-profile-extraction";
import { fileToCompressedBase64 } from "@/lib/compress-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  findContactEmail,
  formatEmailVerificationSummary,
  verificationFieldsFromMeta,
} from "@/lib/find-contact-email";
import { normalizeLinkedInUrl } from "@/lib/linkedin-url";
import { EmailVerifiedBadge } from "@/components/contacts/EmailVerifiedBadge";

/** Run Hunter/pattern lookup when we can identify the person (even if screenshot already has an email — then force Hunter for verification). */
function shouldRunEmailLookup(f: ParsedContactFields): boolean {
  const hasName = f.firstName.trim() && f.lastName.trim();
  const hasLi = f.linkedInUrl.trim();
  return Boolean(hasName || hasLi);
}

const empty: ParsedContactFields = {
  firstName: "",
  lastName: "",
  school: "",
  firm: "",
  title: "",
  email: "",
  linkedInUrl: "",
  notes: "",
};

function isCsvFile(f: File) {
  return (
    f.name.toLowerCase().endsWith(".csv") ||
    f.type === "text/csv" ||
    f.type === "application/vnd.ms-excel"
  );
}

export function AddContactForm({
  trigger,
  onAdded,
}: {
  trigger?: React.ReactNode;
  onAdded?: (id: string) => void;
}) {
  const { addContact, importRows } = useOutreach();
  const [open, setOpen] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [fields, setFields] = useState<ParsedContactFields>(empty);
  const [shotLoading, setShotLoading] = useState(false);
  const [emailLookupBusy, setEmailLookupBusy] = useState(false);
  const [emailLookupHeadline, setEmailLookupHeadline] = useState<string | null>(
    null
  );
  const [emailLookupVerification, setEmailLookupVerification] = useState<
    string | null
  >(null);
  const [emailLookupFail, setEmailLookupFail] = useState<string | null>(null);
  const [notesEnrichBusy, setNotesEnrichBusy] = useState(false);
  const [notesEnrichError, setNotesEnrichError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [emailVerificationDraft, setEmailVerificationDraft] = useState<{
    emailVerified: boolean;
    emailVerificationStatus: string | null;
  } | null>(null);
  const [shotError, setShotError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const dropInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setFields(empty);
      setCsvError(null);
      setShotError(null);
      setEmailLookupHeadline(null);
      setEmailLookupVerification(null);
      setEmailLookupFail(null);
      setEmailLookupBusy(false);
      setNotesEnrichBusy(false);
      setNotesEnrichError(null);
      setFormError(null);
      setEmailVerificationDraft(null);
    }
  }, [open]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fields.school.trim()) {
      setFormError("School is required for every contact.");
      return;
    }
    setFormError(null);
    const id = addContact({
      ...fields,
      status: "not_started",
      emailVerified: emailVerificationDraft?.emailVerified ?? false,
      emailVerificationStatus:
        emailVerificationDraft?.emailVerificationStatus ?? null,
    });
    setOpen(false);
    onAdded?.(id);
  }

  async function importCsvFile(file: File) {
    setCsvError(null);
    try {
      const { rows, errors } = await parseContactsCsv(file);
      const valid = rows.filter((r) => r.school.trim());
      const skipped = rows.length - valid.length;
      const errParts: string[] = [];
      if (skipped > 0) {
        errParts.push(`${skipped} row(s) skipped (School column required).`);
      }
      if (errors.length) errParts.push(errors.slice(0, 3).join("; "));
      if (errParts.length) setCsvError(errParts.join(" "));
      if (valid.length === 0) {
        if (!errParts.length) {
          setCsvError("No rows with a School value.");
        }
        return;
      }
      importRows(valid);
      setOpen(false);
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : "Could not parse CSV");
    }
  }

  async function processScreenshotFiles(files: File[]) {
    setShotError(null);
    setShotLoading(true);
    try {
      const images: { base64: string; mimeType: string }[] = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        images.push(await fileToCompressedBase64(file));
      }
      if (images.length === 0) {
        setShotError("Add at least one image file.");
        return;
      }
      const res = await fetch("/api/parse-profile-screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      });
      const data = (await res.json()) as {
        contact?: ParsedContactFields;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Could not read profile");
      if (!data.contact) throw new Error("No contact data returned");
      setFields((prev) => {
        const merged = mergeExtracted(prev, data.contact!);
        queueMicrotask(() => {
          void (async () => {
            let profile: ParsedContactFields = { ...merged };

            if (shouldRunEmailLookup(profile)) {
              const hadEmailFromScrape = Boolean(profile.email.trim());
              setEmailLookupBusy(true);
              setEmailLookupHeadline(null);
              setEmailLookupVerification(null);
              setEmailLookupFail(null);
              setEmailVerificationDraft(null);
              const result = await findContactEmail(
                profile.firstName,
                profile.lastName,
                profile.firm,
                profile.linkedInUrl,
                {
                  domainOverride: "",
                  forceHunter: hadEmailFromScrape,
                }
              );
              setEmailLookupBusy(false);
              if (result.ok) {
                profile = { ...profile, email: result.email };
                setFields((f) => ({ ...f, email: result.email }));
                setEmailVerificationDraft(
                  verificationFieldsFromMeta(result.meta)
                );
                setEmailLookupHeadline(
                  result.meta.source === "pattern"
                    ? "Email filled from your saved company pattern (no Hunter credit)."
                    : "Email filled via Hunter."
                );
                setEmailLookupVerification(
                  formatEmailVerificationSummary(result.meta)
                );
              } else if (hadEmailFromScrape) {
                setEmailLookupFail(
                  "Couldn’t verify this address with Hunter; email from screenshot kept."
                );
              } else {
                setEmailLookupFail(
                  "Couldn’t find an email automatically. Add a domain in settings or fill email manually."
                );
              }
            }

            setNotesEnrichBusy(true);
            setNotesEnrichError(null);
            try {
              const enrichRes = await fetch("/api/enrich-contact-notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  firstName: profile.firstName,
                  lastName: profile.lastName,
                  school: profile.school,
                  firm: profile.firm,
                  title: profile.title,
                  email: profile.email,
                  linkedInUrl: profile.linkedInUrl,
                  existingNotes: profile.notes,
                }),
              });
              const enrichData = (await enrichRes.json()) as {
                appendToNotes?: string;
                error?: string;
              };
              if (!enrichRes.ok) {
                setNotesEnrichError(
                  enrichData.error ?? "Could not add background notes."
                );
                return;
              }
              const append = enrichData.appendToNotes?.trim();
              if (append) {
                setFields((f) => ({
                  ...f,
                  notes: f.notes.trim()
                    ? `${f.notes.trim()}\n\n${append}`
                    : append,
                }));
              }
            } catch {
              setNotesEnrichError("Could not add background notes.");
            } finally {
              setNotesEnrichBusy(false);
            }
          })();
        });
        return merged;
      });
    } catch (err) {
      setShotError(err instanceof Error ? err.message : "Autofill failed");
    } finally {
      setShotLoading(false);
    }
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const arr = Array.from(fileList);
    const csvFiles = arr.filter(isCsvFile);
    const imageFiles = arr.filter((f) => f.type.startsWith("image/"));

    setCsvError(null);
    setShotError(null);

    if (csvFiles.length > 0 && imageFiles.length > 0) {
      setShotError("Drop either a CSV file or images — not both.");
      return;
    }
    if (csvFiles.length > 1) {
      setCsvError("Only one CSV file at a time.");
      return;
    }
    if (csvFiles.length === 1) {
      await importCsvFile(csvFiles[0]);
      return;
    }

    const nonImages = arr.filter((f) => !f.type.startsWith("image/"));
    if (nonImages.length) {
      setShotError("Use image files or one CSV.");
      return;
    }
    if (imageFiles.length === 0) {
      setShotError("Add at least one image file.");
      return;
    }
    await processScreenshotFiles(imageFiles);
  }

  function onDropZoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    e.target.value = "";
    void handleFiles(files);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function onDragEnter(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  function onDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = e.relatedTarget as Node | null;
    if (next && e.currentTarget.contains(next)) return;
    setDragActive(false);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      void handleFiles(e.dataTransfer.files);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div
        className="inline-flex"
        role="presentation"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {trigger ?? <Button type="button">Add contact</Button>}
      </div>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add contact</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <input
              ref={dropInputRef}
              type="file"
              accept="image/*,.csv,text/csv"
              multiple
              className="sr-only"
              disabled={shotLoading}
              onChange={onDropZoneChange}
            />
            <button
              type="button"
              disabled={shotLoading}
              onClick={() => dropInputRef.current?.click()}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={cn(
                "w-full rounded-lg border border-dashed border-border bg-muted/40 p-4 text-left transition-colors",
                "hover:border-foreground/20 hover:bg-muted/50",
                dragActive && "border-foreground/30 bg-muted/60",
                shotLoading && "pointer-events-none opacity-70"
              )}
            >
              <div className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background/80 ring-1 ring-border/60">
                  <Upload className="size-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium">
                    Drop files or click to upload
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/90">
                      LinkedIn screenshots
                    </span>{" "}
                    — one or more images (profile, About, Experience). Compressed
                    locally; your Perplexity key fills the form, then we try to
                    fill email (saved pattern or Hunter), then add short extra notes
                    (career/clubs) only when they aren&apos;t already in the scrape.
                    Review before saving.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/90">
                      CSV import
                    </span>{" "}
                    — columns: First Name, Last Name, School, Firm, Title, Email,
                    LinkedIn URL, Notes. School is required on every row. One CSV
                    per drop.
                  </p>
                </div>
              </div>
            </button>
            {shotLoading ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Reading profile…
              </p>
            ) : null}
            {emailLookupBusy ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Finding email…
              </p>
            ) : null}
            {emailLookupHeadline ? (
              <div className="mt-2 space-y-1">
                <p className="text-sm text-emerald-800 dark:text-emerald-300/90">
                  {emailLookupHeadline}
                </p>
                {emailLookupVerification ? (
                  <p className="text-sm text-muted-foreground">
                    {emailLookupVerification}
                  </p>
                ) : null}
              </div>
            ) : null}
            {emailLookupFail ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {emailLookupFail}
              </p>
            ) : null}
            {notesEnrichBusy ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Adding background notes…
              </p>
            ) : null}
            {notesEnrichError ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {notesEnrichError}
              </p>
            ) : null}
            {shotError ? (
              <p className="mt-2 text-sm text-destructive">{shotError}</p>
            ) : null}
            {csvError ? (
              <p className="mt-2 text-sm text-destructive">{csvError}</p>
            ) : null}
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={fields.firstName}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, firstName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={fields.lastName}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, lastName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="school">School</Label>
                <Input
                  id="school"
                  name="school"
                  placeholder="e.g. Ivey Business School"
                  value={fields.school}
                  onChange={(e) => {
                    setFormError(null);
                    setFields((f) => ({ ...f, school: e.target.value }));
                  }}
                />
                <p className="text-[11px] text-muted-foreground">
                  Required — university or college (screenshots usually pick this up
                  from Education).
                </p>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="firm">Firm</Label>
              <Input
                id="firm"
                name="firm"
                value={fields.firm}
                onChange={(e) =>
                  setFields((f) => ({ ...f, firm: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                value={fields.title}
                onChange={(e) =>
                  setFields((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="email">Email</Label>
                <EmailVerifiedBadge
                  compact
                  contact={{
                    email: fields.email,
                    emailVerified: emailVerificationDraft?.emailVerified ?? false,
                    emailVerificationStatus:
                      emailVerificationDraft?.emailVerificationStatus ?? null,
                  }}
                />
              </div>
              <Input
                id="email"
                name="email"
                type="email"
                value={fields.email}
                onChange={(e) => {
                  setEmailVerificationDraft(null);
                  setFields((f) => ({ ...f, email: e.target.value }));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="linkedInUrl">LinkedIn URL</Label>
              <Input
                id="linkedInUrl"
                name="linkedInUrl"
                type="url"
                placeholder="https://www.linkedin.com/in/…"
                value={fields.linkedInUrl}
                onChange={(e) =>
                  setFields((f) => ({ ...f, linkedInUrl: e.target.value }))
                }
                onBlur={() =>
                  setFields((f) => ({
                    ...f,
                    linkedInUrl: normalizeLinkedInUrl(f.linkedInUrl),
                  }))
                }
              />
              <p className="text-[11px] text-muted-foreground">
                Used for public web search hints — the app doesn&apos;t log into
                LinkedIn. Enrichment appends a short, non-redundant blurb (no
                location or connection stats) when it finds something new online.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                rows={3}
                value={fields.notes}
                onChange={(e) =>
                  setFields((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>
            {formError ? (
              <p className="text-sm text-destructive">{formError}</p>
            ) : null}
            <Button type="submit" className="w-full sm:w-auto" disabled={shotLoading}>
              Save contact
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
