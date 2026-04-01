import {
  learnPatternFromEmail,
  suggestEmailFromPatternCache,
} from "@/lib/email-pattern-cache";

export type HunterFindMeta = {
  score?: number | null;
  verification?: string | null;
  /** `pattern` = reused company structure, no Hunter API call */
  source?: "hunter" | "pattern";
};

export type FindContactEmailResult =
  | { ok: true; email: string; meta: HunterFindMeta }
  | { ok: false; error: string };

/** One line for UI: whether Hunter verified the address (or pattern / no status). */
export function formatEmailVerificationSummary(meta: HunterFindMeta): string {
  if (meta.source === "pattern") {
    return "Verification: not checked by Hunter — built from your saved company pattern.";
  }

  const raw = meta.verification?.trim() ?? "";
  if (!raw) {
    return "Verification: Hunter did not return a status for this address.";
  }

  const v = raw.toLowerCase();
  const labels: Record<string, string> = {
    valid: "Verification: valid (Hunter).",
    invalid: "Verification: invalid (Hunter).",
    accept_all:
      "Verification: accept-all domain — Hunter cannot confirm this inbox.",
    unknown: "Verification: unknown (Hunter).",
    disposable: "Verification: disposable address (Hunter).",
    webmail: "Verification: webmail (Hunter).",
  };

  return labels[v] ?? `Verification: ${raw} (Hunter).`;
}

/** Persist on Contact: badge only when emailVerified; status from Hunter when source is hunter. */
export function verificationFieldsFromMeta(meta: HunterFindMeta): {
  emailVerified: boolean;
  emailVerificationStatus: string | null;
} {
  if (meta.source !== "hunter") {
    return { emailVerified: false, emailVerificationStatus: null };
  }
  const status = meta.verification?.trim() ?? null;
  const verified = status?.toLowerCase() === "valid";
  return { emailVerified: verified, emailVerificationStatus: status };
}

/**
 * Pattern cache first (no Hunter credit), then Hunter Email Finder API.
 */
export async function findContactEmail(
  firstName: string,
  lastName: string,
  firm: string,
  linkedInUrl: string,
  options: { domainOverride?: string; forceHunter?: boolean } = {}
): Promise<FindContactEmailResult> {
  const domainOverride = options.domainOverride ?? "";
  const forceHunter = options.forceHunter ?? false;

  if (!forceHunter) {
    const fromPattern = suggestEmailFromPatternCache(
      firm,
      domainOverride,
      firstName,
      lastName
    );
    if (fromPattern) {
      return {
        ok: true,
        email: fromPattern,
        meta: { source: "pattern" },
      };
    }
  }

  try {
    const res = await fetch("/api/hunter/email-finder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        firm,
        domain: domainOverride.trim() || undefined,
        linkedInUrl,
      }),
    });
    const data = (await res.json()) as {
      email?: string;
      score?: number | null;
      verification?: { status?: string | null };
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, error: data.error ?? "Request failed" };
    }
    if (!data.email) {
      return { ok: false, error: "No email returned" };
    }

    learnPatternFromEmail(data.email, firstName, lastName, firm);

    return {
      ok: true,
      email: data.email,
      meta: {
        score: data.score ?? null,
        verification: data.verification?.status ?? null,
        source: "hunter",
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Network error",
    };
  }
}
