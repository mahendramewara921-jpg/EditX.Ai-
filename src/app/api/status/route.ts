import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    // Count available HuggingFace keys
    const hfKeys = [];
    for (let i = 1; i <= 10; i++) {
      const key = process.env[`HUGGINGFACE_API_KEY_${i}`];
      if (key && key.startsWith('hf_')) {
        hfKeys.push({
          id: i,
          preview: key.slice(0, 8) + "...",
          status: "loaded"
        });
      }
    }
    
    // Check single key
    const singleKey = process.env.HUGGINGFACE_API_KEY;
    if (singleKey && singleKey.startsWith('hf_')) {
      hfKeys.push({
        id: "single",
        preview: singleKey.slice(0, 8) + "...",
        status: "loaded"
      });
    }
    
    // Check Cloudflare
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