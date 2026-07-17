import { generateImage, createGateway } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { NextResponse } from "next/server";

export const maxDuration = 300;

// Models prefixed with "gemini/" go directly to the Google Generative AI API;
// everything else goes through the Vercel AI Gateway. The caller may supply
// their own key per request (BYOK); server env keys are the fallback.
const GEMINI_PREFIX = "gemini/";

export async function POST(req: Request) {
  try {
    const { prompt, model, aspectRatio, apiKey } = await req.json();

    if (!prompt || !model) {
      return NextResponse.json({ error: "prompt and model are required" }, { status: 400 });
    }

    const isGemini = model.startsWith(GEMINI_PREFIX);
    const key = apiKey || (isGemini ? process.env.GOOGLE_GENERATIVE_AI_API_KEY : process.env.AI_GATEWAY_API_KEY);

    if (!key) {
      return NextResponse.json(
        {
          error: isGemini
            ? "No API key. Paste your free Google AI Studio key (aistudio.google.com) into the API key field."
            : "No API key. Paste your Vercel AI Gateway key (vercel.com → AI Gateway → API Keys) into the API key field.",
        },
        { status: 401 },
      );
    }

    const imageModel = isGemini
      ? createGoogleGenerativeAI({ apiKey: key }).image(model.slice(GEMINI_PREFIX.length))
      : createGateway({ apiKey: key }).image(model);

    const { images, warnings } = await generateImage({
      model: imageModel,
      prompt,
      ...(aspectRatio ? { aspectRatio } : {}),
    });

    if (warnings.length > 0) {
      console.warn("generateImage warnings:", warnings);
    }

    return NextResponse.json({
      images: images.map((img) => ({
        base64: img.base64,
        mediaType: img.mediaType,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image generation failed";
    console.error(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
