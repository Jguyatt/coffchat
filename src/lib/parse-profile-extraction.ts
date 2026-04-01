import type { ParsedContactFields } from "@/lib/csv";
import { normalizeLinkedInUrl } from "@/lib/linkedin-url";

export function normalizeExtracted(raw: unknown): ParsedContactFields {
  const o =
    raw && typeof raw === "object"
      ? (raw as Record<string, unknown>)
      : {};
  return {
    firstName: String(o.firstName ?? "").trim(),
    lastName: String(o.lastName ?? "").trim(),
    school: String(o.school ?? "").trim(),
    firm: String(o.firm ?? "").trim(),
    title: String(o.title ?? "").trim(),
    email: String(o.email ?? "").trim(),
    linkedInUrl: normalizeLinkedInUrl(String(o.linkedInUrl ?? "")),
    notes: String(o.notes ?? "").trim(),
  };
}

export function parseJsonFromAssistantText(text: string): ParsedContactFields {
  let t = text.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(t);
  if (fence) t = fence[1].trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  const o = JSON.parse(t) as unknown;
  return normalizeExtracted(o);
}

export function mergeExtracted(
  base: ParsedContactFields,
  incoming: ParsedContactFields
): ParsedContactFields {
  const keys: (keyof ParsedContactFields)[] = [
    "firstName",
    "lastName",
    "school",
    "firm",
    "title",
    "email",
    "linkedInUrl",
    "notes",
  ];
  const out = { ...base };
  for (const k of keys) {
    if (!out[k].trim() && incoming[k].trim()) {
      out[k] = incoming[k];
    }
  }
  return out;
}
