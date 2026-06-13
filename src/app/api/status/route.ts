import { NextRequest, NextResponse } from "next/server";
import { getHuggingFaceKeySummaries } from "@/lib/huggingface";

export async function GET(req: NextRequest) {
  try {
    const hfKeys = getHuggingFaceKeySummaries();
    const cfKey = process.env.CLOUDFLARE_API_KEY;
    const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID;

    return NextResponse.json({
      status: "ok",
      apis: {
        huggingface: {
          total_keys: hfKeys.length,
          keys: hfKeys,
          primary: true
        },
        cloudflare: {
          configured: !!(cfKey && cfAccount),
          fallback: true
        }
      },
      priority: ["HuggingFace (Multiple Keys)", "Cloudflare Workers AI", "Simple APIs", "Local SVG"],
      message: hfKeys.length > 0 ? `Ready with ${hfKeys.length} HuggingFace API keys` : "No HuggingFace keys configured"
    });
  } catch (error) {
    return NextResponse.json({
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
