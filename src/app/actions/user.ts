"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase";

export async function syncUserToDatabase() {
  const { userId } = await auth();
  const user = await currentUser();
  if (!userId || !user) return null;

  const supabase = createAdminClient();
  const email = user.emailAddresses[0]?.emailAddress;
  if (!email) return null;

  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) return existing;

  const { data, error } = await supabase.from("users").insert({
    user_id: userId,
    email,
    name: user.fullName ?? user.firstName ?? "",
  }).select().single();

  if (error && !error.message.includes("duplicate")) throw error;
  return data;
}
