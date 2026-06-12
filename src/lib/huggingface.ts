// HuggingFace API Key Management
class HuggingFaceKeyManager {
  private keys: string[] = [];
  private currentIndex = 0;
  private failedKeys = new Set<string>();
  
  constructor() {
    // Load all available keys from environment
    for (let i = 1; i <= 10; i++) {
      const key = process.env[`HUGGINGFACE_API_KEY_${i}`];
      if (key && key.startsWith('hf_')) {
        this.keys.push(key);
      }
    }
    
    console.log(`[HF-Keys] Loaded ${this.keys.length} API keys`);
  }
  
  getKeyCount(): number {
    return this.keys.length;
  }
  
  getCurrentKey(): string | null {
    if (this.keys.length === 0) return null;
    
    // Find next working key
    const maxAttempts = this.keys.length;
    for (let i = 0; i < maxAttempts; i++) {
      const key = this.keys[this.currentIndex];
      
      if (!this.failedKeys.has(key)) {
        console.log(`[HF-Keys] Using key ${this.currentIndex + 1}/${this.keys.length}`);
        return key;
      }
      
      this.currentIndex = (this.currentIndex + 1) % this.keys.length;
    }
    
    // All keys failed, reset and try again
    console.log('[HF-Keys] All keys failed, resetting');
    this.failedKeys.clear();
    
    if (this.keys.length > 0) {
      return this.keys[this.currentIndex];
    }
    
    return null;
  }
  
  markKeyAsFailed(key: string, error: string) {
    console.log(`[HF-Keys] Key failed: ${key.slice(0, 8)}... (${error})`);
    this.failedKeys.add(key);
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
  }
}

const keyManager = new HuggingFaceKeyManager();

// Multiple API base URLs for redundancy (some networks block certain domains)
const HF_API_BASES = [
  "https://api-inference.huggingface.co",
  "https://router.huggingface.co/hf-inference",
  "https://huggingface.co/api/inference",
];

// HuggingFace Models (just model IDs, base URL is selected dynamically)
const HF_MODELS: Record<string, string> = {
  "Anime": "cagliostrolab/animagine-xl-3.1",
  "3D": "stabilityai/stable-diffusion-xl-base-1.0",
  "Cyberpunk": "stabilityai/stable-diffusion-xl-base-1.0",
  "Realistic": "stabilityai/stable-diffusion-xl-base-1.0",
  "Watercolor": "stabilityai/stable-diffusion-xl-base-1.0",
};

// Free models that work without billing
const HF_FREE_MODELS: string[] = [
  "black-forest-labs/FLUX.1-schnell",
  "stabilityai/stable-diffusion-2-1",
  "runwayml/stable-diffusion-v1-5",
];

const NEGATIVE_PROMPTS: Record<string, string> = {
  "Anime": "realistic, photographic, ugly, blurry, bad anatomy",
  "3D": "flat, 2d, anime, ugly, blurry",
  "Cyberpunk": "bright, cheerful, ugly, blurry",
  "Realistic": "anime, cartoon, ugly, blurry",
  "Watercolor": "sharp, digital, ugly, blurry",
};

/**
 * Try to fetch from a HuggingFace model with automatic retry and endpoint fallback.
 */
async function tryFetchModel(
  modelId: string,
  apiKey: string,
  body: object,
): Promise<Response> {
  let lastError: Error | null = null;

  // Try each API base URL
  for (const baseUrl of HF_API_BASES) {
    const url = `${baseUrl}/models/${modelId}`;
    console.log(`[HF] Fetching: ${url.slice(0, 80)}...`);
    
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout
      
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      
      clearTimeout(timeout);
      return res; // Success, return response
    } catch (err: any) {
      lastError = err;
      console.log(`[HF] Base URL ${baseUrl} failed: ${err.message || err}`);
      // Try next base URL
    }
  }

  throw lastError || new Error('All API endpoints failed');
}

/**
 * Generate a placeholder SVG when everything fails
 */
function generateFallbackSvg(prompt: string, style: string): string {
  const colors: Record<string, string> = {
    "Anime": "#FF69B4",
    "3D": "#00BFFF", 
    "Cyberpunk": "#FF00FF",
    "Realistic": "#8B4513",
    "Watercolor": "#87CEEB",
  };
  const color = colors[style] || "#808080";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="${color}" opacity="0.1"/>
    <text x="256" y="240" font-family="Arial" font-size="24" fill="${color}" text-anchor="middle">✨ ${style} ✨</text>
    <text x="256" y="280" font-family="Arial" font-size="16" fill="#666" text-anchor="middle">${prompt.slice(0, 50)}</text>
    <text x="256" y="320" font-family="Arial" font-size="14" fill="#999" text-anchor="middle">Image generation unavailable</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export async function generateImage(prompt: string, ratio: string, style: string = "Realistic"): Promise<string> {
  const dimensions: Record<string, { width: number; height: number }> = {
    "1:1":  { width: 512, height: 512 },
    "16:9": { width: 768, height: 432 },
    "9:16": { width: 432, height: 768 },
  };

  const { width, height } = dimensions[ratio] ?? dimensions["1:1"];
  const modelId = HF_MODELS[style] || HF_MODELS["Realistic"];
  const negativePrompt = NEGATIVE_PROMPTS[style] || "";
  
  // Style tags
  const styleTag = {
    "Anime": "anime style, manga art, japanese animation, detailed anime character, vibrant colors",
    "3D": "3D render, Pixar Disney style, volumetric lighting, cinematic 3D animation", 
    "Cyberpunk": "cyberpunk style, neon lights, futuristic cityscape, dark synthwave atmosphere",
    "Realistic": "photorealistic, 8k photography, detailed, professional lighting, sharp focus",
    "Watercolor": "watercolor painting style, artistic brushstrokes, soft pastel colors, traditional art"
  }[style] || "high quality, detailed";
  
  const enhancedPrompt = `${prompt}, ${styleTag}`;

  console.log(`[HF] Generating: ${style} style, ${ratio}, ${width}x${height}`);
  console.log(`[HF] Primary model: ${modelId}`);

  // Try main models with key rotation (up to key count attempts)
  const maxKeyAttempts = Math.min(keyManager.getKeyCount() || 1, 5);
  for (let attempt = 0; attempt < maxKeyAttempts; attempt++) {
    const apiKey = keyManager.getCurrentKey();
    
    if (!apiKey) {
      throw new Error('No HuggingFace API keys available');
    }
    
    try {
      console.log(`[HF] Attempt ${attempt + 1}/${maxKeyAttempts} with key ${apiKey.slice(0, 8)}...`);
      console.log(`[HF] Prompt: ${enhancedPrompt.slice(0, 100)}...`);
      
      const res = await tryFetchModel(modelId, apiKey, {
        inputs: enhancedPrompt,
        parameters: {
          width,
          height,
          negative_prompt: negativePrompt,
          num_inference_steps: 20,
          guidance_scale: 7.5
        }
      });
      
      console.log(`[HF] Response status: ${res.status}`);
      
      if (res.status === 503) {
        console.log('[HF] Model loading, waiting 8s...');
        await new Promise(r => setTimeout(r, 8000));
        continue; // Retry same key
      }
      
      if (res.status === 402) {
        console.log('[HF] Billing exhausted, trying next key');
        keyManager.markKeyAsFailed(apiKey, 'billing_exhausted');
        continue;
      }
      
      if (res.status === 401 || res.status === 403) {
        console.log('[HF] Auth failed, trying next key');
        keyManager.markKeyAsFailed(apiKey, 'auth_failed');
        continue;
      }
      
      if (res.status === 429) {
        console.log('[HF] Rate limited, trying next key');
        keyManager.markKeyAsFailed(apiKey, 'rate_limited');
        continue;
      }
      
      if (!res.ok) {
        const errorText = await res.text().catch(() => 'Unknown error');
        console.error(`[HF] Error ${res.status}: ${errorText.slice(0, 200)}`);
        continue;
      }
      
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      console.log(`[HF] Response size: ${buffer.length} bytes`);
      
      if (buffer.length < 1000) {
        console.log('[HF] Response too small, trying free models');
        break; // Break out to try free models
      }
      
      console.log(`[HF] SUCCESS! Image size: ${(buffer.length/1024).toFixed(1)}KB`);
      return `data:image/png;base64,${buffer.toString('base64')}`;
      
    } catch (err: any) {
      console.error(`[HF] Attempt ${attempt + 1} failed:`, err.message || err);
      
      // Mark key as failed for network errors
      if (err.message?.includes('fetch failed') || err.message?.includes('network') || err.name === 'AbortError') {
        keyManager.markKeyAsFailed(apiKey, 'network_error');
      }
      
      // Continue to next key
    }
  }

  // Fallback: Try free models (FLUX.1-schnell etc.) - no billing needed
  console.log('[HF] Trying free models as fallback...');
  for (const freeModel of HF_FREE_MODELS) {
    const apiKey = keyManager.getCurrentKey();
    if (!apiKey) continue;

    try {
      console.log(`[HF] Free model attempt: ${freeModel}`);
      
      const res = await tryFetchModel(freeModel, apiKey, {
        inputs: enhancedPrompt,
        parameters: {
          num_inference_steps: 8,
          guidance_scale: 7.0
        }
      });

      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        if (buffer.length >= 1000) {
          console.log(`[HF] Free model SUCCESS! Size: ${(buffer.length/1024).toFixed(1)}KB`);
          return `data:image/png;base64,${buffer.toString('base64')}`;
        }
      }
    } catch (err: any) {
      console.log(`[HF] Free model ${freeModel} failed: ${err.message || err}`);
    }
  }

  // Ultimate fallback: return a styled SVG placeholder instead of crashing
  console.log('[HF] All models failed, returning SVG placeholder');
  return generateFallbackSvg(prompt, style);
}

export async function convertImage(
  imageBase64: string,
  style: string,
  userPrompt?: string,
): Promise<string> {
  throw new Error('Convert feature temporarily disabled');
}