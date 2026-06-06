import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { inngest } from "@/inngest/client";

export async function POST(req: Request) {
  const { userId } = await auth();
  const user = await currentUser();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { seriesId } = await req.json();
  if (!seriesId) {
    return NextResponse.json({ error: "seriesId required" }, { status: 400 });
  }

  const email = user?.emailAddresses[0]?.emailAddress;

  await inngest.send({
    name: "video/generate",
    data: {
      seriesId,
      userId,
      userEmail: email,
    },
  });

  return NextResponse.json({ ok: true, message: "Video generation started" });
}
