const MODELS: Record<string, string> = {
  "Anime":      "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
  "3D":         "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
  "Cyberpunk":  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
  "Realistic":  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
  "Watercolor": "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
};

const NEGATIVE_PROMPTS: Record<string, string> = {
  "Anime":      "realistic, photographic, ugly, blurry, bad anatomy",
  "3D":         "flat, 2d, anime, ugly, blurry",
  "Cyberpunk":  "bright, cheerful, ugly, blurry",
  "Realistic":  "anime, cartoon, ugly, blurry",
  "Watercolor": "sharp, digital, ugly, blurry",
};

export async function generateImage(prompt: string, ratio: string, style: string = "Realistic"): Promise<string> {
  const dimensions: Record<string, { width: number; height: number }> = {
    "1:1":  { width: 512, height: 512 },
    "16:9": { width: 768, height: 432 },
    "9:16": { width: 432, height: 768 },
  };

  const { width, height } = dimensions[ratio] ?? dimensions["1:1"];
  const model = MODELS[style] ?? MODELS["Realistic"];
  const negativePrompt = NEGATIVE_PROMPTS[style] ?? "";

  for (let i = 0; i < 3; i++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const res = await fetch(model, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            width,
            height,
            negative_prompt: negativePrompt,
            num_inference_steps: 10,
            guidance_scale: 7.5,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (res.status === 503) {
        await new Promise((r) => setTimeout(r, 8000));
        continue;
      }

      if (!res.ok) {
        const errText = await res.text();
        console.error(`HF API Error ${res.status}:`, errText);
        throw new Error(`HF ${res.status}: ${errText.slice(0, 200)}`);
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      if (buffer.length < 1000) throw new Error("Empty image response");

      console.log("Hf key true");
      return `data:image/png;base64,${buffer.toString("base64")}`;

    } catch (err: unknown) {
      clearTimeout(timeout);
      const msg = err instanceof Error ? err.message : "unknown";
      if (msg.includes("abort") || msg.includes("timeout")) {
        throw new Error("Request timed out. Please try again.");
      }
      if (i === 2) throw new Error(msg);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  throw new Error("Failed after 3 attempts");
}
