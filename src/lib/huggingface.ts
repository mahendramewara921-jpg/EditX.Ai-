const MAX_HUGGINGFACE_KEYS = 10;

type HuggingFaceKeyEntry = {
  id: number | "single";
  value: string;
};

function isValidHuggingFaceKey(value?: string): value is string {
  return typeof value === "string" && value.trim().startsWith("hf_");
}

function maskKey(value: string): string {
  return `${value.slice(0, 8)}...`;
}

function collectHuggingFaceKeys(): HuggingFaceKeyEntry[] {
  const entries: HuggingFaceKeyEntry[] = [];
  const seen = new Set<string>();

  const singleKey = process.env.HUGGINGFACE_API_KEY?.trim();
  if (isValidHuggingFaceKey(singleKey)) {
    entries.push({ id: "single", value: singleKey });
    seen.add(singleKey);
  }

  for (let i = 1; i <= MAX_HUGGINGFACE_KEYS; i++) {
    const key = process.env[`HUGGINGFACE_API_KEY_${i}`]?.trim();
    if (isValidHuggingFaceKey(key) && !seen.has(key)) {
      entries.push({ id: i, value: key });
      seen.add(key);
    }
  }

  return entries;
}

export function getHuggingFaceKeys(): string[] {
  return collectHuggingFaceKeys().map((entry) => entry.value);
}

export function getHuggingFaceKeySummaries() {
  return collectHuggingFaceKeys().map((entry) => ({
    id: entry.id,
    preview: maskKey(entry.value),
    status: "loaded" as const,
  }));
}

let keyIndex = 0;

function getNextKey(): string {
  const keys = getHuggingFaceKeys();
  if (!keys.length) {
    throw new Error("No Hugging Face API key configured. Set HUGGINGFACE_API_KEY or HUGGINGFACE_API_KEY_1..10.");
  }

  const key = keys[keyIndex % keys.length];
  keyIndex = (keyIndex + 1) % keys.length;
  return key;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getSvgDimensions(ratio: string) {
  const dimensions = {
    "1:1": [1024, 1024],
    "16:9": [1280, 720],
    "9:16": [720, 1280],
  } as const;

  return dimensions[ratio as keyof typeof dimensions] || [1024, 1024];
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function trimForDisplay(value: string, maxLength: number) {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  return `${trimmed.slice(0, maxLength - 1)}…`;
}

function createLocalSvgFallback(prompt: string, ratio: string, style: string, reason?: string) {
  const [width, height] = getSvgDimensions(ratio);
  const safePrompt = escapeXml(trimForDisplay(prompt || "Generated artwork", 140));
  const safeStyle = escapeXml(trimForDisplay(style || "AI style", 32));
  const safeReason = escapeXml(trimForDisplay(reason || "Remote image provider unavailable", 72));
  const gradientId = "bg";

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Generated fallback artwork">
  <defs>
    <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="50%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#ec4899" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#${gradientId})" rx="32" ry="32" />
  <circle cx="${Math.round(width * 0.18)}" cy="${Math.round(height * 0.22)}" r="${Math.round(Math.min(width, height) * 0.12)}" fill="rgba(255,255,255,0.12)" />
  <circle cx="${Math.round(width * 0.78)}" cy="${Math.round(height * 0.26)}" r="${Math.round(Math.min(width, height) * 0.08)}" fill="rgba(255,255,255,0.1)" />
  <circle cx="${Math.round(width * 0.68)}" cy="${Math.round(height * 0.76)}" r="${Math.round(Math.min(width, height) * 0.16)}" fill="rgba(255,255,255,0.08)" />
  <rect x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.62)}" width="${Math.round(width * 0.84)}" height="${Math.round(height * 0.24)}" rx="28" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.12)" />
  <text x="50%" y="${Math.round(height * 0.18)}" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.06)}" font-weight="700">EditX AI</text>
  <text x="50%" y="${Math.round(height * 0.68)}" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.04)}" font-weight="600">${safeStyle}</text>
  <text x="50%" y="${Math.round(height * 0.75)}" text-anchor="middle" fill="#f8fafc" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.028)}">${safePrompt}</text>
  <text x="50%" y="${Math.round(height * 0.82)}" text-anchor="middle" fill="#e2e8f0" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.02)}">${safeReason}</text>
</svg>`.trim();

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export async function generateImage(prompt: string, ratio: string, style: string = "Realistic"): Promise<string> {
  const dimensions = {
    "1:1": [512, 512],
    "16:9": [768, 432],
    "9:16": [432, 768],
  } as const;
  const [width, height] = dimensions[ratio as keyof typeof dimensions] || [512, 512];
  const failures: string[] = [];

  // HF has migrated inference off the legacy `api-inference` DNS host.
  // The current working endpoint is `router.huggingface.co/hf-inference/...`,
  // which serves the same models with the same auth header.
  const endpoints = [
    "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
    "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
  ];

  for (const endpoint of endpoints) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const apiKey = getNextKey();
        console.log(`Trying ${endpoint}, attempt ${attempt + 1}`);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: { width, height, num_inference_steps: 20 },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (res.status === 503) {
          console.log("Model loading, waiting...");
          await wait(5000);
          continue;
        }

        if (!res.ok) {
          const responseText = await res.text();
          const failure = `HTTP ${res.status}: ${responseText.slice(0, 200)}`;
          failures.push(failure);
          console.log(failure);
          continue;
        }

        const buffer = Buffer.from(await res.arrayBuffer());
        if (buffer.length < 1000) {
          failures.push("Image response was unexpectedly small.");
          console.log("Empty response, retrying...");
          continue;
        }

        console.log(`Success! Image size: ${buffer.length} bytes`);
        return `data:image/png;base64,${buffer.toString("base64")}`;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        failures.push(message);
        console.error(`Fetch error on ${endpoint}:`, message);
        await wait(2000);
      }
    }
  }

  const lastFailure = failures.at(-1);
  console.warn("Falling back to local SVG image:", lastFailure ?? "Unknown remote error");
  return createLocalSvgFallback(prompt, ratio, style, lastFailure);
}

export async function convertImage(_image: string, _style: string, _prompt?: string): Promise<string> {
  throw new Error("CONVERT_HF_UNAVAILABLE: Hugging Face image-to-image is not configured.");
}
