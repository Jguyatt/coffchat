"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { useOutreach } from "@/context/outreach-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { processContactImportFile } from "@/lib/contact-file-import";
import { cn } from "@/lib/utils";
import { Download, Upload } from "lucide-react";

export function ContactsImportExportButtons() {
  const { contacts, importContactsBackup, importRows } = useOutreach();
  const inputRef = useRef<HTMLInputElement>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [hintErr, setHintErr] = useState(false);

  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => {
      setHint(null);
      setHintErr(false);
    }, 4500);
    return () => clearTimeout(t);
  }, [hint]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(contacts, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coffchat-contacts-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setHintErr(false);
    setHint(`Exported ${contacts.length} contact(s)`);
  }, [contacts]);

  const handleImportedFile = useCallback(
    async (file: File) => {
      const result = await processContactImportFile(file, {
        importContactsBackup,
        importRows,
      });
      setHintErr(!result.ok);
      setHint(result.message);
      if (result.ok) setImportOpen(false);
    },
    [importContactsBackup, importRows]
  );

  const onInputChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      await handleImportedFile(file);
    },
    [handleImportedFile]
  );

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
    if (file) void handleImportedFile(file);
  }

  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="flex items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          disabled={contacts.length === 0}
          title="Export JSON"
          onClick={() => exportJson()}
        >
          <Download className="size-3.5" aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          title="Import CSV or JSON"
          onClick={() => setImportOpen(true)}
        >
          <Upload className="size-3.5" aria-hidden />
        </Button>
      </div>
      {hint ? (
        <p
          role="status"
          className={hintErr ? "text-[11px] text-destructive" : "text-[11px] text-muted-foreground"}
        >
          {hint}
        </p>
      ) : null}

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="gap-4 sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Import contacts</DialogTitle>
            <DialogDescription>
              Drop a file here or click the area to browse. JSON backups and CSV/TSV
              spreadsheets are supported (School plus name or email per row for CSV).
            </DialogDescription>
          </DialogHeader>
          <input
            ref={inputRef}
            type="file"
            accept=".json,.csv,.tsv,.txt,application/json,text/csv,text/tab-separated-values"
            className="sr-only"
            aria-label="Choose file to import"
            onChange={onInputChange}
          />
          <button
            type="button"
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-12 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              dragActive
                ? "border-primary bg-primary/5"
                : "border-border/70 bg-muted/20 hover:border-border hover:bg-muted/35"
            )}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
          >
            <Upload
              className={cn(
                "size-10",
                dragActive ? "text-primary" : "text-muted-foreground"
              )}
              aria-hidden
            />
            <span className="text-[13px] font-medium text-foreground">
              Drop JSON, CSV, or TSV here
            </span>
            <span className="max-w-[280px] text-[12px] text-muted-foreground">
              Or click to choose a file from your computer.
            </span>
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
