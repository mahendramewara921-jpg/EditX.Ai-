import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/cloudflareAI";
import { deductCredit, getCreditStatus, type CreditStatus } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";
import { enhancePrompt } from "@/lib/enhance-prompt";

const styleModifiers: Record<string, string> = {
  "Anime": "japanese anime style, detailed manga art, vibrant colors",
  "3D": "3D Disney Pixar cartoon style, highly detailed, cinematic lighting",
  "Cyberpunk": "cyberpunk style, neon lights, futuristic city, dark atmosphere",
  "Realistic": "photorealistic, 8k, highly detailed, professional photography",
  "Watercolor": "watercolor painting style, soft colors, artistic brushstrokes",
};

function creditPayload(status: CreditStatus) {
  return {
    credits: status.wallet,
    wallet: status.wallet,
    dailyUsed: status.dailyUsed,
    dailyLimit: status.dailyLimit,
    batchSize: status.batchSize,
    canWatchAd: status.canWatchAd,
    dailyExhausted: status.dailyExhausted,
  };
}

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
    const uid = userId?.trim() || undefined;
    const before = await getCreditStatus(ip, uid);

    if (before.dailyExhausted || before.wallet <= 0) {
      return NextResponse.json({ error: "credits_exhausted", ...creditPayload(before) }, { status: 403 });
    }

    const styleTag = styleModifiers[style ?? ""] ?? "";
    const enhanced = await enhancePrompt(prompt);
    const finalPrompt = `${enhanced}, ${styleTag}`;

    console.log(`[Generate] User: ${uid || 'anon'}, Prompt: ${finalPrompt.slice(0, 50)}...`);
    const imageUrl = await generateImage(finalPrompt, ratio ?? "1:1", style ?? "Realistic");

    const after = await deductCredit(ip, uid);
    if (!after) {
      return NextResponse.json({ error: "credits_exhausted", ...creditPayload(before) }, { status: 403 });
    }

    return NextResponse.json({ imageUrl, ...creditPayload(after) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[Generate Error]:", message);

    // Better mobile error messages
    if (message.includes("aborted") || message.includes("timeout")) {
      return NextResponse.json({ 
        error: "Request timeout. Slow network detected. Please check your internet connection and try again." 
      }, { status: 504 });
    }
    if (message.includes("loading") || message.includes("503")) {
      return NextResponse.json({ error: "Model is warming up, please try again in 30 seconds" }, { status: 503 });
    }
    if (message.includes("401") || message.includes("403")) {
      return NextResponse.json({ error: "Image service unavailable. Please try again later." }, { status: 401 });
    }
    if (message.includes("402") || message.includes("Payment Required") || message.includes("credit")) {
      return NextResponse.json({
        error: "Image generation service is temporarily unavailable (billing issue). Please try again later or contact support.",
        billingIssue: true,
      }, { status: 402 });
    }
    if (message.includes("network") || message.includes("fetch")) {
      return NextResponse.json({ 
        error: "Network error. Please check your connection and try again." 
      }, { status: 502 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
