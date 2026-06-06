export const NICHES = [
  { id: "scary", label: "Scary Stories", icon: "ghost" },
  { id: "motivational", label: "Motivational", icon: "trending-up" },
  { id: "history", label: "Historical Stories", icon: "landmark" },
  { id: "tech", label: "Tech Facts", icon: "cpu" },
  { id: "finance", label: "Finance Tips", icon: "wallet" },
  { id: "health", label: "Health & Wellness", icon: "heart-pulse" },
  { id: "gaming", label: "Gaming", icon: "gamepad-2" },
  { id: "food", label: "Food & Recipes", icon: "chef-hat" },
] as const;

export const LANGUAGES = [
  { code: "en", name: "English", locale: "US", model: "deepgram" as const },
  { code: "hi", name: "Hindi", locale: "IN", model: "phonely" as const },
];

export const DEEPGRAM_VOICES = [
  {
    id: "aura-asteria-en",
    name: "Asteria",
    gender: "Female",
    model: "deepgram",
    preview: "/voices/deepgram-asteria.mp3",
  },
  {
    id: "aura-orion-en",
    name: "Orion",
    gender: "Male",
    model: "deepgram",
    preview: "/voices/deepgram-orion.mp3",
  },
  {
    id: "aura-luna-en",
    name: "Luna",
    gender: "Female",
    model: "deepgram",
    preview: "/voices/deepgram-luna.mp3",
  },
];

export const PHONELY_VOICES = [
  {
    id: "hi-female-1",
    name: "Priya",
    gender: "Female",
    model: "phonely",
    preview: "/voices/phonely-hi-female.mp3",
  },
  {
    id: "hi-male-1",
    name: "Arjun",
    gender: "Male",
    model: "phonely",
    preview: "/voices/phonely-hi-male.mp3",
  },
];

export const BACKGROUND_MUSIC = [
  {
    id: "upbeat",
    name: "Upbeat Energy",
    icon: "zap",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "calm",
    name: "Calm Ambient",
    icon: "wind",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "cinematic",
    name: "Cinematic",
    icon: "film",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
];

export const VIDEO_STYLES = [
  { id: "cinematic", label: "Cinematic", icon: "clapperboard" },
  { id: "cartoon", label: "Cartoon", icon: "palette" },
  { id: "realistic", label: "Realistic", icon: "camera" },
  { id: "anime", label: "Anime", icon: "sparkles" },
  { id: "minimal", label: "Minimal", icon: "minimize-2" },
];

export const CAPTION_STYLES = [
  {
    id: "classic",
    label: "Classic",
    previewClassName: "text-white text-xl font-bold",
  },
  {
    id: "highlight",
    label: "Word Highlight",
    previewClassName: "text-yellow-400 text-2xl font-black",
  },
  {
    id: "neon",
    label: "Neon",
    previewClassName: "text-cyan-400 text-xl font-bold",
  },
  {
    id: "minimal",
    label: "Minimal",
    previewClassName: "text-zinc-200 text-lg font-medium",
  },
  {
    id: "bold",
    label: "Bold Pop",
    previewClassName: "text-red-500 text-2xl font-black",
  },
  {
    id: "gradient",
    label: "Gradient",
    previewClassName: "text-white text-xl font-bold",
  },
];

export const PLATFORMS = [
  { id: "youtube", label: "YouTube Shorts", icon: "youtube" },
  { id: "instagram", label: "Instagram Reels", icon: "instagram" },
  { id: "tiktok", label: "TikTok", icon: "music-2" },
  { id: "email", label: "Email", icon: "mail" },
];

export const DURATION_OPTIONS = [
  { value: "30-40", label: "30–40 seconds" },
  { value: "60-70", label: "60–70 seconds" },
];

export const STEPS = [
  "Niche",
  "Voice",
  "Music",
  "Style",
  "Captions",
  "Schedule",
];
