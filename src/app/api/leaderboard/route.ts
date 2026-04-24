import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { LeaderboardRowDTO } from "@/lib/leaderboard-api";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET — all leaderboard rows (signed-in users only). Sorted by chats, then sent emails.
 */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("clerk_leaderboard")
      .select(
        "clerk_user_id, display_name, email, image_url, school, chats_count, sent_emails_count"
      )
      .order("chats_count", { ascending: false })
      .order("sent_emails_count", { ascending: false })
      .order("display_name", { ascending: true });

    if (error) {
      console.error("[leaderboard GET]", error);
      return NextResponse.json(
        { error: error.message || "Failed to load leaderboard" },
        { status: 500 }
      );
    }

    const rows: LeaderboardRowDTO[] = (data ?? []).map((r) => ({
      clerkUserId: r.clerk_user_id as string,
      displayName: (r.display_name as string) ?? "",
      email: (r.email as string | null) ?? null,
      imageUrl: (r.image_url as string | null) ?? null,
      school: (r.school as string) ?? "",
      chatsCount: Number(r.chats_count ?? 0),
      sentEmailsCount: Number(r.sent_emails_count ?? 0),
    }));

    return NextResponse.json({ configured: true, rows });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Server error";
    const details =
      typeof e === "object" &&
      e !== null &&
      "details" in e &&
      typeof (e as { details?: unknown }).details === "string"
        ? (e as { details: string }).details
        : "";
    const supabaseUnreachable =
      msg.includes("Missing NEXT_PUBLIC_SUPABASE_URL") ||
      msg.includes("fetch failed") ||
      details.includes("ENOTFOUND") ||
      details.includes("ECONNREFUSED") ||
      details.includes("ETIMEDOUT");
    if (supabaseUnreachable) {
      return NextResponse.json({ configured: false, rows: [] });
    }
    console.error("[leaderboard GET]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
