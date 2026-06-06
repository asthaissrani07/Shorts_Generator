import path from "path";
import os from "os";
import fs from "fs/promises";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { ShortVideoProps } from "@/remotion/ShortVideo";

export async function renderShortVideo(
  props: ShortVideoProps
): Promise<string> {
  const entry = path.join(process.cwd(), "src/remotion/Root.tsx");
  const outDir = path.join(os.tmpdir(), "vidmax-renders");
  await fs.mkdir(outDir, { recursive: true });
  const outputPath = path.join(outDir, `video-${Date.now()}.mp4`);

  const bundled = await bundle({
    entryPoint: entry,
    webpackOverride: (config) => config,
  });

  const composition = await selectComposition({
    serveUrl: bundled,
    id: "ShortVideo",
    inputProps: props,
  });

  const durationInFrames = Math.max(
    300,
    props.script.scenes.length * 150
  );

  await renderMedia({
    composition: {
      ...composition,
      durationInFrames,
    },
    serveUrl: bundled,
    codec: "h264",
    outputLocation: outputPath,
    inputProps: props,
  });

  return outputPath;
}
