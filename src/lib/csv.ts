import Papa from "papaparse";

export type ParsedContactFields = {
  firstName: string;
  lastName: string;
  school: string;
  firm: string;
  title: string;
  email: string;
  linkedInUrl: string;
  notes: string;
};

const ALIASES: Record<string, keyof ParsedContactFields> = {
  "first name": "firstName",
  firstname: "firstName",
  "last name": "lastName",
  lastname: "lastName",
  school: "school",
  university: "school",
  college: "school",
  firm: "firm",
  company: "firm",
  title: "title",
  email: "email",
  "linkedin url": "linkedInUrl",
  linkedin: "linkedInUrl",
  notes: "notes",
};

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase();
}

function mapRow(row: Record<string, unknown>): ParsedContactFields {
  const fields: ParsedContactFields = {
    firstName: "",
    lastName: "",
    school: "",
    firm: "",
    title: "",
    email: "",
    linkedInUrl: "",
    notes: "",
  };
  for (const [header, value] of Object.entries(row)) {
    const mapped = ALIASES[normalizeHeader(header)];
    if (!mapped) continue;
    fields[mapped] = String(value ?? "").trim();
  }
  return fields;
}

function rowsFromPapaResults(
  results: Papa.ParseResult<Record<string, unknown>>
): ParsedContactFields[] {
  return (results.data as Record<string, unknown>[])
    .filter((r) => Object.values(r).some((v) => String(v ?? "").trim()))
    .map(mapRow);
}

/** Parse CSV/TSV from a string (comma or tab delimiter). */
export function parseContactsFromDelimitedText(
  text: string,
  delimiter: string
): { rows: ParsedContactFields[]; errors: string[] } {
  const results = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    delimiter,
  });
  const errors = results.errors?.map((e) => e.message ?? "Parse error") ?? [];
  return { rows: rowsFromPapaResults(results), errors };
}

export async function parseContactsCsv(
  file: File
): Promise<{ rows: ParsedContactFields[]; errors: string[] }> {
  const text = await file.text();
  return parseContactsFromDelimitedText(text, ",");
}
