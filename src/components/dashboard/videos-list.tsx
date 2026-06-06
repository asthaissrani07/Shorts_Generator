"use client";

import { useEffect, useState, useRef } from "react";
import { Download, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Video, CaptionWord } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function VideosList() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<Video | null>(null);

  const load = async () => {
    const res = await fetch("/api/videos");
    const data = await res.json();
    if (Array.isArray(data)) setVideos(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <p className="p-8 text-zinc-400">Loading videos...</p>;
  }

  if (videos.length === 0) {
    return (
      <p className="p-8 text-zinc-400">
        No videos yet. Generate one from a series card.
      </p>
    );
  }

  return (
    <>
      <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => {
          const isGenerating =
            v.status === "generating" || v.status === "rendering";
          const thumb =
            v.thumbnail_url ||
            (v.images as { url: string }[] | null)?.[0]?.url;

          const showPlayback =
            v.video_url &&
            (v.status === "completed" || v.status === "published");

          return (
            <Card key={v.id} className="overflow-hidden">
              <div
                className="relative aspect-[9/16] max-h-52 cursor-pointer bg-zinc-100"
                onClick={() =>
                  showPlayback && setPreview(v)
                }
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    {isGenerating ? (
                      <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
                    ) : (
                      <Play className="h-8 w-8 text-zinc-600" />
                    )}
                  </div>
                )}
                {isGenerating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-medium">
                      Generating...
                    </span>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-zinc-900 line-clamp-1">
                  {v.title || "Untitled"}
                </h3>
                <p className="text-xs text-zinc-500">
                  {formatDate(v.created_at)} · {v.status}
                </p>
                {showPlayback && (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={() => setPreview(v)}>
                      <Play className="mr-1 h-3 w-3" /> Play
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={v.video_url || undefined} download target="_blank" rel="noreferrer">
                        <Download className="mr-1 h-3 w-3" /> Download
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {preview && (
        <VideoPlayerDialog video={preview} onClose={() => setPreview(null)} />
      )}
    </>
  );
}

function VideoPlayerDialog({
  video,
  onClose,
}: {
  video: Video;
  onClose: () => void;
}) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isImg =
    video.video_url &&
    (video.video_url.includes("picsum.photos") ||
      video.video_url.includes("replicate.delivery") ||
      video.video_url.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i));

  // Determine duration of the mock playback
  const maxDuration =
    Array.isArray(video.captions) && video.captions.length > 0
      ? (video.captions[video.captions.length - 1] as CaptionWord).end
      : 10;

  // Handle actual audio voiceover playback
  useEffect(() => {
    if (isImg && video.voice_url) {
      const audio = new Audio(video.voice_url);
      audioRef.current = audio;

      audio.addEventListener("timeupdate", () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener("play", () => setIsPlaying(true));
      audio.addEventListener("pause", () => setIsPlaying(false));
      audio.addEventListener("ended", () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      return () => {
        audio.pause();
        audioRef.current = null;
      };
    }
  }, [isImg, video.voice_url]);

  // Handle timer-based simulated playback when voiceover is missing
  useEffect(() => {
    if (isPlaying && !video.voice_url) {
      const start = Date.now() - currentTime * 1000;
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - start) / 1000;
        if (elapsed >= maxDuration) {
          setIsPlaying(false);
          setCurrentTime(0);
          if (timerRef.current) clearInterval(timerRef.current);
        } else {
          setCurrentTime(elapsed);
        }
      }, 50);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [isPlaying, video.voice_url, maxDuration, currentTime]);

  // Handle SpeechSynthesis narration fallback when voiceover is missing
  useEffect(() => {
    if (
      isImg &&
      isPlaying &&
      !video.voice_url &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();

      const scriptText =
        video.script?.scenes.map((s) => s.text).join(". ") ||
        "Hello, this is a simulated video playback.";
      const utterance = new SpeechSynthesisUtterance(scriptText);
      utterance.lang = "en-US";

      window.speechSynthesis.speak(utterance);

      return () => {
        window.speechSynthesis.cancel();
      };
    }
  }, [isPlaying, isImg, video.voice_url, video.script]);

  const activeCaption = Array.isArray(video.captions)
    ? (video.captions as CaptionWord[]).find(
        (c) => currentTime >= c.start && currentTime <= c.end
      )
    : null;

  const togglePlayback = () => {
    if (video.voice_url && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm overflow-hidden p-0 bg-black border-zinc-800">
        <DialogHeader className="p-4 bg-zinc-900 border-b border-zinc-800 text-white flex flex-row items-center justify-between">
          <DialogTitle className="text-sm font-semibold truncate max-w-[240px] text-white">
            {video.title}
          </DialogTitle>
        </DialogHeader>

        <div className="relative aspect-[9/16] w-full bg-zinc-950 flex flex-col items-center justify-center">
          {isImg ? (
            <>
              {/* Cover Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.video_url || ""}
                alt=""
                className="w-full h-full object-cover"
              />

              {/* Caption Overlay */}
              {activeCaption && (
                <div className="absolute bottom-24 left-0 right-0 px-6 text-center pointer-events-none z-10">
                  <span
                    className="text-4xl font-extrabold text-yellow-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                    style={{ textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}
                  >
                    {activeCaption.word}
                  </span>
                </div>
              )}

              {/* Playback Controls Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/30 transition-colors group">
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="rounded-full bg-violet-600/90 p-4 text-white shadow-lg transform scale-90 group-hover:scale-100 transition-all cursor-pointer z-20"
                >
                  {isPlaying ? (
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 0 1 .75-.75H9a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V5.25Zm7.5 0A.75.75 0 0 1 15 4.5h1.5a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H15a.75.75 0 0 1-.75-.75V5.25Z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Status Message */}
              <div className="absolute top-4 left-4 bg-yellow-500/90 text-zinc-950 font-bold px-2 py-0.5 rounded text-[10px] tracking-wide z-10">
                DEV PLAYBACK (SKIP_VIDEO_RENDER)
              </div>
            </>
          ) : (
            <video
              src={video.video_url || undefined}
              controls
              className="w-full h-full rounded-b-lg object-contain"
              playsInline
              autoPlay
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
