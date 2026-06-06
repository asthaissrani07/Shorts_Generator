import { NextResponse } from "next/server";
import { generateVoiceover } from "@/lib/tts";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const voiceId = url.searchParams.get("voiceId");
  const voiceModel = url.searchParams.get("voiceModel");
  const language = url.searchParams.get("language") || "en";

  if (!voiceId || !voiceModel) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  const isHindi = language === "hi" || language.startsWith("hi-") || voiceId.startsWith("hi-");
  const voiceName = voiceId === "hi-female-1" ? "प्रिया" : voiceId === "hi-male-1" ? "अर्जुन" : (voiceId.split("-")[1] || voiceId);
  const previewText = isHindi
    ? `नमस्ते! यह ${voiceName} की आवाज़ का एक पूर्वावलोकन है।`
    : `Hello! This is a preview of the ${voiceId.split("-")[1] || voiceId} voice.`;
  const mockScript = {
    title: "Preview",
    scenes: [{ sceneId: 1, text: previewText, imagePrompt: "" }],
  };

  try {
    const { buffer } = await generateVoiceover({
      script: mockScript,
      voiceId,
      voiceModel,
      language,
    });

    if (buffer && buffer.length > 0) {
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
  } catch (error) {
    console.error("Voice preview generation failed:", error);
  }

  // Return 404 so frontend fallback takes over
  return new NextResponse(null, { status: 404 });
}
