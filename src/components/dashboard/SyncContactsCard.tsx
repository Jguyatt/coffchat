"use client";

import { useUser } from "@clerk/nextjs";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useOutreach } from "@/context/outreach-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseContactsBackupJson } from "@/lib/backup-contacts";
import {
  parseContactsFromDelimitedText,
  type ParsedContactFields,
} from "@/lib/csv";
import { CloudUpload, Download, Upload } from "lucide-react";

function fileExt(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

function delimitedLooksUsable(rows: ParsedContactFields[]): boolean {
  return rows.some(
    (r) =>
      String(r.school ?? "").trim() &&
      (String(r.firstName ?? "").trim() ||
        String(r.lastName ?? "").trim() ||
        String(r.email ?? "").trim())
  );
}

export function SyncContactsCard() {
  const { contacts, hydrated, importContactsBackup, importRows } = useOutreach();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, isSignedIn, isLoaded } = useUser();
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle"
  );
  const [message, setMessage] = useState("");
  const [cloudCount, setCloudCount] = useState<number | null>(null);
  const [cloudUpdated, setCloudUpdated] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const refreshCloud = useCallback(async () => {
    try {
      const res = await fetch("/api/sync-contacts");
      if (!res.ok) return;
      const d = (await res.json()) as {
        count?: number;
        updatedAt?: string | null;
        configured?: boolean;
      };
      if (d.configured === false) {
        setCloudCount(null);
        return;
      }
      setCloudCount(typeof d.count === "number" ? d.count : null);
      setCloudUpdated(d.updatedAt ?? null);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (isLoaded && isSignedIn) void refreshCloud();
  }, [isLoaded, isSignedIn, refreshCloud]);

  const importFromFile = useCallback(
    async (file: File) => {
      setMessage("");
      const ext = fileExt(file.name);

      try {
        const text = await file.text();

        const finishJson = (count: number) => {
          setStatus("ok");
          setMessage(
            `Imported ${count} contact(s) from JSON. Click “Upload contacts” to save them to Supabase.`
          );
        };

        const finishCsv = (rows: ParsedContactFields[], errors: string[]) => {
          const ids = importRows(rows);
          const warn =
            errors.length > 0 ? ` (${errors.length} parser warning(s))` : "";
          if (ids.length === 0) {
            setStatus("err");
            setMessage(
              "No contacts added. Each row needs School plus a name or email (same rules as Add contact → CSV)."
            );
            return;
          }
          setStatus("ok");
          setMessage(
            `Imported ${ids.length} contact(s) from spreadsheet${warn}. Click “Upload contacts” to save to Supabase.`
          );
        };

        if (
          ext === "json" ||
          ext === "jsonl" ||
          file.type === "application/json"
        ) {
          const result = parseContactsBackupJson(text);
          if (!result.ok) {
            setStatus("err");
            setMessage(result.error);
            return;
          }
          importContactsBackup(result.contacts);
          finishJson(result.contacts.length);
          return;
        }

        if (ext === "tsv") {
          const { rows, errors } = parseContactsFromDelimitedText(text, "\t");
          finishCsv(rows, errors);
          return;
        }

        if (ext === "csv" || file.type.includes("csv")) {
          const { rows, errors } = parseContactsFromDelimitedText(text, ",");
          finishCsv(rows, errors);
          return;
        }

        const jsonFirst = parseContactsBackupJson(text);
        if (jsonFirst.ok) {
          importContactsBackup(jsonFirst.contacts);
          finishJson(jsonFirst.contacts.length);
          return;
        }

        const comma = parseContactsFromDelimitedText(text, ",");
        if (delimitedLooksUsable(comma.rows)) {
          finishCsv(comma.rows, comma.errors);
          return;
        }

        const tab = parseContactsFromDelimitedText(text, "\t");
        if (delimitedLooksUsable(tab.rows)) {
          finishCsv(tab.rows, tab.errors);
          return;
        }

        setStatus("err");
        setMessage(
          "Could not read this file. Use a JSON backup (contact array) or a CSV/TSV with headers such as First name, School, Email, …"
        );
      } catch {
        setStatus("err");
        setMessage("Could not read file.");
      }
    },
    [importContactsBackup, importRows]
  );

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void importFromFile(file);
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void importFromFile(file);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(contacts, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coffchat-contacts-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("ok");
    setMessage(`Downloaded ${contacts.length} contacts as JSON.`);
  }

  async function sync() {
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/sync-contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contacts }),
      });
      const data = (await res.json()) as { error?: string; count?: number };
      if (!res.ok) {
        throw new Error(data.error || "Sync failed");
      }
      setStatus("ok");
      setMessage(`Uploaded ${data.count ?? contacts.length} contacts to Supabase.`);
      void refreshCloud();
    } catch (e) {
      setStatus("err");
      setMessage(e instanceof Error ? e.message : "Sync failed");
    }
  }

  if (!isLoaded || !hydrated) {
    return null;
  }

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress;

  return (
    <section
      aria-label="Cloud contact backup"
      className="overflow-hidden rounded-2xl border border-border/50 bg-[color-mix(in_srgb,var(--background)_88%,_white_12%)] p-5 ring-1 ring-black/[0.04] sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
          Cloud backup (Supabase)
        </h2>
        <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
          Drop a <strong className="font-medium text-foreground">JSON</strong> backup or a{" "}
          <strong className="font-medium text-foreground">CSV / TSV</strong> export below, then use{" "}
          <strong className="font-medium text-foreground">Upload contacts</strong> to save to the cloud.
        </p>
        {isSignedIn && email ? (
          <p className="text-[12px] text-muted-foreground">
            Signed in as <span className="text-foreground">{email}</span>
            {cloudCount !== null && (
              <>
                {" "}
                · Cloud copy:{" "}
                <span className="tabular-nums text-foreground">{cloudCount}</span>{" "}
                contacts
                {cloudUpdated ? (
                  <span className="text-muted-foreground">
                    {" "}
                    (updated {new Date(cloudUpdated).toLocaleString()})
                  </span>
                ) : null}
              </>
            )}
          </p>
        ) : (
          <p className="text-[12px] text-amber-700 dark:text-amber-400">
            Sign in (sidebar) before uploading.
          </p>
        )}
      </div>

      <button
        type="button"
        className={cn(
          "mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors",
          dragActive
            ? "border-primary bg-primary/5"
            : "border-border/70 bg-muted/20 hover:border-border hover:bg-muted/30"
        )}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload
          className={cn(
            "size-9",
            dragActive ? "text-primary" : "text-muted-foreground"
          )}
          aria-hidden
        />
        <span className="text-[13px] font-medium text-foreground">
          Drop JSON, CSV, or TSV here
        </span>
        <span className="max-w-sm text-[12px] text-muted-foreground">
          Or click to choose a file — full app backups (JSON) or spreadsheet exports with School + name/email columns.
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.csv,.tsv,.txt,application/json,text/csv,text/tab-separated-values"
          className="sr-only"
          aria-label="Import contacts from file"
          onChange={onInputChange}
        />
      </button>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="default"
          className="gap-2"
          disabled={contacts.length === 0}
          onClick={() => exportBackup()}
        >
          <Download className="size-4" />
          Export backup
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="default"
          className="gap-2"
          disabled={!isSignedIn || status === "loading"}
          onClick={() => void sync()}
        >
          <CloudUpload className="size-4" />
          {status === "loading" ? "Uploading…" : "Upload contacts"}
        </Button>
      </div>

      {message ? (
        <p
          className={cn(
            "mt-3 text-[13px]",
            status === "err" ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
