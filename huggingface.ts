/**
 * HuggingFace Key Rotation and Fallback Logic
 */

const HF_MODELS = [
  "cagliostrolab/animagine-xl-3.1",
  "stabilityai/stable-diffusion-xl-base-1.0"
];

export async function generateImage(prompt: string): Promise<string> {
  // 1. Saari available keys collect karein (1 to 10)
  const keys: string[] = [];
  for (let i = 1; i <= 10; i++) {
    const key = process.env[`HUGGINGFACE_API_KEY_${i}`];
    if (key?.trim()) keys.push(key.trim());
  }

  // Agar keys nahi milti to turant Pollinations par fallback karein
  if (keys.length === 0) {
    console.warn("No HF keys found. Falling back to Pollinations.");
    return getPollinationsUrl(prompt);
  }

  // 2. Har key aur model ko try karein (Rotation)
  for (const key of keys) {
    for (const modelId of HF_MODELS) {
      try {
        const response = await fetch(
          `https://api-inference.huggingface.co/models/${modelId}`,
          {
            headers: {
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ inputs: prompt }),
          }
        );

        // Agar model load ho raha hai (503), to thoda wait karein ya skip karein
        if (response.status === 503) {
          console.log(`Model ${modelId} loading... trying next.`);
          continue;
        }

        if (response.ok) {
          const blob = await response.blob();
          const buffer = Buffer.from(await blob.arrayBuffer());
          return `data:image/jpeg;base64,${buffer.toString("base64")}`;
        }

        // Auth ya Billing error par agali key par switch karein
        if ([401, 402, 403, 429].includes(response.status)) {
          console.warn(`Key error ${response.status}. Rotating...`);
          break; // Next key par jayein
        }
      } catch (err) {
        console.error(`HF Attempt failed:`, err);
      }
    }
  }

  // 3. Sab fail hone par Emergency Fallback: Pollinations.AI
  console.log("All HF attempts failed. Using Pollinations emergency fallback.");
  return getPollinationsUrl(prompt);
}

function getPollinationsUrl(prompt: string): string {
  const seed = Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?seed=${seed}&width=1024&height=1024&nologo=true`;
}