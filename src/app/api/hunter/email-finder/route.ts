import { NextResponse } from "next/server";
import {
  extractLinkedInHandle,
  hunterLookupFromFirm,
  normalizeEmailDomain,
} from "@/lib/hunter-email";

type HunterFinderData = {
  email?: string | null;
  score?: number | null;
  domain?: string | null;
  verification?: { date?: string | null; status?: string | null };
};

type HunterFinderJson = {
  data?: HunterFinderData;
  errors?: Array<{ id?: string; code?: number; details?: string }>;
};

export async function POST(req: Request) {
  const apiKey = process.env.HUNTER_IO_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "HUNTER_IO_API_KEY is not set. Add it to .env.local." },
      { status: 500 }
    );
  }

  let body: {
    firstName?: string;
    lastName?: string;
    firm?: string;
    domain?: string;
    linkedInUrl?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const firm = String(body.firm ?? "").trim();
  const domainOverride = normalizeEmailDomain(String(body.domain ?? ""));
  const linkedinHandle =
    extractLinkedInHandle(String(body.linkedInUrl ?? "")) ?? undefined;

  if (!linkedinHandle && (!firstName || !lastName)) {
    return NextResponse.json(
      { error: "Add first and last name, or a LinkedIn profile URL." },
      { status: 400 }
    );
  }

  const fromFirm = domainOverride
    ? { domain: domainOverride }
    : hunterLookupFromFirm(firm);

  if (!fromFirm.domain && !fromFirm.company && !linkedinHandle) {
    return NextResponse.json(
      {
        error:
          "Add a firm name (for company lookup), an email domain (e.g. rbc.com), or LinkedIn URL.",
      },
      { status: 400 }
    );
  }

  const params = new URLSearchParams();
  params.set("api_key", apiKey);
  if (linkedinHandle) {
    params.set("linkedin_handle", linkedinHandle);
  } else {
    params.set("first_name", firstName);
    params.set("last_name", lastName);
  }
  if (fromFirm.domain) {
    params.set("domain", fromFirm.domain);
  } else if (fromFirm.company) {
    params.set("company", fromFirm.company);
  }

  const url = `https://api.hunter.io/v2/email-finder?${params.toString()}`;
  const res = await fetch(url, { method: "GET", cache: "no-store" });
  const json = (await res.json()) as HunterFinderJson;

  if (!res.ok) {
    const msg =
      json.errors?.map((e) => e.details ?? e.id).filter(Boolean).join("; ") ||
      `Hunter API error (${res.status})`;
    return NextResponse.json({ error: msg, hunter: json }, { status: res.status });
  }

  const data = json.data;
  const email = data?.email?.trim() || null;

  if (!email) {
    return NextResponse.json(
      {
        error: "No email returned. Try a different domain, full firm name, or LinkedIn URL.",
        data: data ?? null,
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    email,
    score: data?.score ?? null,
    domain: data?.domain ?? null,
    verification: data?.verification
      ? {
          date: data.verification.date ?? null,
          status: data.verification.status ?? null,
        }
      : undefined,
  });
}
