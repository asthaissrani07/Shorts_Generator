import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { getPlanFromMetadata, PLAN_LIMITS } from "@/lib/plans";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("series")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  const user = await currentUser();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const supabase = createAdminClient();

  const { count } = await supabase
    .from("series")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  const plan = getPlanFromMetadata(user?.publicMetadata);
  const limit = PLAN_LIMITS[plan].maxSeries;

  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      {
        error: `Plan limit reached. Upgrade to create more than ${limit} series.`,
        code: "PLAN_LIMIT",
      },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("series")
    .insert({
      user_id: userId,
      name: body.name,
      niche: body.niche,
      custom_niche: body.customNiche ?? null,
      language: body.language,
      voice_id: body.voiceId,
      voice_model: body.voiceModel,
      background_music: body.backgroundMusic ?? [],
      video_style: body.videoStyle,
      caption_style: body.captionStyle,
      duration: body.duration,
      platforms: body.platforms,
      publish_time: body.publishTime,
      status: "active",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
