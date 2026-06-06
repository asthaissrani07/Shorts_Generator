import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

export async function DELETE() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  await supabase.from("videos").delete().eq("user_id", userId);
  await supabase.from("series").delete().eq("user_id", userId);
  await supabase.from("social_connections").delete().eq("user_id", userId);
  await supabase.from("users").delete().eq("user_id", userId);

  const client = await clerkClient();
  await client.users.deleteUser(userId);

  return NextResponse.json({ ok: true });
}
