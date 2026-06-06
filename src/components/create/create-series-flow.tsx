"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  NICHES,
  LANGUAGES,
  DEEPGRAM_VOICES,
  PHONELY_VOICES,
  BACKGROUND_MUSIC,
  VIDEO_STYLES,
  CAPTION_STYLES,
  PLATFORMS,
  DURATION_OPTIONS,
  STEPS,
} from "@/lib/constants";
import { cn, localToUtc, utcToLocal } from "@/lib/utils";
import { ChevronLeft, Play, Check, Pause } from "lucide-react";
import {
  FlowIcon,
  NICHE_ICON_MAP,
  VIDEO_STYLE_ICON_MAP,
  MUSIC_ICON_MAP,
  PLATFORM_ICON_MAP,
} from "@/components/create/create-icons";

type FormState = {
  niche: string;
  customNiche: string;
  nicheTab: "available" | "custom";
  language: string;
  voiceId: string;
  voiceModel: string;
  backgroundMusic: string[];
  videoStyle: string;
  captionStyle: string;
  name: string;
  duration: string;
  platforms: string[];
  publishTime: string;
};

const initial: FormState = {
  niche: "",
  customNiche: "",
  nicheTab: "available",
  language: "en",
  voiceId: DEEPGRAM_VOICES[0].id,
  voiceModel: "deepgram",
  backgroundMusic: [],
  videoStyle: "",
  captionStyle: "highlight",
  name: "",
  duration: "30-40",
  platforms: [],
  publishTime: "09:00",
};

const cardBase =
  "transition-colors text-zinc-900 border-zinc-200 bg-white hover:border-violet-300 hover:bg-violet-50/50";
const cardSelected = "border-violet-600 bg-violet-50 text-zinc-900 ring-1 ring-violet-200";

export function CreateSeriesFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>(initial);
  const [loadingEdit, setLoadingEdit] = useState(!!editId);

  useEffect(() => {
    if (!editId) return;
    fetch(`/api/series/${editId}`)
      .then((r) => r.json())
      .then((s) => {
        if (s.error) return;
        const isCustom = s.niche === "custom";
        setForm({
          niche: isCustom ? "" : s.niche,
          customNiche: s.custom_niche ?? "",
          nicheTab: isCustom ? "custom" : "available",
          language: s.language,
          voiceId: s.voice_id,
          voiceModel: s.voice_model,
          backgroundMusic: s.background_music ?? [],
          videoStyle: s.video_style,
          captionStyle: s.caption_style,
          name: s.name,
          duration: s.duration,
          platforms: s.platforms ?? [],
          publishTime: utcToLocal(s.publish_time),
        });
      })
      .finally(() => setLoadingEdit(false));
  }, [editId]);

  const progress = ((step + 1) / STEPS.length) * 100;
  const lang = LANGUAGES.find((l) => l.code === form.language);
  const voices =
    lang?.model === "phonely" ? PHONELY_VOICES : DEEPGRAM_VOICES;

  const update = (patch: Partial<FormState>) =>
    setForm((f) => ({ ...f, ...patch }));

  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [audioObj, setAudioObj] = useState<HTMLAudioElement | null>(null);
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [musicAudioObj, setMusicAudioObj] = useState<HTMLAudioElement | null>(null);

  // Clean up audio and SpeechSynthesis on unmount or step change
  useEffect(() => {
    return () => {
      if (audioObj) {
        audioObj.pause();
      }
      if (musicAudioObj) {
        musicAudioObj.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioObj, musicAudioObj]);

  // Reset playing states when step changes
  useEffect(() => {
    if (audioObj) {
      audioObj.pause();
      setAudioObj(null);
    }
    if (musicAudioObj) {
      musicAudioObj.pause();
      setMusicAudioObj(null);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingVoiceId(null);
    setPlayingMusicId(null);
  }, [step]);

  const togglePlayVoice = (v: typeof voices[0], e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the voice card

    if (playingVoiceId === v.id) {
      if (audioObj) {
        audioObj.pause();
        setAudioObj(null);
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setPlayingVoiceId(null);
      return;
    }

    if (audioObj) {
      audioObj.pause();
      setAudioObj(null);
    }
    if (musicAudioObj) {
      musicAudioObj.pause();
      setMusicAudioObj(null);
      setPlayingMusicId(null);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const previewUrl = `/api/voices/preview?voiceId=${v.id}&voiceModel=${v.model}&language=${form.language}`;
    const audio = new Audio(previewUrl);
    setAudioObj(audio);
    setPlayingVoiceId(v.id);

    audio.addEventListener("error", () => {
      playSpeechSynthesisFallback(v);
    });

    audio.play().catch(() => {
      playSpeechSynthesisFallback(v);
    });

    audio.onended = () => {
      setPlayingVoiceId(null);
      setAudioObj(null);
    };
  };

  const playSpeechSynthesisFallback = (v: typeof voices[0]) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const isHindi = form.language === "hi" || v.id.startsWith("hi-");
      const voiceName = v.id === "hi-female-1" ? "प्रिया" : v.id === "hi-male-1" ? "अर्जुन" : v.name;
      const text = isHindi
        ? `नमस्ते! यह ${voiceName} की आवाज़ का एक पूर्वावलोकन है।`
        : `Hello! This is a preview of the ${v.name} voice.`;
      
      const voicesList = window.speechSynthesis.getVoices();
      const langCode = form.language.split("-")[0]; // e.g. "en" or "hi"
      
      // We vary the pitch and rate for different voices so they sound unique!
      const VOICE_PRESETS: Record<string, { pitch: number; rate: number; gender: "male" | "female" }> = {
        "aura-asteria-en": { pitch: 1.25, rate: 1.05, gender: "female" },
        "aura-orion-en": { pitch: 0.85, rate: 0.95, gender: "male" },
        "aura-luna-en": { pitch: 1.05, rate: 1.0, gender: "female" },
        "hi-female-1": { pitch: 1.15, rate: 1.0, gender: "female" },
        "hi-male-1": { pitch: 0.9, rate: 0.95, gender: "male" },
      };
      
      const preset = VOICE_PRESETS[v.id] || { pitch: 1.0, rate: 1.0, gender: v.gender.toLowerCase() as "male" | "female" };
      
      const findMatchedVoice = (list: SpeechSynthesisVoice[]) => {
        const isFemale = preset.gender === "female";
        const matchesName = list.find((bv) => {
          if (!bv.lang.toLowerCase().startsWith(langCode.toLowerCase())) return false;
          const name = bv.name.toLowerCase();
          if (isFemale) {
            return (
              name.includes("zira") || 
              name.includes("susan") || 
              name.includes("hazel") || 
              name.includes("helen") || 
              name.includes("female") || 
              name.includes("natural") ||
              name.includes("google us english") ||
              name.includes("priya") ||
              name.includes("swara") ||
              name.includes("kalpana")
            );
          } else {
            return (
              name.includes("david") || 
              name.includes("mark") || 
              name.includes("george") || 
              name.includes("male") || 
              name.includes("ravi") ||
              name.includes("arjun") ||
              name.includes("hemant") ||
              name.includes("hari")
            );
          }
        });

        if (matchesName) return matchesName;

        const langVoices = list.filter((bv) => bv.lang.toLowerCase().startsWith(langCode.toLowerCase()));
        if (langVoices.length === 0) return undefined;

        if (isFemale) {
          return langVoices.find((bv) => {
            const name = bv.name.toLowerCase();
            return !name.includes("david") && !name.includes("mark") && !name.includes("male") && !name.includes("hemant") && !name.includes("ravi");
          }) || langVoices[0];
        } else {
          return langVoices.find((bv) => {
            const name = bv.name.toLowerCase();
            return !name.includes("zira") && !name.includes("susan") && !name.includes("female") && !name.includes("kalpana") && !name.includes("swara") && !name.includes("priya");
          }) || langVoices[0];
        }
      };

      const speak = (voiceToUse?: SpeechSynthesisVoice) => {
        const utterance = new SpeechSynthesisUtterance(text);
        if (voiceToUse) {
          utterance.voice = voiceToUse;
        }
        
        utterance.lang = form.language === "hi" ? "hi-IN" : form.language;
        
        let pitch = preset.pitch;
        let rate = preset.rate;
        
        if (v.id === "hi-male-1") {
          const isFemaleVoice = voiceToUse && (
            voiceToUse.name.toLowerCase().includes("female") || 
            voiceToUse.name.toLowerCase().includes("kalpana") || 
            voiceToUse.name.toLowerCase().includes("swara") || 
            voiceToUse.name.toLowerCase().includes("zira") ||
            voiceToUse.name.toLowerCase().includes("susan") ||
            voiceToUse.name.toLowerCase().includes("google हिन्दी") ||
            voiceToUse.name.toLowerCase().includes("google hindi")
          );
          if (isFemaleVoice || !voiceToUse) {
            pitch = 0.55;
            rate = 0.85;
          }
        }
        
        utterance.pitch = pitch;
        utterance.rate = rate;
        
        utterance.onend = () => {
          setPlayingVoiceId(null);
        };
        utterance.onerror = () => {
          setPlayingVoiceId(null);
        };
        
        window.speechSynthesis.speak(utterance);
      };

      let matchedVoice = findMatchedVoice(voicesList);

      if (voicesList.length === 0) {
        const handleVoicesChanged = () => {
          const updatedVoices = window.speechSynthesis.getVoices();
          const matched = findMatchedVoice(updatedVoices);
          speak(matched);
          window.speechSynthesis.onvoiceschanged = null;
        };
        window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
        setTimeout(() => {
          if (window.speechSynthesis.onvoiceschanged === handleVoicesChanged) {
            window.speechSynthesis.onvoiceschanged = null;
            speak(undefined);
          }
        }, 1000);
      } else {
        speak(matchedVoice);
      }
    } else {
      setPlayingVoiceId(null);
      toast.error("Audio preview not available");
    }
  };

  const togglePlayMusic = (m: typeof BACKGROUND_MUSIC[0], e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the music card

    if (playingMusicId === m.id) {
      if (musicAudioObj) {
        musicAudioObj.pause();
        setMusicAudioObj(null);
      }
      setPlayingMusicId(null);
      return;
    }

    if (musicAudioObj) {
      musicAudioObj.pause();
      setMusicAudioObj(null);
    }
    // Stop voice preview
    if (audioObj) {
      audioObj.pause();
      setAudioObj(null);
      setPlayingVoiceId(null);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setPlayingVoiceId(null);
    }

    const audio = new Audio(m.url);
    audio.volume = 0.4;
    setMusicAudioObj(audio);
    setPlayingMusicId(m.id);

    audio.play().catch((err) => {
      console.error("Music preview failed:", err);
      toast.error("Failed to play music preview");
      setPlayingMusicId(null);
      setMusicAudioObj(null);
    });

    audio.onended = () => {
      setPlayingMusicId(null);
      setMusicAudioObj(null);
    };
  };

  const canContinue = () => {
    if (step === 0)
      return form.nicheTab === "custom"
        ? form.customNiche.trim().length > 0
        : form.niche.length > 0;
    if (step === 1) return form.voiceId.length > 0;
    if (step === 3) return form.videoStyle.length > 0;
    if (step === 4) return form.captionStyle.length > 0;
    if (step === 5)
      return (
        form.name.trim().length > 0 &&
        form.platforms.length > 0 &&
        form.publishTime.length > 0
      );
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const body = {
        name: form.name,
        niche: form.nicheTab === "custom" ? "custom" : form.niche,
        customNiche: form.nicheTab === "custom" ? form.customNiche : undefined,
        language: form.language,
        voiceId: form.voiceId,
        voiceModel: form.voiceModel,
        backgroundMusic: form.backgroundMusic,
        videoStyle: form.videoStyle,
        captionStyle: form.captionStyle,
        duration: form.duration,
        platforms: form.platforms,
        publishTime: localToUtc(form.publishTime),
      };

      const url = editId ? `/api/series/${editId}` : "/api/series";
      const method = editId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        if (err.code === "PLAN_LIMIT") {
          toast.error(err.error, {
            action: {
              label: "Upgrade",
              onClick: () => router.push("/dashboard/billing"),
            },
          });
          return;
        }
        throw new Error(err.error || "Failed to save series");
      }

      toast.success(editId ? "Series updated" : "Series scheduled");
      router.push("/dashboard");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const onContinue = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else handleSubmit();
  };

  if (loadingEdit) {
    return (
      <p className="py-12 text-center text-zinc-600">Loading series...</p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl text-zinc-900">
      <div className="mb-8">
        <div className="mb-2 flex justify-between gap-1 text-sm">
          {STEPS.map((label, i) => (
            <span
              key={label}
              className={cn(
                "font-medium",
                i <= step ? "text-violet-700" : "text-zinc-500"
              )}
            >
              {label}
            </span>
          ))}
        </div>
        <Progress value={progress} />
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">
            Choose your niche
          </h2>
          <div className="flex gap-2">
            {(["available", "custom"] as const).map((tab) => (
              <Button
                key={tab}
                variant={form.nicheTab === tab ? "default" : "outline"}
                onClick={() => update({ nicheTab: tab })}
              >
                {tab === "available" ? "Available" : "Custom"}
              </Button>
            ))}
          </div>
          {form.nicheTab === "available" ? (
            <div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
              {NICHES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => update({ niche: n.id })}
                  className={cn(
                    "flex flex-col items-center gap-3 rounded-xl border p-4 text-center",
                    cardBase,
                    form.niche === n.id && cardSelected
                  )}
                >
                  <span
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-lg",
                      form.niche === n.id
                        ? "bg-violet-600 text-white"
                        : "bg-zinc-100 text-violet-700"
                    )}
                  >
                    <FlowIcon
                      name={n.icon}
                      map={NICHE_ICON_MAP}
                      className="h-5 w-5"
                    />
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">
                    {n.label}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <textarea
              className="min-h-32 w-full rounded-md border border-zinc-300 bg-white p-3 text-zinc-900 placeholder:text-zinc-400"
              placeholder="Describe your video niche..."
              value={form.customNiche}
              onChange={(e) => update({ customNiche: e.target.value })}
            />
          )}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">
            Language & voice
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  const model = l.model;
                  const v =
                    model === "phonely" ? PHONELY_VOICES[0] : DEEPGRAM_VOICES[0];
                  update({
                    language: l.code,
                    voiceModel: model,
                    voiceId: v.id,
                  });
                }}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3 text-left",
                  cardBase,
                  form.language === l.code && cardSelected
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                    form.language === l.code
                      ? "bg-violet-600 text-white"
                      : "bg-zinc-100 text-violet-700"
                  )}
                >
                  {l.locale}
                </span>
                <span className="font-medium text-zinc-900">{l.name}</span>
              </button>
            ))}
          </div>
          <div className="grid max-h-64 gap-2 overflow-y-auto">
            {voices.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() =>
                  update({ voiceId: v.id, voiceModel: v.model })
                }
                className={cn(
                  "flex items-center justify-between rounded-lg border p-3 text-left",
                  cardBase,
                  form.voiceId === v.id && cardSelected
                )}
              >
                <div>
                  <p className="font-semibold text-zinc-900">{v.name}</p>
                  <p className="text-xs text-zinc-600">
                    {v.gender} · {v.model}
                  </p>
                </div>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => togglePlayVoice(v, e)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      togglePlayVoice(v, e as any);
                    }
                  }}
                  className="rounded-full p-2 hover:bg-violet-100/80 transition-colors cursor-pointer"
                >
                  {playingVoiceId === v.id ? (
                    <Pause className="h-4 w-4 shrink-0 text-violet-600" />
                  ) : (
                    <Play className="h-4 w-4 shrink-0 text-violet-600" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">
            Background music (optional)
          </h2>
          <p className="text-sm text-zinc-600">Select one or more tracks</p>
          <div className="space-y-2">
            {BACKGROUND_MUSIC.map((m) => {
              const selected = form.backgroundMusic.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const next = selected
                      ? form.backgroundMusic.filter((id) => id !== m.id)
                      : [...form.backgroundMusic, m.id];
                    update({ backgroundMusic: next });
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg border p-4 text-left",
                    cardBase,
                    selected && cardSelected
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg",
                        selected
                          ? "bg-violet-600 text-white"
                          : "bg-zinc-100 text-violet-700"
                      )}
                    >
                      <FlowIcon
                        name={m.icon}
                        map={MUSIC_ICON_MAP}
                        className="h-4 w-4"
                      />
                    </span>
                    <span className="font-medium text-zinc-900">{m.name}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => togglePlayMusic(m, e)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          togglePlayMusic(m, e as any);
                        }
                      }}
                      className="rounded-full p-2 hover:bg-violet-100/80 transition-colors cursor-pointer"
                    >
                      {playingMusicId === m.id ? (
                        <Pause className="h-4 w-4 shrink-0 text-violet-600" />
                      ) : (
                        <Play className="h-4 w-4 shrink-0 text-violet-600" />
                      )}
                    </span>
                    {selected && (
                      <Check className="h-5 w-5 shrink-0 text-violet-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">Video style</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {VIDEO_STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => update({ videoStyle: s.id })}
                className={cn(
                  "flex h-44 w-32 shrink-0 flex-col items-center justify-center gap-3 rounded-xl border-2 p-4",
                  cardBase,
                  form.videoStyle === s.id && cardSelected
                )}
              >
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    form.videoStyle === s.id
                      ? "bg-violet-600 text-white"
                      : "bg-violet-100 text-violet-700"
                  )}
                >
                  <FlowIcon
                    name={s.icon}
                    map={VIDEO_STYLE_ICON_MAP}
                    className="h-6 w-6"
                  />
                </span>
                <span className="text-center text-sm font-semibold text-zinc-900">
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">Caption style</h2>
          <p className="text-sm text-zinc-600">
            Preview shows how captions appear on your video
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CAPTION_STYLES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => update({ captionStyle: c.id })}
                className={cn(
                  "rounded-xl border p-4 text-left",
                  cardBase,
                  form.captionStyle === c.id && cardSelected
                )}
              >
                <div className="mb-3 flex min-h-[72px] items-center justify-center rounded-lg bg-zinc-900 px-3">
                  <p className={cn("text-center", c.previewClassName)}>
                    Sample Text
                  </p>
                </div>
                <p className="text-sm font-semibold text-zinc-900">{c.label}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-zinc-900">
            Series details
          </h2>
          <div>
            <Label>Series name</Label>
            <Input
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="My daily shorts"
              className="mt-1"
            />
          </div>
          <div>
            <Label>Video duration</Label>
            <select
              className="mt-1 flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-zinc-900"
              value={form.duration}
              onChange={(e) => update({ duration: e.target.value })}
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Publish time</Label>
            <Input
              type="time"
              value={form.publishTime}
              onChange={(e) => update({ publishTime: e.target.value })}
              className="mt-1"
            />
            <p className="mt-1 text-xs text-zinc-600">
              Video generates 2–3 hours before publish time
            </p>
          </div>
          <div>
            <Label>Platforms</Label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {PLATFORMS.map((p) => {
                const selected = form.platforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? form.platforms.filter((x) => x !== p.id)
                        : [...form.platforms, p.id];
                      update({ platforms: next });
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border p-3 text-left",
                      cardBase,
                      selected && cardSelected
                    )}
                  >
                    <FlowIcon
                      name={p.icon}
                      map={PLATFORM_ICON_MAP}
                      className={cn(
                        "h-5 w-5 shrink-0",
                        selected ? "text-violet-700" : "text-zinc-500"
                      )}
                    />
                    <span className="text-sm font-medium text-zinc-900">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <Button
          variant="outline"
          onClick={() => (step > 0 ? setStep((s) => s - 1) : router.back())}
          disabled={loading}
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          {step === 0 ? "Cancel" : "Back"}
        </Button>
        <Button onClick={onContinue} disabled={!canContinue() || loading}>
          {loading
            ? "Saving..."
            : step === STEPS.length - 1
              ? "Schedule series"
              : "Continue"}
        </Button>
      </div>
    </div>
  );
}
