"use client";

import { useUser } from "@clerk/nextjs";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useOutreach } from "@/context/outreach-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseContactsBackupJson } from "@/lib/backup-contacts";
import { CloudUpload, Download, FileUp } from "lucide-react";

export function SyncContactsCard() {
  const { contacts, hydrated, importContactsBackup } = useOutreach();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, isSignedIn, isLoaded } = useUser();
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle"
  );
  const [message, setMessage] = useState("");
  const [cloudCount, setCloudCount] = useState<number | null>(null);
  const [cloudUpdated, setCloudUpdated] = useState<string | null>(null);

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

  async function onImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage("");
    try {
      const text = await file.text();
      const result = parseContactsBackupJson(text);
      if (!result.ok) {
        setStatus("err");
        setMessage(result.error);
        return;
      }
      importContactsBackup(result.contacts);
      setStatus("ok");
      setMessage(
        `Imported ${result.contacts.length} contacts. Click “Upload contacts” to save them to Supabase for this signed-in account.`
      );
    } catch {
      setStatus("err");
      setMessage("Could not read file.");
    }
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
            Cloud backup (Supabase)
          </h2>
          <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Copy the contacts stored in <strong className="font-medium text-foreground">this browser</strong>{" "}
            to your account in the database. On another device (e.g. production),
            use <strong className="font-medium text-foreground">Import backup</strong> then{" "}
            <strong className="font-medium text-foreground">Upload contacts</strong>.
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
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Import contacts backup JSON"
            onChange={(e) => void onImportFile(e)}
          />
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
            variant="outline"
            size="default"
            className="gap-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp className="size-4" />
            Import backup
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
