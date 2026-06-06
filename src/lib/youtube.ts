import { createAdminClient } from "./supabase";

export async function publishToYouTube(videoId: string) {
  const supabase = createAdminClient();
  const { data: video } = await supabase
    .from("videos")
    .select("*, series:series_id(user_id)")
    .eq("id", videoId)
    .single();

  if (!video?.video_url) {
    throw new Error("No video URL to publish");
  }

  const userId = video.user_id;
  const { data: connection } = await supabase
    .from("social_connections")
    .select("*")
    .eq("user_id", userId)
    .eq("platform", "youtube")
    .eq("connected", true)
    .single();

  if (!connection?.access_token) {
    console.log("[youtube] No connected channel — skip publish (configure OAuth)");
    return;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log("[youtube] Missing Google OAuth credentials");
    return;
  }

  // Upload via YouTube Data API v3
  let accessToken = connection.access_token;
  const refreshToken = connection.refresh_token;
  const metadata = {
    snippet: {
      title: video.title || "VidMax Short",
      description: "Created with VidMax AI",
      tags: ["shorts", "ai"],
      categoryId: "22",
    },
    status: {
      privacyStatus: "public",
      selfDeclaredMadeForKids: false,
    },
  };

  // Fetch the video file first to get its content type and binary data
  const videoRes = await fetch(video.video_url);
  if (!videoRes.ok) {
    throw new Error(`Failed to fetch video file: ${videoRes.statusText} (${videoRes.status})`);
  }

  const contentType = videoRes.headers.get("content-type") || "video/mp4";
  if (contentType.startsWith("image/") || video.video_url.includes("picsum.photos")) {
    throw new Error(
      `Cannot publish to YouTube: The video URL (${video.video_url}) points to an image, not a video. ` +
      `This happens when local Remotion rendering fails and falls back to a thumbnail. ` +
      `Verify that ffmpeg is installed, or set SKIP_VIDEO_RENDER=true in your .env to use a mock video instead.`
    );
  }

  let initRes = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Upload-Content-Type": contentType,
      },
      body: JSON.stringify(metadata),
    }
  );

  if (initRes.status === 401 && refreshToken) {
    console.log("[youtube] Access token expired. Attempting refresh...");
    try {
      const newAccessToken = await refreshAccessToken(refreshToken, userId);
      accessToken = newAccessToken;

      // Retry the upload initialization request
      initRes = await fetch(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "X-Upload-Content-Type": contentType,
          },
          body: JSON.stringify(metadata),
        }
      );
    } catch (refreshErr) {
      console.error("[youtube] Token refresh failed:", refreshErr);
    }
  }

  if (!initRes.ok) {
    const err = await initRes.text();
    throw new Error(`YouTube upload init failed: ${err}`);
  }

  const uploadUrl = initRes.headers.get("Location");
  if (!uploadUrl) throw new Error("No upload URL from YouTube");

  const videoBuffer = await videoRes.arrayBuffer();

  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: videoBuffer,
  });

  if (!uploadRes.ok) {
    throw new Error(`YouTube upload failed: ${await uploadRes.text()}`);
  }

  console.log("[youtube] Published:", video.title);
}

async function refreshAccessToken(refreshToken: string, userId: string): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing Google OAuth credentials");
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to refresh Google access token: ${errText}`);
  }

  const data = await res.json();
  const newAccessToken = data.access_token;

  const supabase = createAdminClient();
  await supabase
    .from("social_connections")
    .update({ access_token: newAccessToken })
    .eq("user_id", userId)
    .eq("platform", "youtube");

  return newAccessToken;
}

export function getYouTubeAuthUrl(userId: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri =
    process.env.NEXT_PUBLIC_APP_URL + "/api/social/youtube/callback";

  if (!clientId) return null;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly",
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state: userId,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}
