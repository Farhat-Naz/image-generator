"use client";

import { useEffect, useState } from "react";

type Mode = "image" | "video";

type Creation = {
  id: string;
  mode: Mode;
  prompt: string;
  model: string;
  dataUrl: string;
  mediaType: string;
};

const IMAGE_MODELS = [
  { id: "gemini/gemini-2.5-flash-image", label: "Gemini 2.5 Flash Image — FREE (Google key)" },
  { id: "gemini/gemini-3.1-flash-image-preview", label: "Gemini 3.1 Flash Image (Google key)" },
  { id: "google/imagen-4.0-fast-generate-001", label: "Imagen 4 Fast — cheap & quick ($0.02)" },
  { id: "google/imagen-4.0-generate-001", label: "Imagen 4 ($0.04)" },
  { id: "bytedance/seedream-4.5", label: "Seedream 4.5 ($0.04)" },
  { id: "bfl/flux-pro-1.1", label: "FLUX Pro 1.1 ($0.04)" },
  { id: "openai/gpt-image-1.5", label: "GPT Image 1.5" },
  { id: "xai/grok-imagine-image", label: "Grok Imagine ($0.02)" },
];

const VIDEO_MODELS = [
  { id: "bytedance/seedance-v1.0-pro-fast", label: "Seedance 1.0 Pro Fast — cheapest" },
  { id: "xai/grok-imagine-video", label: "Grok Imagine Video" },
  { id: "klingai/kling-v2.5-turbo-t2v", label: "Kling 2.5 Turbo" },
  { id: "google/veo-3.1-fast-generate-001", label: "Veo 3.1 Fast" },
];

const ASPECT_RATIOS = ["default", "1:1", "16:9", "9:16", "4:3", "3:4"];

export default function Home() {
  const [mode, setMode] = useState<Mode>("image");
  const [prompt, setPrompt] = useState("");
  const [imageModel, setImageModel] = useState(IMAGE_MODELS[0].id);
  const [videoModel, setVideoModel] = useState(VIDEO_MODELS[0].id);
  const [aspectRatio, setAspectRatio] = useState("default");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creations, setCreations] = useState<Creation[]>([]);
  const [googleKey, setGoogleKey] = useState("");
  const [gatewayKey, setGatewayKey] = useState("");

  useEffect(() => {
    setGoogleKey(localStorage.getItem("byok-google") ?? "");
    setGatewayKey(localStorage.getItem("byok-gateway") ?? "");
  }, []);

  const activeModel = mode === "image" ? imageModel : videoModel;
  const needsGoogleKey = mode === "image" && activeModel.startsWith("gemini/");
  const activeKey = needsGoogleKey ? googleKey : gatewayKey;

  function handleKeyChange(value: string) {
    if (needsGoogleKey) {
      setGoogleKey(value);
      localStorage.setItem("byok-google", value);
    } else {
      setGatewayKey(value);
      localStorage.setItem("byok-gateway", value);
    }
  }

  async function handleGenerate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);

    const model = mode === "image" ? imageModel : videoModel;

    try {
      const res = await fetch(`/api/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          model,
          ...(activeKey ? { apiKey: activeKey } : {}),
          ...(mode === "image" && aspectRatio !== "default" ? { aspectRatio } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);

      const files =
        mode === "image"
          ? (data.images as { base64: string; mediaType: string }[])
          : [data.video as { base64: string; mediaType: string }];

      const newCreations: Creation[] = files.map((f, i) => ({
        id: `${Date.now()}-${i}`,
        mode,
        prompt,
        model,
        mediaType: f.mediaType,
        dataUrl: `data:${f.mediaType};base64,${f.base64}`,
      }));

      setCreations((prev) => [...newCreations, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const models = mode === "image" ? IMAGE_MODELS : VIDEO_MODELS;
  const selectedModel = mode === "image" ? imageModel : videoModel;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <main className="mx-auto max-w-4xl px-6 py-12">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            AI Studio
          </h1>
          <p className="mt-2 text-zinc-400">Generate images and videos from a text prompt</p>
          {mode === "video" && (
            <p className="mt-2 text-xs text-amber-400/80">
              Video models run through the Vercel AI Gateway and require gateway credits.
            </p>
          )}
        </header>

        {/* Mode tabs */}
        <div className="mb-6 flex justify-center gap-2">
          {(["image", "video"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-6 py-2 text-sm font-medium capitalize transition-colors ${
                mode === m
                  ? "bg-violet-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* API key (bring your own) */}
        <div className="mb-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <label className="mb-2 block text-xs font-medium text-zinc-400">
            {needsGoogleKey ? (
              <>
                Your Google AI Studio API key (free at{" "}
                <a
                  href="https://aistudio.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-400 underline"
                >
                  aistudio.google.com
                </a>
                )
              </>
            ) : (
              <>
                Your Vercel AI Gateway API key (from{" "}
                <a
                  href="https://vercel.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="text-violet-400 underline"
                >
                  vercel.com
                </a>{" "}
                → AI Gateway → API Keys)
              </>
            )}
          </label>
          <input
            type="password"
            value={activeKey}
            onChange={(e) => handleKeyChange(e.target.value)}
            placeholder={needsGoogleKey ? "AIza…" : "vck_…"}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm placeholder-zinc-600 focus:border-violet-500 focus:outline-none"
          />
          <p className="mt-2 text-xs text-zinc-600">
            Your key is stored only in your browser and used only for your own generations.
          </p>
        </div>

        {/* Prompt + controls */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleGenerate();
            }}
            placeholder={
              mode === "image"
                ? "A cozy cabin in a snowy forest at dusk, warm light in the windows…"
                : "A drone shot flying over a tropical coastline at sunrise…"
            }
            rows={3}
            className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={selectedModel}
              onChange={(e) =>
                mode === "image" ? setImageModel(e.target.value) : setVideoModel(e.target.value)
              }
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            {mode === "image" && (
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              >
                {ASPECT_RATIOS.map((ar) => (
                  <option key={ar} value={ar}>
                    {ar === "default" ? "Aspect: auto" : `Aspect: ${ar}`}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="ml-auto rounded-lg bg-violet-600 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {mode === "video" ? "Generating… (can take a few minutes)" : "Generating…"}
                </span>
              ) : (
                "Generate"
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-900 bg-red-950/50 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Results */}
        {creations.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {creations.map((c) => (
              <figure
                key={c.id}
                className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
              >
                {c.mode === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.dataUrl} alt={c.prompt} className="w-full" />
                ) : (
                  <video src={c.dataUrl} controls loop className="w-full" />
                )}
                <figcaption className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-zinc-300" title={c.prompt}>
                      {c.prompt}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">{c.model}</p>
                  </div>
                  <a
                    href={c.dataUrl}
                    download={`${c.mode}-${c.id}.${c.mediaType.split("/")[1] ?? "bin"}`}
                    className="shrink-0 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700"
                  >
                    Download
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        {creations.length === 0 && !loading && (
          <p className="mt-16 text-center text-sm text-zinc-600">
            Your generated images and videos will appear here.
          </p>
        )}
      </main>
    </div>
  );
}
