# VidMax — AI Short Video Generator & Auto Scheduler

Full-stack SaaS inspired by [TubeGuruji's VidMax tutorial](https://youtu.be/31-Qfr2Pc5Q): AI script → voiceover → captions → scene images → programmatic video → auto-schedule & publish.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| Auth & billing | [Clerk](https://clerk.com) |
| Database & storage | [Supabase](https://supabase.com) |
| Background jobs | [Inngest](https://www.inngest.com) |
| Script AI | Google Gemini |
| TTS & captions | Deepgram (+ Phonely for Indian voices) |
| Images | Replicate (SDXL Lightning) |
| Video compose | Remotion (+ optional AWS Lambda) |
| Email | Resend |

## Quick start

### 1. Clone & install

```bash
cd shorts_generator
npm install
cp .env.example .env.local
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **SQL Editor**.
3. Create **Storage** buckets (public): `voiceover`, `videos`.
4. Copy URL, anon key, and service role key into `.env.local`.

### 3. Clerk

1. Create an app at [dashboard.clerk.com](https://dashboard.clerk.com).
2. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
3. (Optional) Enable **Billing** and add plans; set user `publicMetadata.plan` to `basic` or `unlimited`.

### 4. AI & email keys

Add to `.env.local`:

- `GEMINI_API_KEY` — [AI Studio](https://aistudio.google.com)
- `DEEPGRAM_API_KEY` — [Deepgram](https://deepgram.com)
- `REPLICATE_API_TOKEN` — [Replicate](https://replicate.com)
- `RESEND_API_KEY` — [Resend](https://resend.com)

For local dev without heavy renders:

```env
SKIP_VIDEO_RENDER=true
```

### 5. Inngest

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run inngest:dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Landing page** — marketing site with features & pricing
- **6-step series wizard** — niche, voice, music, style, captions, schedule
- **Dashboard** — series cards, generate, pause/resume, edit, delete
- **Video pipeline** (Inngest) — script → TTS → captions → images → Remotion render → email
- **Videos page** — list with polling, play & download
- **Settings** — profile, YouTube OAuth, Instagram/TikTok demo connect, delete account
- **Billing** — Clerk `PricingTable` + plan limits (free: 1 series)
- **Scheduler** — cron every 4h for active series
- **YouTube publish** — OAuth + Data API upload when connected

## YouTube OAuth

1. Google Cloud → enable **YouTube Data API v3**.
2. OAuth consent screen + test users.
3. Web client → redirect: `{APP_URL}/api/social/youtube/callback`
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## Deploy (Vercel + Inngest)

1. Push to GitHub, import on [Vercel](https://vercel.com).
2. Add all env vars from `.env.example`.
3. [Inngest](https://www.inngest.com) → Sync app → connect Vercel project.
4. Disable Vercel deployment protection for Inngest sync (or use bypass key).

## Remotion Lambda (production renders)

Follow [Remotion Lambda docs](https://www.remotion.dev/docs/lambda/setup) for AWS deploy. Set `SKIP_VIDEO_RENDER=false` and Lambda env vars when ready.

## Project structure

```
src/
  app/              # Routes & API
  components/       # UI
  inngest/          # Background functions
  lib/              # Services (Gemini, TTS, etc.)
  remotion/         # Video composition
supabase/schema.sql
```

## License

MIT — tutorial reference: TubeGuruji / VidMax.
