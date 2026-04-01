import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { Contact } from "@/lib/types";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

function isContactLike(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function validateContacts(raw: unknown): Contact[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Contact[] = [];
  for (const item of raw) {
    if (!isContactLike(item)) return null;
    const id = item.id;
    if (typeof id !== "string") return null;
    out.push(item as Contact);
  }
  return out;
}

/**
 * POST — save this browser's contacts JSON to Supabase for the signed-in Clerk user.
 * Requires SUPABASE_SERVICE_ROLE_KEY on the server.
 *
 * Optional: set SYNC_CONTACTS_ALLOWED_EMAIL in env to restrict sync to one Google/account email.
 */
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowed = process.env.SYNC_CONTACTS_ALLOWED_EMAIL?.trim();
  if (allowed) {
    const user = await currentUser();
    const emails =
      user?.emailAddresses?.map((e) => e.emailAddress.toLowerCase()) ?? [];
    if (!emails.includes(allowed.toLowerCase())) {
      return NextResponse.json(
        { error: "This account is not allowed to sync contacts." },
        { status: 403 }
      );
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const raw = (body as { contacts?: unknown }).contacts;
  const contacts = validateContacts(raw);
  if (!contacts) {
    return NextResponse.json(
      { error: "Body must be { contacts: Contact[] }" },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseAdmin();
    const { error } = await supabase.from("clerk_outreach_contacts").upsert(
      {
        clerk_user_id: userId,
        contacts,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "clerk_user_id" }
    );

    if (error) {
      console.error("[sync-contacts]", error);
      return NextResponse.json(
        { error: error.message || "Supabase upsert failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      count: contacts.length,
      clerkUserId: userId,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Server error";
    if (msg.includes("Missing NEXT_PUBLIC_SUPABASE_URL")) {
      return NextResponse.json(
        {
          error:
            "Server is not configured for Supabase (missing env). Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        },
        { status: 503 }
      );
    }
    console.error("[sync-contacts]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * GET — how many contacts are stored in Supabase for this Clerk user.
 */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("clerk_outreach_contacts")
      .select("contacts, updated_at")
      .eq("clerk_user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("[sync-contacts GET]", error);
      return NextResponse.json(
        { error: error.message || "Supabase read failed" },
        { status: 500 }
      );
    }

    const rawList = (data?.contacts as unknown) ?? [];
    const contacts = validateContacts(rawList);
    const list = contacts ?? [];
    const count = list.length;
    return NextResponse.json({
      count,
      updatedAt: data?.updated_at ?? null,
      configured: true,
      contacts: list,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Server error";
    if (msg.includes("Missing NEXT_PUBLIC_SUPABASE_URL")) {
      return NextResponse.json({
        count: null,
        updatedAt: null,
        configured: false,
      });
    }
    console.error("[sync-contacts GET]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
