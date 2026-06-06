"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, Video } from "lucide-react";

export function Hero() {
  const { isSignedIn } = useAuth();

  return (
    <section className="relative overflow-hidden px-4 py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-100 via-transparent to-transparent" />
      <div className="relative mx-auto max-w-4xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm text-violet-700">
          <Sparkles className="h-4 w-4" />
          AI Short Video Generator & Auto Scheduler
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 md:text-6xl">
          Create viral shorts.{" "}
          <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            Publish on autopilot.
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600">
          Script, voiceover, captions, and video — generated automatically.
          Schedule to YouTube Shorts, Instagram Reels, TikTok, or email.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {!isSignedIn ? (
            <>
              <Button size="lg" asChild>
                <Link href="/sign-up">Start free</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </>
          ) : (
            <Button size="lg" asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          )}
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {[
            { icon: Video, title: "AI video pipeline", desc: "Script → voice → images → export" },
            { icon: Calendar, title: "Auto schedule", desc: "Publish 2h before go-live" },
            { icon: Sparkles, title: "Multi-platform", desc: "YouTube, IG, TikTok, email" },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-xl border border-zinc-200 bg-white p-6 text-left shadow-sm"
            >
              <Icon className="mb-3 h-8 w-8 text-violet-600" />
              <h3 className="font-semibold text-zinc-900">{title}</h3>
              <p className="mt-1 text-sm text-zinc-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
