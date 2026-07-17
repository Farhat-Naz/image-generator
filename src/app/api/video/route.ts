import { experimental_generateVideo as generateVideo, createGateway } from "ai";
import { NextResponse } from "next/server";

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { prompt, model, apiKey } = await req.json();

    if (!prompt || !model) {
      return NextResponse.json({ error: "prompt and model are required" }, { status: 400 });
    }

    const key = apiKey || process.env.AI_GATEWAY_API_KEY;

    if (!key) {
      return NextResponse.json(
        { error: "No API key. Paste your Vercel AI Gateway key (vercel.com → AI Gateway → API Keys) into the API key field." },
        { status: 401 },
      );
    }

    const { video, warnings } = await generateVideo({
      model: createGateway({ apiKey: key }).video(model),
      prompt,
    });

    if (warnings.length > 0) {
      console.warn("generateVideo warnings:", warnings);
    }

    return NextResponse.json({
      video: {
        base64: video.base64,
        mediaType: video.mediaType,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Video generation failed";
    console.error(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
