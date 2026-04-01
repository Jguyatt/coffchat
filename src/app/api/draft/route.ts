import { NextResponse } from "next/server";
import { draftTierFromSchool, type DraftTier } from "@/lib/draft-email-tier";

const PERPLEXITY_URL = "https://api.perplexity.ai/chat/completions";
const MODEL = "sonar-pro";

type PerplexityChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

function tierGuidance(tier: DraftTier): string {
  switch (tier) {
    case "uoft":
      return `Subject line (UofT tier): Include a concrete UofT / Rotman / club or campus tie. Use the notes field if it mentions a club, case comp, or mutual context; otherwise use an honest Rotman/UofT student angle—do NOT invent a club or fake shared activity.`;
    case "canadian":
      return `Subject line (Canadian tier): Use a real Canadian tie if one exists in notes or school (e.g. shared Canadian school network). Otherwise a simple "Canadian student" or comparable honest angle is fine. Do not fake a specific connection.`;
    case "generic":
      return `Subject line (generic / low-response tier): Minimal personalization only—first name, firm, and optionally city if inferable from notes. Keep it simple; this style typically gets fewer replies—do not invent ties or sound salesy.`;
    default:
      return "";
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "PERPLEXITY_API_KEY is not configured." },
      { status: 500 }
    );
  }

  let body: {
    firstName?: string;
    lastName?: string;
    firm?: string;
    title?: string;
    school?: string;
    notes?: string;
    /** When true, body may include one short sentence about a NYC visit. */
    planningNycVisit?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const firm = String(body.firm ?? "").trim();
  const title = String(body.title ?? "").trim();
  const school = String(body.school ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  const planningNycVisit = Boolean(body.planningNycVisit);

  const tier = draftTierFromSchool(school);
  const name = [firstName, lastName].filter(Boolean).join(" ");

  const system = `You write cold recruiting emails. The sender is a first-year Rotman Commerce student in Toronto recruiting for a Summer 2027 private equity internship in Toronto. Tone: respectful, concise, no fake familiarity, no exaggerated claims.

Output ONLY valid JSON with exactly two string keys: "subject" and "body". No markdown code fences, no extra keys, no commentary before or after the JSON.

${tierGuidance(tier)}

Body (all tiers):
- Short and to the point (aim under ~160 words; generic tier can be even shorter).
- Polite greeting using the recipient's first name if provided.
- 1–2 sentences on why you're reaching out (their role/firm path).
- Optionally include 2–3 specific time windows you're free for a brief call (Eastern Time)—only if natural; keep brief.
${planningNycVisit ? "- Include ONE short sentence that you plan to be in New York (use dates from notes if mentioned, otherwise keep vague like \"in the next few weeks\") and would welcome connecting if timing works.\n" : "- Do not mention New York or travel.\n"}- Mention that you have attached your resume for context (assume attachment).
- Sign off simply.

Do not use emojis. Avoid long paragraphs.`;

  const userContent = [
    `Tier (follow subject rules for this tier): ${tier}`,
    `Recipient name: ${name || "there"}`,
    `School on file: ${school || "(unknown)"}`,
    `Firm: ${firm || "—"}`,
    `Title: ${title || "—"}`,
    `Notes / context: ${notes || "(none)"}`,
    `Include NYC visit line in body: ${planningNycVisit ? "yes" : "no"}`,
    "",
    'Return JSON: {"subject":"...","body":"..."}',
  ].join("\n");

  try {
    const res = await fetch(PERPLEXITY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
        max_tokens: 900,
        temperature: 0.42,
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

    let subject = "";
    let bodyText = "";
    try {
      const t = raw.trim();
      const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(t);
      const inner = fence ? fence[1].trim() : t;
      const start = inner.indexOf("{");
      const end = inner.lastIndexOf("}");
      const jsonStr =
        start >= 0 && end > start ? inner.slice(start, end + 1) : inner;
      const parsed = JSON.parse(jsonStr) as { subject?: string; body?: string };
      subject = String(parsed.subject ?? "").trim();
      bodyText = String(parsed.body ?? "").trim();
    } catch {
      bodyText = raw;
      subject =
        tier === "uoft"
          ? "Rotman / UofT — quick question"
          : tier === "canadian"
            ? "Canadian student — quick question"
            : "Quick question";
    }

    if (!bodyText) {
      return NextResponse.json(
        { error: "Could not parse draft body." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      subject: subject || "Quick question",
      body: bodyText,
      tier,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Draft failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
