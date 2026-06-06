export type SeriesStatus = "active" | "paused" | "pending";

export interface Series {
  id: string;
  user_id: string;
  name: string;
  niche: string;
  custom_niche?: string | null;
  language: string;
  voice_id: string;
  voice_model: string;
  background_music: string[];
  video_style: string;
  caption_style: string;
  duration: string;
  platforms: string[];
  publish_time: string;
  status: SeriesStatus;
  created_at: string;
  updated_at?: string;
}

export type VideoStatus =
  | "generating"
  | "rendering"
  | "completed"
  | "failed"
  | "scheduled"
  | "published";

export interface VideoScene {
  sceneId: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  duration?: number;
}

export interface VideoScript {
  title: string;
  scenes: VideoScene[];
}

export interface CaptionWord {
  word: string;
  start: number;
  end: number;
}

export interface Video {
  id: string;
  series_id: string;
  user_id: string;
  title: string;
  status: VideoStatus;
  script?: VideoScript | null;
  voice_url?: string | null;
  captions?: CaptionWord[] | null;
  images?: { sceneId: number; url: string }[] | null;
  video_url?: string | null;
  thumbnail_url?: string | null;
  error_message?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface SocialConnection {
  id: string;
  user_id: string;
  platform: "youtube" | "instagram" | "tiktok";
  account_name?: string | null;
  access_token?: string | null;
  refresh_token?: string | null;
  connected: boolean;
  created_at: string;
}

export interface CreateSeriesPayload {
  name: string;
  niche: string;
  customNiche?: string;
  language: string;
  voiceId: string;
  voiceModel: string;
  backgroundMusic: string[];
  videoStyle: string;
  captionStyle: string;
  duration: string;
  platforms: string[];
  publishTime: string;
}
