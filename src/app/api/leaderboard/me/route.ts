import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

function displayNameFromClerk(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>) {
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.username ||
    user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "Member";
  return name;
}

function isSupabaseUnavailableError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : "";
  const details =
    typeof e === "object" &&
    e !== null &&
    "details" in e &&
    typeof (e as { details?: unknown }).details === "string"
      ? (e as { details: string }).details
      : "";
  return (
    msg.includes("Missing NEXT_PUBLIC_SUPABASE_URL") ||
    msg.includes("fetch failed") ||
    details.includes("ENOTFOUND") ||
    details.includes("ECONNREFUSED") ||
    details.includes("ETIMEDOUT")
  );
}

/**
 * PUT — register/update current user row with stats (from client) + Clerk profile.
 * Preserves existing `school` unless included in body.
 */
export async function PUT(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const raw = body as {
    chatsCount?: unknown;
    sentEmailsCount?: unknown;
  };
  const chatsCount =
    typeof raw.chatsCount === "number" && Number.isFinite(raw.chatsCount)
      ? Math.max(0, Math.floor(raw.chatsCount))
      : 0;
  const sentEmailsCount =
    typeof raw.sentEmailsCount === "number" &&
    Number.isFinite(raw.sentEmailsCount)
      ? Math.max(0, Math.floor(raw.sentEmailsCount))
      : 0;

  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "No user" }, { status: 401 });
  }

  const displayName = displayNameFromClerk(user);
  const email =
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses?.[0]?.emailAddress ??
    null;
  const imageUrl = user.imageUrl ?? null;

  try {
    const supabase = createSupabaseAdmin();

    const { data: existing } = await supabase
      .from("clerk_leaderboard")
      .select("school")
      .eq("clerk_user_id", userId)
      .maybeSingle();

    const school =
      typeof existing?.school === "string" ? existing.school : "";

    const now = new Date().toISOString();
    const { error } = await supabase.from("clerk_leaderboard").upsert(
      {
        clerk_user_id: userId,
        display_name: displayName,
        email,
        image_url: imageUrl,
        school,
        chats_count: chatsCount,
        sent_emails_count: sentEmailsCount,
        updated_at: now,
      },
      { onConflict: "clerk_user_id" }
    );

    if (error) {
      console.error("[leaderboard/me PUT]", error);
      return NextResponse.json(
        { error: error.message || "Upsert failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Server error";
    if (isSupabaseUnavailableError(e)) {
      return NextResponse.json(
        { error: "Supabase is unavailable right now" },
        { status: 503 }
      );
    }
    console.error("[leaderboard/me PUT]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * PATCH — set school for current user (upserts row if missing).
 */
export async function PATCH(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "No user" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const schoolRaw = (body as { school?: unknown }).school;
  if (typeof schoolRaw !== "string") {
    return NextResponse.json({ error: "Body must be { school: string }" }, { status: 400 });
  }

  const school = schoolRaw.trim().slice(0, 160);

  try {
    const supabase = createSupabaseAdmin();
    const now = new Date().toISOString();

    const displayName = displayNameFromClerk(user);
    const email =
      user.primaryEmailAddress?.emailAddress ??
      user.emailAddresses?.[0]?.emailAddress ??
      null;
    const imageUrl = user.imageUrl ?? null;

    const { data: existing } = await supabase
      .from("clerk_leaderboard")
      .select("chats_count, sent_emails_count")
      .eq("clerk_user_id", userId)
      .maybeSingle();

    const chats = Number(existing?.chats_count ?? 0);
    const sent = Number(existing?.sent_emails_count ?? 0);

    const { error } = await supabase.from("clerk_leaderboard").upsert(
      {
        clerk_user_id: userId,
        display_name: displayName,
        email,
        image_url: imageUrl,
        school,
        chats_count: chats,
        sent_emails_count: sent,
        updated_at: now,
      },
      { onConflict: "clerk_user_id" }
    );

    if (error) {
      console.error("[leaderboard/me PATCH]", error);
      return NextResponse.json(
        { error: error.message || "Update failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, school });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Server error";
    if (isSupabaseUnavailableError(e)) {
      return NextResponse.json(
        { error: "Supabase is unavailable right now" },
        { status: 503 }
      );
    }
    console.error("[leaderboard/me PATCH]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
