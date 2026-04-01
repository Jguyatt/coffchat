import { NextResponse } from "next/server";

const PERPLEXITY_URL = "https://api.perplexity.ai/chat/completions";
const MODEL = "sonar-pro";

type EnrichBody = {
  firstName?: string;
  lastName?: string;
  school?: string;
  firm?: string;
  title?: string;
  email?: string;
  linkedInUrl?: string;
  existingNotes?: string;
};

type PerplexityChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

/** Strip Perplexity-style [1], [12] citation markers and accidental markdown noise. */
function sanitizeEnrichedNotes(text: string): string {
  return text
    .replace(/\[\d+\]/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/^\s*[-*]\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function clampAppend(text: string, maxChars = 380): string {
  const t = text.trim();
  if (t.length <= maxChars) return t;
  const cut = t.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  const base =
    lastSpace > maxChars * 0.55 ? cut.slice(0, lastSpace).trim() : cut.trim();
  return `${base}…`;
}

export const maxDuration = 90;

export async function POST(req: Request) {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "PERPLEXITY_API_KEY is not configured." },
      { status: 500 }
    );
  }

  let body: EnrichBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const school = String(body.school ?? "").trim();
  const firm = String(body.firm ?? "").trim();
  const title = String(body.title ?? "").trim();
  const email = String(body.email ?? "").trim();
  const linkedInUrl = String(body.linkedInUrl ?? "").trim();
  const existingNotes = String(body.existingNotes ?? "").trim();

  if (!firstName && !lastName && !linkedInUrl) {
    return NextResponse.json(
      { error: "Add a name or LinkedIn URL to enrich notes." },
      { status: 400 }
    );
  }

  const prompt = `You help a student preparing for coffee chats in Canadian finance. Use web search (name + employer + school + URL hint) to find PUBLIC facts only — never invent.

ALREADY SAVED — do not repeat, paraphrase, or overlap with any of this (including the notes block):
- Structured fields: name ${[firstName, lastName].filter(Boolean).join(" ") || "—"}, school ${school || "—"}, title ${title || "—"}, employer ${firm || "—"}, email ${email || "—"}.
- Existing notes:
---
${existingNotes || "(none)"}
---
LinkedIn URL (search hint only): ${linkedInUrl || "—"}

Your ONLY job: propose text to APPEND that adds NEW, conversation-useful detail not covered above.

STRICTLY FORBIDDEN in appendToNotes (even if you find it online): location/city/country; LinkedIn stats (connections, followers, 2nd/3rd degree); mutual connections; re-stating current title, firm, or school; graduation years if school is already captured; generic bank/market fluff; markdown (no # headers, no bullet sections); citation markers like [1].

ALLOWED when clearly sourced and non-redundant: prior employers or internships not mentioned above; a specific case comp / club / volunteer line; one concrete public fact useful for a thoughtful question (e.g. published article, talk, team they were on).

Format: plain sentences only — at most 2 sentences, combined under 55 words total. No lists, no section titles. If nothing clearly new and useful exists, use empty string.

Return ONLY valid JSON: {"appendToNotes":"..."}
Example empty: {"appendToNotes":""}`;

  try {
    const res = await fetch(PERPLEXITY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 220,
        temperature: 0.12,
      }),
    });

    const data = (await res.json()) as PerplexityChatResponse;

    if (!res.ok) {
      const msg =
        data.error?.message ??
        (typeof data === "object" ? JSON.stringify(data) : "Request failed");
      return NextResponse.json(
        { error: msg },
        { status: res.status >= 500 ? 502 : res.status }
      );
    }

    const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
    if (!raw) {
      return NextResponse.json(
        { error: "Empty response from model." },
        { status: 502 }
      );
    }

    let parsed: { appendToNotes?: string };
    try {
      const t = raw.trim();
      const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(t);
      const inner = fence ? fence[1].trim() : t;
      const start = inner.indexOf("{");
      const end = inner.lastIndexOf("}");
      const jsonStr =
        start >= 0 && end > start ? inner.slice(start, end + 1) : inner;
      parsed = JSON.parse(jsonStr) as { appendToNotes?: string };
    } catch {
      return NextResponse.json(
        { error: "Could not parse enrichment response." },
        { status: 502 }
      );
    }

    let appendToNotes = String(parsed.appendToNotes ?? "").trim();
    appendToNotes = clampAppend(sanitizeEnrichedNotes(appendToNotes));

    return NextResponse.json({ appendToNotes });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Enrichment failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
