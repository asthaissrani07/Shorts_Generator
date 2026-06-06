# Production Deployment Guide: VidMax

This guide walk you through deploying **VidMax** to a production environment. 

---

## Architecture Overview

```mermaid
graph TD
    User([User's Browser]) -->|Next.js App Router| Vercel[Vercel Serverless Hosting]
    Vercel -->|Auth & Session| Clerk[Clerk Auth]
    Vercel -->|Metadata & Asset links| Supabase[Supabase PostgreSQL]
    Vercel -->|Video & Voice storage| SupabaseStorage[Supabase Storage]
    Vercel -->|Triggers Background Jobs| Inngest[Inngest Cloud]
    Inngest -->|hourly cron / worker| VercelAPI[Vercel Serverless API]
    VercelAPI -->|Writes Script| Gemini[Google Gemini API]
    VercelAPI -->|Generates Speech| Deepgram[Deepgram TTS / Phonely indic TTS]
    VercelAPI -->|Generates Images| Replicate[Replicate SDXL API]
    VercelAPI -->|Renders Video| AWSLambda[Remotion AWS Lambda]
    VercelAPI -->|Publishes Video| YouTube[YouTube API / Google OAuth]
    VercelAPI -->|Sends Status Email| Resend[Resend API]
```

---

## Step 1: Database & Storage Setup (Supabase)

1. **Create a Supabase Project**:
   * Go to [supabase.com](https://supabase.com/) and spin up a new project.
2. **Execute Database Schema**:
   * Open the **SQL Editor** in your Supabase dashboard.
   * Copy the contents of the local file `supabase/schema.sql` and run the script to initialize the tables (`users`, `series`, `videos`, `social_connections`).
3. **Create Storage Buckets**:
   * Go to the **Storage** section in your Supabase dashboard.
   * Create two new buckets:
     1. `voiceover`
     2. `videos`
   * **IMPORTANT**: Make sure both buckets are configured as **Public** so their URLs can be played back by browsers and parsed by video renderers.
4. **Copy API Keys**:
   * Go to **Project Settings** → **API**.
   * Retrieve your **Project URL**, **anon public key**, and **service_role key** (the service role key is required for backend operations like Inngest to bypass RLS policies).

---

## Step 2: Authentication (Clerk)

1. **Create a Clerk Application**:
   * Go to [clerk.com](https://clerk.com/) and register a new application.
2. **Go to Production Mode**:
   * By default, Clerk starts in development mode. Under your Clerk project settings, click **Go to Production**.
   * Configure your application domain (e.g. `yourdomain.com` or your Vercel deployment URL).
3. **Configure Redirect URLs**:
   * Under Clerk **Paths**, set your Sign In and Sign Up paths to match `/sign-in` and `/sign-up`.
4. **Get Keys**:
   * Copy the Production `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from your dashboard.

---

## Step 3: Google Cloud OAuth (YouTube Publishing)

To enable programmatic publishing of shorts to YouTube:

1. **Create a Project in Google Cloud Console**:
   * Visit the [Google Cloud Console](https://console.cloud.google.com/).
2. **Enable YouTube Data API v3**:
   * Go to **API & Services** → **Library** and search for `YouTube Data API v3`. Click **Enable**.
3. **Configure OAuth Consent Screen**:
   * Go to **OAuth consent screen**.
   * Set user type to **External**.
   * Fill out the app information and add the YouTube upload scopes:
     * `.../auth/youtube.upload`
     * `.../auth/youtube.readonly`
   * Under **Publishing status**, click **Publish App** to move it out of Testing (otherwise, only designated testers can authenticate).
4. **Create OAuth 2.0 Credentials**:
   * Go to **Credentials** → **Create Credentials** → **OAuth client ID**.
   * Application type: **Web application**.
   * **Authorized JavaScript origins**: Add `https://your-app.vercel.app` (your production URL).
   * **Authorized redirect URIs**: Add `https://your-app.vercel.app/api/social/youtube/callback`.
5. **Get Credentials**:
   * Copy your **Client ID** and **Client Secret**.

---

## Step 4: Host on Vercel

1. **Deploy to GitHub**: Push your codebase to a private/public GitHub repository.
2. **Import to Vercel**:
   * Log into [vercel.com](https://vercel.com/) and click **Add New** → **Project**.
   * Link your GitHub repository.
3. **Add Environment Variables**:
   Under project settings, add the following variables:
   
   | Variable Name | Description |
   | :--- | :--- |
   | `NEXT_PUBLIC_APP_URL` | Your production URL (e.g. `https://your-app.vercel.app`) |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public publishable key |
   | `CLERK_SECRET_KEY` | Clerk secret key |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase server secret key |
   | `GEMINI_API_KEY` | Google AI Studio Gemini API Key |
   | `DEEPGRAM_API_KEY` | Deepgram API Key |
   | `PHONELY_API_KEY` | Phonely API Key (for Hindi TTS) |
   | `REPLICATE_API_TOKEN` | Replicate token |
   | `RESEND_API_KEY` | Resend email API Key |
   | `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
   | `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
   | `SKIP_VIDEO_RENDER` | Set to `false` (enables video rendering in production) |

4. **Deploy**: Click **Deploy** and wait for the build to complete.

---

## Step 5: Connect Background Jobs (Inngest Cloud)

Because background tasks (script generation, images, music combining) run for longer than standard serverless timeouts (typically 10-15s on Vercel), we offload them to **Inngest** which handles durable retries, step functions, and cron schedules.

1. **Create an Inngest Account**:
   * Sign up at [inngest.com](https://www.inngest.com/).
2. **Connect your App**:
   * Click **Create App** and specify your sync URL: `https://your-app.vercel.app/api/inngest`.
   * Under your Inngest project, get the `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`.
3. **Add Inngest Keys to Vercel**:
   * Go to Vercel dashboard → Project Settings → Environment Variables.
   * Add `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`.
   * Trigger a **Redeploy** on Vercel to apply the settings.
4. **Final Sync**: Go back to Inngest and click **Sync App**. It will register your functions:
   * `generate-video`
   * `publish-video`
   * `schedule-daily-videos` (Runs hourly cron checking for scheduled times)

---

## Step 6: Render Videos (Remotion AWS Lambda)

In production, rendering vertical HD video is resource-intensive. Remotion Lambda spins up hundreds of serverless AWS Lambda browser instances to render frames in parallel and stitch them into MP4s in seconds.

1. **Setup AWS Account**:
   * Sign up for an Amazon Web Services account.
2. **Configure AWS CLI Locally**:
   * Install AWS CLI and configure access credentials (`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`) with standard Administrator or S3/Lambda deployment policies.
3. **Deploy Remotion Functions**:
   In your terminal, navigate to your project and run:
   ```bash
   npx remotion lambda policies create
   npx remotion lambda functions deploy
   ```
4. **Deploy video composition bundle**:
   Build and upload your code bundle (scenes, styling, assets) to AWS S3:
   ```bash
   npx remotion lambda sites create src/remotion/Root.tsx --site-name=vidmax-bundle
   ```
   Take note of the resulting S3 URL.
5. **Configure Lambda Env Variables on Vercel**:
   Add these variables to your Vercel project to connect Next.js with your AWS rendering infrastructure:
   * `REMOTION_AWS_ACCESS_KEY_ID`
   * `REMOTION_AWS_SECRET_ACCESS_KEY`
   * `REMOTION_FUNCTION_NAME` (e.g. `remotion-render-4-0-471-mem2048mb-disk512mb-30sec`)
   * `REMOTION_SERVE_URL` (the S3 URL pointing to your built `vidmax-bundle`)
6. **Set `SKIP_VIDEO_RENDER`**:
   Ensure `SKIP_VIDEO_RENDER` is set to `false` in Vercel.

---

Your application is now fully deployed and configured for production! Automated video generations, local timezone scheduling, audio-visual synthesis, and YouTube publishing will function programmatically.
