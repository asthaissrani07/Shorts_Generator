import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/dashboard/settings?error=oauth`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!;
  const redirectUri = `${appUrl}/api/social/youtube/callback`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  const tokens = await tokenRes.json();
  if (!tokenRes.ok) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/settings?error=token`
    );
  }

  const supabase = createAdminClient();
  await supabase.from("social_connections").upsert(
    {
      user_id: state,
      platform: "youtube",
      connected: true,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      account_name: "YouTube Channel",
    },
    { onConflict: "user_id,platform" }
  );

  return NextResponse.redirect(`${appUrl}/dashboard/settings?connected=youtube`);
}
