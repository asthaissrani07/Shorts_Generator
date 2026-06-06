import { LandingHeader } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <LandingHeader />
      <main>
        <Hero />
        <Features />
        <section
          id="how-it-works"
          className="border-t border-zinc-200 bg-zinc-50 px-4 py-24"
        >
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-zinc-900">How it works</h2>
            <ol className="mt-8 space-y-4 text-left text-zinc-600">
              <li>1. Create a series — niche, voice, style, schedule</li>
              <li>
                2. AI generates script, voiceover, captions, and scene images
              </li>
              <li>3. Remotion composes your 9:16 short video</li>
              <li>4. Auto-publish to your connected platforms</li>
            </ol>
          </div>
        </section>
        <section id="pricing" className="border-t border-zinc-200 bg-white px-4 py-24">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center text-3xl font-bold text-zinc-900">Pricing</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  name: "Free",
                  price: "$0",
                  features: ["1 series", "Manual generate"],
                },
                {
                  name: "Basic",
                  price: "$9.99/mo",
                  features: ["3 series", "Social publish", "Email alerts"],
                },
                {
                  name: "Unlimited",
                  price: "$19.99/mo",
                  features: [
                    "Unlimited series",
                    "All platforms",
                    "Priority render",
                  ],
                },
              ].map((p) => (
                <div
                  key={p.name}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm"
                >
                  <h3 className="text-xl font-semibold text-violet-600">
                    {p.name}
                  </h3>
                  <p className="mt-2 text-3xl font-bold text-zinc-900">{p.price}</p>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                    {p.features.map((f) => (
                      <li key={f}>✓ {f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
