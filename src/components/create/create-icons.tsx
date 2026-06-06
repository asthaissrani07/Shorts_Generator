import {
  Ghost,
  TrendingUp,
  Landmark,
  Cpu,
  Wallet,
  HeartPulse,
  Gamepad2,
  ChefHat,
  Languages,
  Clapperboard,
  Palette,
  Camera,
  Sparkles,
  Minimize2,
  Zap,
  Wind,
  Film,
  Tv,
  Share2,
  Music2,
  Mail,
  type LucideIcon,
} from "lucide-react";

export const NICHE_ICON_MAP: Record<string, LucideIcon> = {
  ghost: Ghost,
  "trending-up": TrendingUp,
  landmark: Landmark,
  cpu: Cpu,
  wallet: Wallet,
  "heart-pulse": HeartPulse,
  "gamepad-2": Gamepad2,
  "chef-hat": ChefHat,
};

export const VIDEO_STYLE_ICON_MAP: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  palette: Palette,
  camera: Camera,
  sparkles: Sparkles,
  "minimize-2": Minimize2,
};

export const MUSIC_ICON_MAP: Record<string, LucideIcon> = {
  zap: Zap,
  wind: Wind,
  film: Film,
};

export const PLATFORM_ICON_MAP: Record<string, LucideIcon> = {
  youtube: Tv,
  instagram: Share2,
  "music-2": Music2,
  mail: Mail,
};

export function FlowIcon({
  name,
  map,
  className = "h-6 w-6",
}: {
  name: string;
  map: Record<string, LucideIcon>;
  className?: string;
}) {
  const Icon = map[name] ?? Languages;
  return <Icon className={className} aria-hidden />;
}
