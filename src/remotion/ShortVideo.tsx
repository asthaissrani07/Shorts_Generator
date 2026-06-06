import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from "remotion";
import type { CaptionWord, VideoScript } from "@/lib/types";

export type ShortVideoProps = {
  script: VideoScript;
  images: { sceneId: number; url: string }[];
  voiceUrl: string;
  captions: CaptionWord[];
  captionStyle: string;
  musicUrl?: string;
};

const captionStyles: Record<string, React.CSSProperties> = {
  classic: {
    color: "#ffffff",
    fontSize: "60px",
    fontWeight: "800",
    textTransform: "uppercase",
    fontFamily: "'Inter', 'Montserrat', sans-serif",
    textShadow: "0px 4px 12px rgba(0, 0, 0, 0.9)",
  },
  highlight: {
    color: "#facc15", // Premium bright yellow
    fontSize: "72px",
    fontWeight: "900",
    textTransform: "uppercase",
    fontFamily: "'Impact', 'Montserrat', sans-serif",
    textShadow: "0px 4px 15px rgba(0, 0, 0, 0.95)",
    WebkitTextStroke: "2px #000000",
  },
  neon: {
    color: "#22d3ee", // Cyan neon
    fontSize: "64px",
    fontWeight: "800",
    textTransform: "uppercase",
    fontFamily: "'Inter', sans-serif",
    textShadow: "0 0 10px #22d3ee, 0 0 20px #22d3ee, 0 4px 10px rgba(0, 0, 0, 0.9)",
  },
  minimal: {
    color: "#f4f4f5", // Zinc-100
    fontSize: "48px",
    fontWeight: "500",
    fontFamily: "'Geist Sans', 'Inter', sans-serif",
    textShadow: "0px 2px 8px rgba(0, 0, 0, 0.8)",
  },
  bold: {
    color: "#ef4444", // Red-500
    fontSize: "72px",
    fontWeight: "900",
    textTransform: "uppercase",
    fontFamily: "'Impact', 'Montserrat', sans-serif",
    textShadow: "0px 4px 15px rgba(0, 0, 0, 0.95)",
    WebkitTextStroke: "2px #000000",
  },
  gradient: {
    fontSize: "68px",
    fontWeight: "900",
    textTransform: "uppercase",
    fontFamily: "'Montserrat', sans-serif",
    background: "linear-gradient(to right, #ec4899, #8b5cf6, #3b82f6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    filter: "drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.8))",
  },
};

function Captions({
  captions,
  style,
}: {
  captions: CaptionWord[];
  style: string;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const active = captions.find((c) => time >= c.start && time < c.end);
  if (!active) return null;

  const customStyle = captionStyles[style] || captionStyles.highlight;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: "180px",
        paddingLeft: "40px",
        paddingRight: "40px",
        pointerEvents: "none",
      }}
    >
      <p
        style={{
          textAlign: "center",
          margin: 0,
          ...customStyle,
        }}
      >
        {active.word}
      </p>
    </AbsoluteFill>
  );
}

function MotionImage({
  url,
  durationInFrames,
  index,
}: {
  url: string;
  durationInFrames: number;
  index: number;
}) {
  const frame = useCurrentFrame();

  // Alternate between zoom-in and zoom-out directions per scene
  const isZoomIn = index % 2 === 0;

  // Cinematic Ken Burns Zoom: slow scale change from 1.02 to 1.15
  const scale = interpolate(
    frame,
    [0, durationInFrames],
    isZoomIn ? [1.02, 1.15] : [1.15, 1.02],
    { extrapolateRight: "clamp" }
  );

  // Cinematic Horizontal Pan: slow translation change
  const panX = interpolate(
    frame,
    [0, durationInFrames],
    isZoomIn ? [-15, 15] : [15, -15],
    { extrapolateRight: "clamp" }
  );

  // Handheld Camera Wiggle (subtle natural micro-movements)
  const wiggleX = Math.sin(frame / 8) * 1.5;
  const wiggleY = Math.cos(frame / 10) * 1.5;

  // Smooth fade-in/fade-out transition (10 frames at 30fps = ~0.33s)
  const opacity = interpolate(
    frame,
    [0, 10, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateRight: "clamp" }
  );

  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
      <Img
        src={url}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${panX + wiggleX}px, ${wiggleY}px)`,
          opacity,
        }}
      />
    </div>
  );
}

export const ShortVideo: React.FC<ShortVideoProps> = ({
  script,
  images,
  voiceUrl,
  captions,
  captionStyle,
  musicUrl,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const sceneDuration = Math.floor(durationInFrames / script.scenes.length);

  return (
    <AbsoluteFill className="bg-black">
      {script.scenes.map((scene, i) => {
        const img = images.find((x) => x.sceneId === scene.sceneId);
        const from = i * sceneDuration;
        return (
          <Sequence key={scene.sceneId} from={from} durationInFrames={sceneDuration}>
            <AbsoluteFill>
              {img?.url ? (
                <MotionImage
                  url={img.url}
                  durationInFrames={sceneDuration}
                  index={i}
                />
              ) : (
                <AbsoluteFill className="bg-gradient-to-b from-violet-900 to-zinc-900" />
              )}
              <AbsoluteFill
                style={{
                  background:
                    "linear-gradient(transparent 50%, rgba(0,0,0,0.6) 100%)",
                }}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Captions captions={captions} style={captionStyle} />
      {voiceUrl ? <Audio src={voiceUrl} /> : null}
      {musicUrl ? <Audio src={musicUrl} volume={0.15} /> : null}
    </AbsoluteFill>
  );
};
