import { NextRequest, NextResponse } from "next/server";
import { convertImage } from "@/lib/cloudflareAI";
import { deductCredit, getCreditStatus, type CreditStatus } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";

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
    const { image, style, userId, prompt, preStyled } = body as {
      image?: string;
      style?: string;
      userId?: string;
      prompt?: string;
      preStyled?: boolean;
    };

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    if (!style) {
      return NextResponse.json({ error: "Style is required" }, { status: 400 });
    }

    const ip = getClientIP(req);
    const uid = userId?.trim() || undefined;
    const before = await getCreditStatus(ip, uid);

    if (before.dailyExhausted || before.wallet <= 0) {
      return NextResponse.json({ error: "credits_exhausted", ...creditPayload(before) }, { status: 403 });
    }

    let imageUrl: string | null = null;
    let styledLocally = !!preStyled;

    if (!preStyled) {
      try {
        imageUrl = await convertImage(image, style, prompt);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("CONVERT_CF_UNAVAILABLE") || msg.includes("CONVERT_HF_UNAVAILABLE") || msg.includes("not supported")) {
          return NextResponse.json({
            useClientStylize: true,
            style,
            ...creditPayload(before),
          });
        }
        throw err;
      }
    } else {
      imageUrl = image;
      styledLocally = true;
    }

    const after = await deductCredit(ip, uid);
    if (!after) {
      return NextResponse.json({ error: "credits_exhausted", ...creditPayload(before) }, { status: 403 });
    }

    return NextResponse.json({
      imageUrl,
      styledLocally,
      ...creditPayload(after),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Convert error:", message);

    if (message.includes("loading") || message.includes("503")) {
      return NextResponse.json({ error: "Model is warming up, please try again in 30 seconds" }, { status: 503 });
    }
    if (message.includes("401") || message.includes("403")) {
      return NextResponse.json({ error: "Convert service unavailable. Please try again later." }, { status: 401 });
    }
    if (message.includes("402") || message.includes("Payment Required") || message.includes("credit")) {
      return NextResponse.json({
        error: "Image conversion service is temporarily unavailable (billing issue). Please try again later or contact support.",
        billingIssue: true,
      }, { status: 402 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
