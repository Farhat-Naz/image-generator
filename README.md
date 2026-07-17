# AI Studio — Image & Video Generator

A Next.js web app that generates **images and videos** from text prompts. Bring your own API key — nothing is stored server-side.

## Features

- **Image generation** — free via Google Gemini (Nano Banana), or premium models (Imagen 4, Seedream, FLUX, GPT Image, Grok) via the Vercel AI Gateway
- **Video generation** — Seedance, Kling, Veo 3.1, Grok Imagine via the Vercel AI Gateway
- **Bring your own key** — each visitor pastes their own API key; it is kept in the browser's localStorage and sent only with their generation requests
- Aspect-ratio control, in-session gallery, one-click download

## Getting a key

| Key | Where | Cost |
| --- | --- | --- |
| Google AI Studio | [aistudio.google.com](https://aistudio.google.com) → Get API key | **Free** (images only) |
| Vercel AI Gateway | [vercel.com](https://vercel.com/dashboard) → AI Gateway → API Keys | Pay per use (images ~$0.02–0.06, videos ~$0.05–0.40+/sec) |

Paste the key into the field at the top of the page — that's it.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000, paste your key in the UI, and generate.

Optionally, copy `.env.example` to `.env.local` and set server-side keys — they are used as a fallback when a visitor doesn't provide one:

```env
AI_GATEWAY_API_KEY=""
GOOGLE_GENERATIVE_AI_API_KEY=""
```

## Stack

- [Next.js](https://nextjs.org) (App Router) + Tailwind CSS
- [AI SDK](https://ai-sdk.dev) — `generateImage` / `experimental_generateVideo`
- [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) + [@ai-sdk/google](https://ai-sdk.dev/providers/ai-sdk-providers/google-generative-ai)
