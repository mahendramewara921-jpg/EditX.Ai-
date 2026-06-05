import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/huggingface";
import { deductCredit } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";
import { enhancePrompt } from "@/lib/enhance-prompt";

const styleModifiers: Record<string, string> = {
  "Anime": "japanese anime style, detailed manga art, vibrant colors",
  "3D": "3D Disney Pixar cartoon style, highly detailed, cinematic lighting",
  "Cyberpunk": "cyberpunk style, neon lights, futuristic city, dark atmosphere",
  "Realistic": "photorealistic, 8k, highly detailed, professional photography",
  "Watercolor": "watercolor painting style, soft colors, artistic brushstrokes",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, style, ratio, userId } = body as {
      prompt?: string;
      style?: string;
      ratio?: string;
      userId?: string;
    };

    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const ip = getClientIP(req);
    const allowed = await deductCredit(ip, userId?.trim() || undefined);

    if (!allowed) {
      return NextResponse.json({ error: "credits_exhausted" }, { status: 403 });
    }

    const styleTag = styleModifiers[style ?? ""] ?? "";
    const enhanced = await enhancePrompt(prompt);
    const finalPrompt = `${enhanced}, ${styleTag}`;

    const imageUrl = await generateImage(finalPrompt, ratio ?? "1:1", style ?? "Realistic");
    return NextResponse.json({ imageUrl });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Generate error:", message);

    if (message.includes("loading") || message.includes("503")) {
      return NextResponse.json({ error: "Model is warming up, please try again in 30 seconds" }, { status: 503 });
    }
    if (message.includes("401") || message.includes("403")) {
      return NextResponse.json({ error: "API key invalid. Please check your Hugging Face token." }, { status: 401 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
