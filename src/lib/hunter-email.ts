import { getFirmLogoDomain } from "@/lib/firm-logos";

/** LinkedIn public profile path segment, e.g. `jane-doe` from `/in/jane-doe`. */
export function extractLinkedInHandle(url: string): string | null {
  const t = url.trim();
  if (!t) return null;
  try {
    const withProto = t.includes("://") ? t : `https://${t}`;
    const path = new URL(withProto).pathname;
    const m = path.match(/\/in\/([^/]+)/i);
    if (!m?.[1]) return null;
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

/** Strip protocol/path for Hunter `domain`. */
export function normalizeEmailDomain(raw: string): string | null {
  const t = raw.trim().toLowerCase();
  if (!t) return null;
  const stripped = t
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    ?.split("?")[0]
    ?.trim();
  if (!stripped || !stripped.includes(".")) return null;
  return stripped;
}

/** Prefer mapped domain for curated firms; otherwise Hunter can use `company`. */
export function hunterLookupFromFirm(firm: string): { domain?: string; company?: string } {
  const key = firm.trim().toLowerCase();
  if (!key) return {};
  const domain = getFirmLogoDomain(key);
  if (domain) return { domain };
  return { company: firm.trim() };
}

