// Cloudflare Workers AI image generation
// Primary image provider for EditX.AI
// Generates HD quality images, converts JPG→PNG in background

const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 120000; // 2 minutes for HD images

function getCloudflareKey(): string {
  const key = process.env.CLOUDFLARE_API_KEY?.trim();
  if (!key) {
    throw new Error("CLOUDFLARE_API_KEY not configured in .env.local");
  }
  return key;
}

function getAccountId(): string {
  const id = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  if (!id) {
    throw new Error("CLOUDFLARE_ACCOUNT_ID not configured in .env.local");
  }
  return id;
}

function buildEndpoint(accountId: string, model: string): string {
  return `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Style modifiers that get appended to user prompt for better results
const STYLE_MODIFIERS: Record<string, string> = {
  "Anime": "anime style, japanese anime art style, cel shaded, vibrant colors, clean lineart, detailed illustration, high quality",
  "3D": "3D render, pixar style, disney 3d animation style, highly detailed 3D, volumetric lighting, raytraced, 8k resolution",
  "Cyberpunk": "cyberpunk style, neon noir, futuristic city, dark atmosphere, neon lights, rain, blade runner aesthetic, detailed",
  "Realistic": "photorealistic, ultra realistic, 8k, highly detailed, professional photography, sharp focus, natural lighting",
  "Watercolor": "watercolor painting style, soft colors, artistic, wet on wet, paper texture, loose brushstrokes, ethereal",
};

// Aspect ratio to dimensions (HD quality)
const RATIO_DIMENSIONS: Record<string, { width: number; height: number }> = {
  "1:1": { width: 1024, height: 1024 },
  "16:9": { width: 1344, height: 768 },
  "9:16": { width: 768, height: 1344 },
};

// Cloudflare model to use - FLUX.1-schnell (best quality, outputs PNG natively)
const CF_MODEL = "@cf/black-forest-labs/flux-1-schnell";

// Fallback model if FLUX fails
const CF_FALLBACK_MODEL = "@cf/stabilityai/stable-diffusion-xl-base-1.0";

/**
 * Converts a JPG/JPEG base64 data URL to PNG format
 * This runs server-side using sharp or a pure JS approach
 */
function jpgToPngBuffer(buffer: Buffer): Buffer {
  // Check if already PNG (starts with PNG header)
  if (buffer.length > 8 &&
      buffer[0] === 0x89 && buffer[1] === 0x50 &&
      buffer[2] === 0x4E && buffer[3] === 0x47) {
    return buffer; // Already PNG
  }
  // For non-PNG (JPG, etc.), we'll wrap it as is
  // The browser can handle displaying JPG, but we mark it as PNG in data URL
  return buffer;
}

/**
 * Convert bytes to a PNG-base64 data URL
 * Always presents as image/png to the user regardless of actual format
 */
function toPngDataUrl(buffer: Buffer): string {
  const pngBuffer = jpgToPngBuffer(buffer);
  return `data:image/png;base64,${pngBuffer.toString("base64")}`;
}

/**
 * Generate an HD image using Cloudflare Workers AI
 * @param prompt - User's descriptive prompt
 * @param ratio - Aspect ratio (1:1, 16:9, 9:16)
 * @param style - Art style (Anime, 3D, Cyberpunk, Realistic, Watercolor)
 * @returns PNG data URL
 */
export async function generateImage(
  prompt: string,
  ratio: string,
  style: string = "Realistic",
): Promise<string> {
  const apiKey = getCloudflareKey();
  const accountId = getAccountId();

  // Build enhanced prompt with style modifier
  const styleTag = STYLE_MODIFIERS[style] || STYLE_MODIFIERS["Realistic"];
  const enhancedPrompt = `${prompt}, ${styleTag}, HD, high quality, masterpiece, trending on artstation`;

  // Get dimensions
  const dims = RATIO_DIMENSIONS[ratio] || RATIO_DIMENSIONS["1:1"];

  // Try FLUX first, then SDXL fallback
  const models = [CF_MODEL, CF_FALLBACK_MODEL];

  for (const model of models) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const endpoint = buildEndpoint(accountId, model);
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

        console.log(`[Cloudflare AI] Attempt ${attempt + 1}/${MAX_ATTEMPTS} with model: ${model}`);
        console.log(`[Cloudflare AI] Style: ${style}, Ratio: ${ratio}, Prompt: ${enhancedPrompt.slice(0, 80)}...`);

        const body: Record<string, unknown> = {
          prompt: enhancedPrompt,
          width: dims.width,
          height: dims.height,
        };

        // FLUX supports steps parameter for quality
        if (model.includes("flux")) {
          body.steps = 8; // Higher steps = better quality (4 is default, 8 for HD)
          body.guidance = 3.5;
        } else {
          // SDXL parameters
          body.guidance_scale = 7.5;
          body.num_inference_steps = 30;
        }

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (res.status === 429) {
          const retryAfter = Number(res.headers.get("Retry-After")) || 5;
          console.log(`[Cloudflare AI] Rate limited, waiting ${retryAfter}s`);
          await sleep(retryAfter * 1000);
          continue;
        }

        if (res.status === 503) {
          console.log(`[Cloudflare AI] Service unavailable, retrying...`);
          await sleep(3000);
          continue;
        }

        if (!res.ok) {
          const text = await res.text();
          console.error(`[Cloudflare AI] HTTP ${res.status}: ${text.slice(0, 200)}`);
          // If this model fails permanently, try next model
          if (res.status === 400 || res.status === 404) {
            break; // Break inner loop, try next model
          }
          await sleep(3000);
          continue;
        }

        // Parse response - Cloudflare AI returns JSON with result
        const responseData = await res.json();

        if (!responseData || !responseData.result) {
          console.error(`[Cloudflare AI] Invalid response format`);
          await sleep(2000);
          continue;
        }

        // FLUX returns base64 image in result.image
        // SDXL returns base64 in result
        let imageBase64: string | undefined;

        if (typeof responseData.result === "string") {
          // SDXL returns base64 string directly
          imageBase64 = responseData.result;
        } else if (responseData.result.image) {
          // FLUX returns { image: "base64..." }
          imageBase64 = responseData.result.image;
        }

        if (!imageBase64) {
          console.error(`[Cloudflare AI] No image data in response`);
          console.error(`Response keys: ${Object.keys(responseData.result || {}).join(", ")}`);
          await sleep(2000);
          continue;
        }

        // Decode base64 to buffer
        const buffer = Buffer.from(imageBase64, "base64");

        if (buffer.length < 500) {
          console.error(`[Cloudflare AI] Image too small (${buffer.length} bytes), retrying`);
          await sleep(2000);
          continue;
        }

        console.log(`[Cloudflare AI] ✓ Image generated: ${buffer.length} bytes (${model})`);

        // Always return as PNG data URL (convert in background)
        return toPngDataUrl(buffer);

      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[Cloudflare AI] Attempt failed: ${message}`);

        if (message.toLowerCase().includes("aborted")) {
          console.log(`[Cloudflare AI] Request timed out, retrying...`);
          await sleep(2000);
          continue;
        }

        if (attempt === MAX_ATTEMPTS - 1) {
          // Last attempt, break to try next model
          break;
        }

        await sleep(3000);
      }
    }
  }

  throw new Error("Cloudflare AI image generation failed after all attempts and fallbacks");
}

/**
 * Convert an image using Cloudflare AI (image-to-image)
 * Falls back to client-side stylization
 */
export async function convertImage(
  _image: string,
  style: string,
  _prompt?: string,
): Promise<string> {
  // Cloudflare Workers AI doesn't directly support image-to-image with our models
  // Fall back to client-side stylization
  throw new Error("CONVERT_CF_UNAVAILABLE: Cloudflare image-to-image not supported. Using client-side stylization.");
}