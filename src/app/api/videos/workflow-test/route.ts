import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { inngest } from "@/inngest/client";

export async function POST(req: Request) {
  const { userId } = await auth();
  const user = await currentUser();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { seriesId } = await req.json();
  const supabase = createAdminClient();
  const { data: series } = await supabase
    .from("series")
    .select("*")
    .eq("id", seriesId)
    .eq("user_id", userId)
    .single();

  if (!series) {
    return NextResponse.json({ error: "Series not found" }, { status: 404 });
  }

  const email = user?.emailAddresses[0]?.emailAddress;

  await inngest.send({
    name: "video/generate",
    data: { seriesId, userId, userEmail: email, isScheduled: true },
  });

  const platforms = (series.platforms as string[]) ?? [];
  if (platforms.length > 0) {
    // Publish step runs after generation via separate event in production
  }

  return NextResponse.json({
    ok: true,
    message: "Workflow started: generate → notify → publish",
  });
}
