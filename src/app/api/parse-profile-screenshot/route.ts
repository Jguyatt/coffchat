import { NextResponse } from "next/server";
import { parseJsonFromAssistantText } from "@/lib/parse-profile-extraction";

const PERPLEXITY_URL = "https://api.perplexity.ai/chat/completions";
const MODEL = "sonar-pro";

const PROMPT = `You are reading one or more screenshots of a LinkedIn profile (mobile or desktop). Extract what you can see.

Return a single JSON object with exactly these keys (all strings):
- "firstName" — given name
- "lastName" — family name
- "school" — primary university or college for their degree (Education section); if multiple, use the most recent or best-known; REQUIRED field — infer from Education if visible, else ""
- "firm" — current employer / company name (not school unless they only list school)
- "title" — headline or current role line
- "email" — only if clearly visible; otherwise ""
- "linkedInUrl" — If ANY profile link is visible (browser address bar, “Share profile”, public profile link, or linkedin.com/in/… on the page), output the FULL URL starting with https:// (e.g. https://www.linkedin.com/in/handle). Prefer www.linkedin.com. If only a path is visible (/in/handle), output https://www.linkedin.com plus that path. Otherwise ""
- "notes" — optional: ONE short phrase (max ~12 words) from visible text that adds something NOT already covered by title, firm, or school — e.g. a club, past employer in About, or niche interest. NEVER include: city/region, country, connection counts, "500+", "2nd degree", degrees of separation, or anything you could infer from headline alone. If nothing genuinely extra, use ""

If multiple screenshots show the same person, merge into one record. Use "" for unknown fields.
Output ONLY valid JSON, no markdown fences, no explanation.`;

type PerplexityChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

export const maxDuration = 60;

export async function POST(req: Request) {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "PERPLEXITY_API_KEY is not configured." },
      { status: 500 }
    );
  }

  let body: { images?: Array<{ base64: string; mimeType?: string }> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const images = body.images?.filter((x) => x?.base64?.length) ?? [];
  if (images.length === 0) {
    return NextResponse.json({ error: "No images provided." }, { status: 400 });
  }
  if (images.length > 6) {
    return NextResponse.json(
      { error: "Maximum 6 screenshots per request." },
      { status: 400 }
    );
  }

  const content: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string } }
  > = [{ type: "text", text: PROMPT }];

  for (const img of images) {
    const mime = img.mimeType?.startsWith("image/") ? img.mimeType : "image/jpeg";
    const url = `data:${mime};base64,${img.base64}`;
    content.push({ type: "image_url", image_url: { url } });
  }

  try {
    const res = await fetch(PERPLEXITY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content }],
        max_tokens: 1024,
        temperature: 0.2,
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

    let extracted;
    try {
      extracted = parseJsonFromAssistantText(raw);
    } catch {
      return NextResponse.json(
        { error: "Could not parse profile data from the model response." },
        { status: 502 }
      );
    }

    return NextResponse.json({ contact: extracted });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Extraction failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
