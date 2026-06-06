import { inngest } from "./client";
import { createAdminClient } from "@/lib/supabase";
import { generateVideoScript } from "@/lib/gemini";
import { generateVoiceover, uploadVoiceToSupabase } from "@/lib/tts";
import { generateCaptions } from "@/lib/captions";
import { generateSceneImages } from "@/lib/images";
import { sendVideoReadyEmail, sendPublishedEmail } from "@/lib/email";
import type { Series, VideoScript } from "@/lib/types";
import { BACKGROUND_MUSIC } from "@/lib/constants";
import fs from "fs/promises";

export const helloWorld = inngest.createFunction(
  {
    id: "hello-world",
    triggers: [{ event: "test/hello.world" }],
  },
  async ({ event, step }) => {
    await step.run("say-hello", async () => {
      return { message: event.data.message ?? "Hello from VidMax!" };
    });
  }
);

export const generateVideo = inngest.createFunction(
  { id: "generate-video", retries: 2, triggers: [{ event: "video/generate" }] },
  async ({ event, step }) => {
    const { seriesId, userId, userEmail } = event.data as {
      seriesId: string;
      userId: string;
      userEmail?: string;
    };

    const series = await step.run("fetch-series", async () => {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("series")
        .select("*")
        .eq("id", seriesId)
        .single();
      if (error) throw error;
      return data as Series;
    });

    const videoRow = await step.run("create-video-row", async () => {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("videos")
        .insert({
          series_id: seriesId,
          user_id: userId,
          title: series.name,
          status: "generating",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    });

    const script = await step.run("generate-script", async () => {
      return generateVideoScript({
        niche: series.niche,
        customNiche: series.custom_niche ?? undefined,
        duration: series.duration,
        videoStyle: series.video_style,
        language: series.language,
      });
    });

    const voiceResult = await step.run("generate-voice", async () => {
      const { buffer } = await generateVoiceover({
        script: script as VideoScript,
        voiceId: series.voice_id,
        voiceModel: series.voice_model,
        language: series.language,
      });

      if (buffer && buffer.length > 0) {
        const url = await uploadVoiceToSupabase(
          buffer,
          userId,
          videoRow.id as string
        );
        return url;
      }
      return "";
    });

    const captions = await step.run("generate-captions", async () => {
      if (voiceResult) {
        return generateCaptions(voiceResult);
      }
      return generateCaptions("");
    });

    const images = await step.run("generate-images", async () => {
      return generateSceneImages((script as VideoScript).scenes, series.video_style);
    });

    await step.run("save-assets", async () => {
      const supabase = createAdminClient();
      const { error } = await supabase
        .from("videos")
        .update({
          title: (script as VideoScript).title,
          script,
          voice_url: voiceResult || null,
          captions,
          images,
          status: "rendering",
          thumbnail_url: images[0]?.url ?? null,
        })
        .eq("id", videoRow.id);
      if (error) throw error;
    });

    const videoUrl = await step.run("render-video", async () => {
      if (process.env.SKIP_VIDEO_RENDER === "true") {
        // Return a sample MP4 URL in development mode so download works with a real video file
        return "https://www.w3schools.com/html/mov_bbb.mp4";
      }
      try {
        const selectedMusicIds = (series.background_music as string[]) || [];
        const selectedMusicId = selectedMusicIds[0];
        const musicTrack = BACKGROUND_MUSIC.find((m) => m.id === selectedMusicId);
        const musicUrl = musicTrack ? musicTrack.url : undefined;

        const { renderShortVideo } = await import("@/lib/render-video");
        const filePath = await renderShortVideo({
          script: script as VideoScript,
          images,
          voiceUrl: voiceResult || "",
          captions,
          captionStyle: series.caption_style,
          musicUrl,
        });

        const buffer = await fs.readFile(filePath);
        const supabase = createAdminClient();
        const path = `${userId}/${videoRow.id}/final.mp4`;
        const { error } = await supabase.storage
          .from("videos")
          .upload(path, buffer, {
            contentType: "video/mp4",
            upsert: true,
          });
        if (error) throw error;
        const { data } = supabase.storage.from("videos").getPublicUrl(path);
        return data.publicUrl;
      } catch (err) {
        console.error("Render failed:", err);
        return images[0]?.url ?? null;
      }
    });

    await step.run("finalize-video", async () => {
      const supabase = createAdminClient();
      await supabase
        .from("videos")
        .update({
          video_url: videoUrl,
          status: videoUrl ? "completed" : "failed",
        })
        .eq("id", videoRow.id);
    });

    if (userEmail) {
      await step.run("send-email", async () => {
        await sendVideoReadyEmail({
          to: userEmail,
          title: (script as VideoScript).title,
          thumbnailUrl: images[0]?.url,
          downloadUrl: videoUrl ?? undefined,
        });
      });
    }

    const platforms = (series.platforms as string[]) ?? [];
    if (platforms.length > 0 && videoUrl) {
      await step.sendEvent("trigger-publish", {
        name: "video/publish",
        data: {
          videoId: videoRow.id,
          platforms,
          userEmail,
          title: (script as VideoScript).title,
          isScheduled: event.data.isScheduled ?? false,
        },
      });
    }

    return { videoId: videoRow.id, videoUrl };
  }
);

export const scheduleDailyVideos = inngest.createFunction(
  {
    id: "schedule-daily-videos",
    triggers: [{ cron: "0 * * * *" }], // Run every hour to check for matching publish times
  },
  async ({ step }) => {
    const seriesList = await step.run("fetch-active-series", async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("series")
        .select("*")
        .eq("status", "active");
      return data ?? [];
    });

    const currentHour = new Date().getUTCHours();

    for (const series of seriesList) {
      if (!series.publish_time) continue;
      const [hStr] = series.publish_time.split(":");
      const publishHour = parseInt(hStr, 10);
      if (isNaN(publishHour)) continue;

      // Target generation hour is 2 hours before the publish hour
      const targetGenHour = (publishHour - 2 + 24) % 24;

      if (currentHour === targetGenHour) {
        await step.sendEvent("trigger-generation", {
          name: "video/generate",
          data: {
            seriesId: series.id,
            userId: series.user_id,
            isScheduled: true,
          },
        });
      }
    }
  }
);

export const publishVideo = inngest.createFunction(
  { id: "publish-video", triggers: [{ event: "video/publish" }] },
  async ({ event, step }) => {
    const { videoId, platforms, userEmail, title, isScheduled } = event.data as {
      videoId: string;
      platforms: string[];
      userEmail?: string;
      title: string;
      isScheduled?: boolean;
    };

    if (isScheduled) {
      const publishDateStr = await step.run("calculate-publish-time", async () => {
        const supabase = createAdminClient();
        const { data: video } = await supabase
          .from("videos")
          .select("*, series(*)")
          .eq("id", videoId)
          .single();

        if (!video || !video.series || !video.series.publish_time) {
          return null;
        }

        const now = new Date();
        const [h, m] = video.series.publish_time.split(":");
        const target = new Date(now);
        target.setUTCHours(parseInt(h, 10), parseInt(m, 10), 0, 0);

        // If target is in the past (e.g. publish hour already passed today)
        if (target.getTime() < now.getTime()) {
          const diffMs = now.getTime() - target.getTime();
          // If it is in the past by less than 2 hours, publish immediately (grace period for generation delay)
          if (diffMs <= 2 * 60 * 60 * 1000) {
            return null;
          }
          // Otherwise, schedule for tomorrow at the same time
          target.setUTCDate(target.getUTCDate() + 1);
        }
        return target.toISOString();
      });

      if (publishDateStr) {
        await step.sleepUntil("wait-for-publish-time", publishDateStr);
      }
    }

    for (const platform of platforms) {
      await step.run(`publish-${platform}`, async () => {
        if (platform === "email" && userEmail) {
          await sendPublishedEmail({
            to: userEmail,
            title,
            platform: "Email",
          });
          return;
        }
        if (platform === "youtube") {
          const { publishToYouTube } = await import("@/lib/youtube");
          await publishToYouTube(videoId);
        }
      });
    }

    const supabase = createAdminClient();
    await supabase
      .from("videos")
      .update({ status: "published" })
      .eq("id", videoId);
  }
);

export const functions = [
  helloWorld,
  generateVideo,
  scheduleDailyVideos,
  publishVideo,
];
