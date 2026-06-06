import { DashboardHeader } from "@/components/dashboard/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const guides = [
  {
    title: "1. Set up Supabase",
    body: "Run supabase/schema.sql in the SQL Editor. Create public buckets: voiceover, videos.",
  },
  {
    title: "2. Configure API keys",
    body: "Add Gemini, Deepgram, Replicate, and Resend keys to .env.local. Use SKIP_VIDEO_RENDER=true for faster dev without Remotion.",
  },
  {
    title: "3. Run Inngest dev server",
    body: "In a second terminal: npx inngest-cli@latest dev. Then npm run dev for Next.js.",
  },
  {
    title: "4. Connect YouTube",
    body: "Enable YouTube Data API v3 in Google Cloud. Add OAuth client + redirect URL from settings.",
  },
  {
    title: "5. Deploy",
    body: "Deploy to Vercel, sync Inngest at inngest.com, and add all env vars. Optional: Remotion Lambda on AWS for cloud renders.",
  },
];

export default function GuidesPage() {
  return (
    <>
      <DashboardHeader title="Guides" />
      <div className="mx-auto max-w-2xl space-y-4 p-6">
        {guides.map((g) => (
          <Card key={g.title}>
            <CardHeader>
              <CardTitle className="text-lg">{g.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400">{g.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
