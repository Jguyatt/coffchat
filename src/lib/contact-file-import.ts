import { parseContactsBackupJson } from "@/lib/backup-contacts";
import {
  parseContactsFromDelimitedText,
  type ParsedContactFields,
} from "@/lib/csv";
import type { Contact } from "@/lib/types";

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

export async function processContactImportFile(
  file: File,
  ctx: {
    importContactsBackup: (contacts: Contact[]) => void;
    importRows: (rows: ParsedContactFields[]) => string[];
  }
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const ext = fileExt(file.name);
  const { importContactsBackup, importRows } = ctx;

  try {
    const text = await file.text();

    const finishJson = (count: number) =>
      ({
        ok: true as const,
        message: `Added ${count} contact(s). Syncing to cloud…`,
      }) satisfies { ok: true; message: string };

    const finishCsv = (
      rows: ParsedContactFields[],
      errors: string[]
    ):
      | { ok: true; message: string }
      | { ok: false; message: string } => {
      const ids = importRows(rows);
      const warn =
        errors.length > 0 ? ` (${errors.length} parser warning(s))` : "";
      if (ids.length === 0) {
        return {
          ok: false,
          message:
            "No contacts added. Each row needs School plus a name or email.",
        };
      }
      return {
        ok: true,
        message: `Added ${ids.length} from file${warn}. Syncing…`,
      };
    };

    if (ext === "json" || ext === "jsonl" || file.type === "application/json") {
      const result = parseContactsBackupJson(text);
      if (!result.ok) return { ok: false, message: result.error };
      importContactsBackup(result.contacts);
      return finishJson(result.contacts.length);
    }

    if (ext === "tsv") {
      const { rows, errors } = parseContactsFromDelimitedText(text, "\t");
      const r = finishCsv(rows, errors);
      if (!r.ok) return r;
      return r;
    }

    if (ext === "csv" || file.type.includes("csv")) {
      const { rows, errors } = parseContactsFromDelimitedText(text, ",");
      const r = finishCsv(rows, errors);
      if (!r.ok) return r;
      return r;
    }

    const jsonFirst = parseContactsBackupJson(text);
    if (jsonFirst.ok) {
      importContactsBackup(jsonFirst.contacts);
      return finishJson(jsonFirst.contacts.length);
    }

    const comma = parseContactsFromDelimitedText(text, ",");
    if (delimitedLooksUsable(comma.rows)) {
      const r = finishCsv(comma.rows, comma.errors);
      if (!r.ok) return r;
      return r;
    }

    const tab = parseContactsFromDelimitedText(text, "\t");
    if (delimitedLooksUsable(tab.rows)) {
      const r = finishCsv(tab.rows, tab.errors);
      if (!r.ok) return r;
      return r;
    }

    return {
      ok: false,
      message:
        "Could not read file. Use JSON (contact array) or CSV with First name, School, Email, …",
    };
  } catch {
    return { ok: false, message: "Could not read file." };
  }
}
