import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { getYouTubeAuthUrl } from "@/lib/youtube";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { platform } = await req.json();
  const supabase = createAdminClient();

  if (platform === "youtube") {
    const url = getYouTubeAuthUrl(userId);
    if (url) {
      return NextResponse.json({ redirectUrl: url });
    }
    return NextResponse.json(
      {
        error:
          "Google OAuth credentials are not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file.",
      },
      { status: 400 }
    );
  }

  if (platform === "instagram" || platform === "tiktok") {
    const { error } = await supabase.from("social_connections").upsert(
      {
        user_id: userId,
        platform,
        connected: true,
        account_name: `Demo ${platform} account`,
      },
      { onConflict: "user_id,platform" }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      ok: true,
      message: `${platform} connected (demo). Add Meta/TikTok OAuth for production.`,
    });
  }

  const { error } = await supabase.from("social_connections").upsert(
    {
      user_id: userId,
      platform,
      connected: true,
      account_name: `Connected ${platform}`,
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
