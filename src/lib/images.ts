import Replicate from "replicate";
import type { VideoScene } from "./types";

const replicate = process.env.REPLICATE_API_TOKEN
  ? new Replicate({ auth: process.env.REPLICATE_API_TOKEN })
  : null;

export async function generateSceneImages(
  scenes: VideoScene[],
  videoStyle?: string
): Promise<{ sceneId: number; url: string }[]> {
  const results: { sceneId: number; url: string }[] = [];

  for (const scene of scenes) {
    const url = await generateSingleImage(scene.imagePrompt, videoStyle);
    results.push({ sceneId: scene.sceneId, url });
    // Add a 5-second sleep between requests to avoid Replicate rate limits (429) on free accounts
    if (process.env.REPLICATE_API_TOKEN) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }

  return results;
}

function getHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

async function generateSingleImage(prompt: string, videoStyle?: string): Promise<string> {
  const seed = getHash(prompt);
  if (!replicate) {
    return `https://picsum.photos/seed/${seed}/1080/1920`;
  }

  let styleModifier = "cinematic, high quality, detailed illustration";
  if (videoStyle === "cartoon") {
    styleModifier = "cartoon style, 2d animation, vibrant illustration, colorful";
  } else if (videoStyle === "anime") {
    styleModifier = "anime style, hand-drawn illustration, studio ghibli style";
  } else if (videoStyle === "realistic") {
    styleModifier = "realistic photo, high detail photograph, 8k resolution, shot on 35mm lens";
  } else if (videoStyle === "minimal") {
    styleModifier = "minimal style, clean lines, flat vector illustration, simple design";
  }

  try {
    const output = (await replicate.run(
      "bytedance/sdxl-lightning-4step:6f7a773af6fc3e8de9d5a3c00be77c17308914bf67772726aff83496ba1e3bbe",
      {
        input: {
          prompt: `${prompt}, vertical 9:16, ${styleModifier}`,
          width: 576,
          height: 1024,
          num_outputs: 1,
        },
      }
    )) as string[] | string;

    const url = Array.isArray(output) ? output[0] : output;
    if (!url || typeof url !== "string") {
      throw new Error("Replicate returned no image URL");
    }
    return url;
  } catch (err) {
    console.warn("[replicate] Image generation failed. Falling back to placeholder. Error:", err);
    return `https://picsum.photos/seed/${seed}/1080/1920`;
  }
}
