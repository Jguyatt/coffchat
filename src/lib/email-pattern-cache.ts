import { getFirmLogoDomain } from "@/lib/firm-logos";
import { normalizeEmailDomain } from "@/lib/hunter-email";

const STORAGE_KEY = "coffee_chat_email_pattern_by_domain_v1";

export type EmailPatternStore = {
  v: 1;
  /** Lowercase email domain → template: {first}, {last}, {f}, {l} */
  patternsByDomain: Record<string, string>;
  /** Lowercase firm name → domain key into patternsByDomain */
  firmToDomain: Record<string, string>;
};

function defaultStore(): EmailPatternStore {
  return { v: 1, patternsByDomain: {}, firmToDomain: {} };
}

export function loadEmailPatternStore(): EmailPatternStore {
  if (typeof window === "undefined") return defaultStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore();
    const p = JSON.parse(raw) as Partial<EmailPatternStore>;
    if (p?.v !== 1 || typeof p.patternsByDomain !== "object" || typeof p.firmToDomain !== "object") {
      return defaultStore();
    }
    return {
      v: 1,
      patternsByDomain: p.patternsByDomain,
      firmToDomain: p.firmToDomain,
    };
  } catch {
    return defaultStore();
  }
}

export function saveEmailPatternStore(store: EmailPatternStore): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function normalizePersonPart(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "");
}

/**
 * Infer a reusable template from a verified email local part + that person’s name.
 * Returns null if we can’t confidently map structure.
 */
export function inferEmailTemplate(
  localPart: string,
  firstName: string,
  lastName: string
): string | null {
  const local = localPart.trim().toLowerCase();
  const f = normalizePersonPart(firstName);
  const l = normalizePersonPart(lastName);
  if (!local || !f || !l) return null;

  const fi = f.slice(0, 1);
  const li = l.slice(0, 1);

  const checks: [string, string][] = [
    [`${f}.${l}`, "{first}.{last}"],
    [`${f}_${l}`, "{first}_{last}"],
    [`${f}-${l}`, "{first}-{last}"],
    [`${f}${l}`, "{first}{last}"],
    [`${fi}${l}`, "{f}{last}"],
    [`${f}.${li}`, "{first}.{l}"],
    [`${f}${li}`, "{first}{l}"],
    [`${fi}.${l}`, "{f}.{last}"],
    [`${fi}${li}`, "{f}{l}"],
    [`${fi}_${l}`, "{f}_{last}"],
    [`${l}.${f}`, "{last}.{first}"],
    [`${f}`, "{first}"],
    [`${l}`, "{last}"],
  ];

  for (const [match, tmpl] of checks) {
    if (local === match) return tmpl;
  }
  return null;
}

export function applyEmailTemplate(
  template: string,
  firstName: string,
  lastName: string
): string | null {
  const f = normalizePersonPart(firstName);
  const l = normalizePersonPart(lastName);
  if (!f || !l) return null;
  const fi = f.slice(0, 1);
  const li = l.slice(0, 1);
  const local = template
    .replace(/\{first\}/g, f)
    .replace(/\{last\}/g, l)
    .replace(/\{f\}/g, fi)
    .replace(/\{l\}/g, li);
  if (!local || local.includes("{")) return null;
  return local;
}

/** After a successful Hunter (or manual) email, record pattern for this company. */
export function learnPatternFromEmail(
  email: string,
  firstName: string,
  lastName: string,
  firm: string
): void {
  const at = email.indexOf("@");
  if (at < 0) return;
  const localRaw = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase().trim();
  if (!domain || !localRaw) return;

  const template = inferEmailTemplate(localRaw, firstName, lastName);
  if (!template) return;

  const store = loadEmailPatternStore();
  store.patternsByDomain[domain] = template;
  const fk = firm.trim().toLowerCase();
  if (fk) store.firmToDomain[fk] = domain;
  saveEmailPatternStore(store);
}

/**
 * If we already learned a pattern for this domain (or firm → domain), build email locally — no Hunter credit.
 */
export function suggestEmailFromPatternCache(
  firm: string,
  domainOverride: string,
  firstName: string,
  lastName: string
): string | null {
  const f = firstName.trim();
  const l = lastName.trim();
  if (!f || !l) return null;

  let domain =
    normalizeEmailDomain(domainOverride) ?? getFirmLogoDomain(firm.trim().toLowerCase()) ?? null;

  const store = loadEmailPatternStore();
  if (!domain && firm.trim()) {
    domain = store.firmToDomain[firm.trim().toLowerCase()] ?? null;
  }
  if (!domain) return null;

  const template = store.patternsByDomain[domain];
  if (!template) return null;

  const local = applyEmailTemplate(template, f, l);
  if (!local) return null;
  return `${local}@${domain}`;
}
