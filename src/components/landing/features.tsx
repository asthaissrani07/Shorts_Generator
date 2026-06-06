import { Mic, Image, Subtitles, Upload, Clock, Shield } from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "AI script & voiceover",
    description: "Gemini writes hooks; Deepgram or Phonely powers realistic TTS.",
  },
  {
    icon: Subtitles,
    title: "Animated captions",
    description: "Word-level captions synced to your voiceover.",
  },
  {
    icon: Image,
    title: "Scene images",
    description: "Replicate generates vertical 9:16 visuals per scene.",
  },
  {
    icon: Upload,
    title: "Programmatic video",
    description: "Remotion composes final MP4 ready to download.",
  },
  {
    icon: Clock,
    title: "Background jobs",
    description: "Inngest runs long pipelines reliably in the cloud.",
  },
  {
    icon: Shield,
    title: "Auth & billing",
    description: "Clerk handles sign-in, subscriptions, and plan limits.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-zinc-200 bg-white px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-bold text-zinc-900">
          Everything automated end-to-end
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-zinc-600">
          From niche selection to published short — one dashboard.
        </p>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-6"
            >
              <Icon className="h-10 w-10 text-violet-600" />
              <h3 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h3>
              <p className="mt-2 text-sm text-zinc-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
