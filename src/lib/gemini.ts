import { GoogleGenerativeAI } from "@google/generative-ai";
import type { VideoScript } from "./types";

const modelName =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

const LANGUAGE_NAMES: Record<string, string> = {
  "en": "English",
  "en-US": "English",
  "en-GB": "English",
  "hi": "Hindi",
  "es": "Spanish",
  "fr": "French",
  "ta": "Tamil",
};

const FALLBACK_TEMPLATES: Record<string, {
  hooks: string[];
  midPoints: string[];
  conclusions: string[];
}> = {
  hi: {
    hooks: [
      `क्या आपने कभी {topic} के पीछे के छिपे सच के बारे में सोचा है?`,
      `यहाँ {topic} के बारे में एक ऐसा तथ्य है जो शायद आप नहीं जानते होंगे!`,
      `यही कारण है कि {topic} चुपचाप हमारे आसपास सब कुछ बदल रहा है।`,
      `लगता है आप {topic} के बारे में सब कुछ जानते हैं? फिर से सोचें।`
    ],
    midPoints: [
      `यह सब तब शुरू हुआ जब शोधकर्ताओं ने कुछ पूरी तरह से अप्रत्याशित खोजा।`,
      `जैसा कि अधिकांश लोग सोचते हैं, इसके विपरीत इसका एक गुप्त पहलू है जिस पर शायद ही कभी चर्चा की जाती है।`,
      `वास्तव में, आप जितना गहरा जाएंगे, विवरण उतना ही आकर्षक होता जाएगा।`,
      `लेकिन यह तो सिर्फ आधी कहानी है। असली रहस्य इसके काम करने के तरीके में है।`,
      `आश्चर्यजनक रूप से, इस सरल अवधारणा ने बड़े बदलावों का मार्ग प्रशस्त किया है।`
    ],
    conclusions: [
      `इस पर आपके क्या विचार हैं? मुझे कमेंट में बताएं!`,
      `अधिक जानकारी के लिए लाइक और सब्सक्राइब करना न भूलें!`,
      `क्या आप खुद इसका अनुभव करना चाहेंगे? नीचे कमेंट में बताएं।`,
      `जिज्ञासु बने रहें, और मिलते हैं अगले वीडियो में!`
    ]
  },
  es: {
    hooks: [
      `¿Alguna vez te has preguntado la verdad oculta detrás de {topic}?`,
      `¡Aquí hay un dato sorprendente sobre {topic} que probablemente no sabías!`,
      `Esta es la razón por la que {topic} está cambiando silenciosamente todo a nuestro alrededor.`,
      `¿Crees que sabes todo sobre {topic}? Piénsalo otra vez.`
    ],
    midPoints: [
      `Todo comenzó cuando los investigadores descubrieron algo completamente inesperado.`,
      `A diferencia de lo que la mayoría de la gente piensa, hay un lado secreto de esto que rara vez se discute.`,
      `De hecho, cuanto más profundo vas, más fascinantes se vuelven los detalles.`,
      `Pero esa es solo la mitad de la historia. El verdadero misterio radica en cómo funciona.`,
      `Sorprendentemente, este simple concepto ha allanado el camino para avances masivos.`
    ],
    conclusions: [
      `¿Cuáles son tus pensamientos sobre esto? ¡Déjamelo saber en los comentarios!`,
      `¡Asegúrate de darle me gusta y suscribirte para más contenido!`,
      `¿Te gustaría experimentar esto por ti mismo? Cuéntame abajo.`,
      `¡Mantente curioso y nos vemos en el próximo video!`
    ]
  },
  fr: {
    hooks: [
      `Vous êtes-vous déjà demandé la vérité cachée derrière {topic} ?`,
      `Voici un fait incroyable sur {topic} que vous ne connaissiez probablement pas !`,
      `C'est pourquoi {topic} change discrètement tout autour de nous.`,
      `Vous pensez tout savoir sur {topic} ? Détrompez-vous.`
    ],
    midPoints: [
      `Tout a commencé lorsque des chercheurs ont découvert quelque chose de totalement inattendu.`,
      `Contrairement à ce que la plupart des gens pensent, il y a un côté secret qui est rarement évoqué.`,
      `En fait, plus on creuse, plus les détails deviennent fascinants.`,
      `Mais ce n'est que la moitié de l'histoire. Le vrai mystère réside dans son fonctionnement.`,
      `Étonnamment, ce concept simple a ouvert la voie à des avancées majeures.`
    ],
    conclusions: [
      `Qu'en pensez-vous ? Dites-le-moi dans les commentaires !`,
      `N'oubliez pas d'aimer et de vous abonner pour plus de découvertes !`,
      `Aimeriez-vous en faire l'expérience vous-même ? Dites-le-moi ci-dessous.`,
      `Restez curieux, et à bientôt dans la prochaine vidéo !`
    ]
  },
  ta: {
    hooks: [
      `{topic} பின்னணியில் உள்ள மறைக்கப்பட்ட உண்மையை நீங்கள் எப்போதாவது யோசித்திருக்கிறீர்களா?`,
      `{topic} பற்றி உங்களுக்குத் தெரியாத ஒரு ஆச்சரியமான தகவல் இதோ!`,
      `இதனால்தான் {topic} அமைதியாக நம்மைச் சுற்றியுள்ள அனைத்தையும் மாற்றுகிறது.`,
      `{topic} பற்றி உங்களுக்கு எல்லாம் தெரியும் என்று நினைக்கிறீர்களா? மீண்டும் யோசியுங்கள்.`
    ],
    midPoints: [
      `ஆராய்ச்சியாளர்கள் எதிர்பாராத ஒன்றை கண்டுபிடித்தபோதுதான் இது தொடங்கியது.`,
      `பெரும்பாலான மக்கள் நினைப்பதற்கு மாறாக, இதைப் பற்றி அரிதாகவே விவாதிக்கப்படும் ஒரு ரகசியப் பக்கம் உள்ளது.`,
      `உண்மையில், நீங்கள் எவ்வளவு ஆழமாகச் செல்கிறீர்களோ, அவ்வளவு சுவாரஸ்யமான விவரங்கள் தெரியவரும்.`,
      `ஆனால் அது கதையின் பாதிதான். உண்மையான ரகசியம் அது எவ்வாறு செயல்படுகிறது என்பதில் உள்ளது.`,
      `ஆச்சரியப்படும் விதமாக, இந்த எளிய கருத்து பெரிய முன்னேற்றங்களுக்கு வழிவகுத்துள்ளது.`
    ],
    conclusions: [
      `இதைப் பற்றிய உங்கள் கருத்துக்கள் என்ன? கருத்துகளில் எனக்குத் தெரியப்படுத்துங்கள்!`,
      `மேலும் பல தகவல்களுக்கு லைக் மற்றும் சப்ஸ்கிரைப் செய்ய மறக்காதீர்கள்!`,
      `இதை நீங்களே அனுபவிக்க விரும்புகிறீர்களா? கீழே கருத்துகளில் கூறவும்.`,
      `ஆர்வத்துடன் இருங்கள், அடுத்த வீடியோவில் சந்திப்போம்!`
    ]
  },
  en: {
    hooks: [
      `Have you ever wondered about the hidden truth behind {topic}?`,
      `Here is a mind-blowing fact about {topic} that you probably didn't know!`,
      `This is why {topic} is quietly changing everything around us.`,
      `Think you know everything about {topic}? Think again.`
    ],
    midPoints: [
      `It all started when researchers discovered something completely unexpected.`,
      `Unlike what most people think, there is a secret side to this that rarely gets discussed.`,
      `In fact, the deeper you go, the more fascinating the details become.`,
      `But that is only half the story. The real mystery lies in how it works.`,
      `Surprisingly, this simple concept has paved the way for massive breakthroughs.`
    ],
    conclusions: [
      `What are your thoughts on this? Let me know in the comments!`,
      `Make sure to like and subscribe for more amazing insights!`,
      `Would you want to experience this yourself? Let me know below.`,
      `Stay curious, and see you in the next video!`
    ]
  }
};

export async function generateVideoScript(params: {
  niche: string;
  customNiche?: string;
  duration: string;
  videoStyle: string;
  language?: string;
}): Promise<VideoScript> {
  const apiKey = process.env.GEMINI_API_KEY;
  const topic = params.customNiche || params.niche;
  const sceneCount = params.duration === "60-70" ? 6 : 5;
  const langName = LANGUAGE_NAMES[params.language || "en-US"] || "English";

  if (!apiKey) {
    return getDemoScript(topic, sceneCount, params.videoStyle, params.language);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const prompt = `You are a viral short-form video scriptwriter.
Create a ${params.duration} second video script about: ${topic}.
Style: ${params.videoStyle}.
The language of the video narration ("text") and the "title" MUST be written in: ${langName} (use the native script of the language, e.g., Devanagari script for Hindi, Tamil script for Tamil).
The "imagePrompt" values MUST remain in English so the image generator understands them.
Return ONLY valid JSON (no markdown):
{
  "title": "catchy title",
  "scenes": [
    { "sceneId": 1, "text": "narration for scene", "imagePrompt": "detailed image prompt for vertical 9:16" }
  ]
}
Generate exactly ${sceneCount} scenes. Natural spoken narration. Hook in scene 1.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Failed to parse Gemini script response");
    return JSON.parse(jsonMatch[0]) as VideoScript;
  } catch (err) {
    console.warn("[gemini] API call failed (quota limit or credential issue). Falling back to demo script. Error:", err);
    return getDemoScript(topic, sceneCount, params.videoStyle, params.language);
  }
}

function getDemoScript(
  topic: string, 
  sceneCount: number, 
  videoStyle?: string, 
  language?: string
): VideoScript {
  const langKey = language && FALLBACK_TEMPLATES[language.split("-")[0]] ? language.split("-")[0] : "en";
  const template = FALLBACK_TEMPLATES[langKey] || FALLBACK_TEMPLATES.en;

  const hooks = template.hooks.map(s => s.replace(/{topic}/g, topic));
  const midPoints = template.midPoints.map(s => s.replace(/{topic}/g, topic));
  const conclusions = template.conclusions.map(s => s.replace(/{topic}/g, topic));

  // Simple deterministic pseudo-random helper based on topic string
  let seed = 0;
  for (let i = 0; i < topic.length; i++) {
    seed += topic.charCodeAt(i);
  }
  const getRandom = (arr: string[], offset: number) => {
    const idx = (seed + offset) % arr.length;
    return arr[idx];
  };

  const scenes = Array.from({ length: sceneCount }, (_, i) => {
    let text = "";
    if (i === 0) {
      text = getRandom(hooks, i);
    } else if (i === sceneCount - 1) {
      text = getRandom(conclusions, i);
    } else {
      const idx = (i - 1) % midPoints.length;
      text = midPoints[idx];
    }

    const styleLabel = videoStyle ? videoStyle.charAt(0).toUpperCase() + videoStyle.slice(1) : "Cinematic";
    return {
      sceneId: i + 1,
      text,
      imagePrompt: `${styleLabel} vertical 9:16 illustration of ${topic}, scene ${i + 1}, highly detailed, ${i % 2 === 0 ? "warm lighting" : "cool lighting"}`,
    };
  });

  return {
    title: `${topic} — Viral Short`,
    scenes,
  };
}
