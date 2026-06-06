import type { VideoScript } from "./types";

export async function generateVoiceover(params: {
  script: VideoScript;
  voiceId: string;
  voiceModel: string;
  language: string;
}): Promise<{ url: string; buffer?: Buffer }> {
  const fullText = params.script.scenes.map((s) => s.text).join(" ");

  if (params.voiceModel === "phonely") {
    return generatePhonelyTTS(fullText, params.voiceId, params.language);
  }
  return generateDeepgramTTS(fullText, params.voiceId);
}

async function generateDeepgramTTS(
  text: string,
  voiceId: string
): Promise<{ url: string; buffer: Buffer }> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    return { url: "", buffer: Buffer.from("") };
  }

  const model = voiceId.startsWith("aura-") ? voiceId : "aura-asteria-en";
  try {
    const res = await fetch(
      `https://api.deepgram.com/v1/speak?model=${model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      }
    );

    if (!res.ok) {
      throw new Error(`Deepgram TTS failed: ${await res.text()}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    return { url: "", buffer };
  } catch (err) {
    console.warn("[deepgram] TTS failed. Returning empty buffer fallback. Error:", err);
    return { url: "", buffer: Buffer.from("") };
  }
}

async function generatePhonelyTTS(
  text: string,
  voiceId: string,
  language: string
): Promise<{ url: string; buffer: Buffer }> {
  const apiKey = process.env.PHONELY_API_KEY;
  if (!apiKey) {
    return { url: "", buffer: Buffer.from("") };
  }

  try {
    const res = await fetch("https://api.phonely.ai/v1/tts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voice_id: voiceId,
        language_code: language,
      }),
    });

    if (!res.ok) {
      throw new Error(`Phonely TTS failed: ${await res.text()}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    return { url: "", buffer };
  } catch (err) {
    console.warn("[phonely] TTS failed. Returning empty buffer fallback. Error:", err);
    return { url: "", buffer: Buffer.from("") };
  }
}

export async function uploadVoiceToSupabase(
  buffer: Buffer,
  userId: string,
  videoId: string
): Promise<string> {
  const { createAdminClient } = await import("./supabase");
  const supabase = createAdminClient();
  const path = `${userId}/${videoId}/voiceover.mp3`;

  const { error } = await supabase.storage
    .from("voiceover")
    .upload(path, buffer, {
      contentType: "audio/mpeg",
      upsert: true,
    });

  if (error) throw error;

  const { data } = supabase.storage.from("voiceover").getPublicUrl(path);
  return data.publicUrl;
}
