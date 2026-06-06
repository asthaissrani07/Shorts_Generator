import type { CaptionWord } from "./types";

export async function generateCaptions(
  audioUrl: string
): Promise<CaptionWord[]> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey || !audioUrl) {
    return getDemoCaptions();
  }

  const res = await fetch(
    "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true",
    {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: audioUrl }),
    }
  );

  if (!res.ok) {
    console.error("Deepgram captions failed:", await res.text());
    return getDemoCaptions();
  }

  const result = await res.json();
  const words: CaptionWord[] = [];
  const alt = result.results?.channels?.[0]?.alternatives?.[0];
  if (alt?.words) {
    for (const w of alt.words) {
      words.push({
        word: w.word,
        start: w.start,
        end: w.end,
      });
    }
  }
  return words.length ? words : getDemoCaptions();
}

function getDemoCaptions(): CaptionWord[] {
  const demo = "Discover amazing stories in every short video you create";
  return demo.split(" ").map((word, i) => ({
    word,
    start: i * 0.4,
    end: (i + 1) * 0.4,
  }));
}
