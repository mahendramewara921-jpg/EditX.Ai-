import { NextRequest, NextResponse } from "next/server";
import { getHuggingFaceKeys } from "@/lib/huggingface";

export async function GET(req: NextRequest) {
  const apiKey = getHuggingFaceKeys()[0];
  
  try {
    console.log('[Network Test] Starting connectivity check...');

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        status: "missing_key",
        message: "No HuggingFace API key configured",
      }, { status: 500 });
    }
    
    // Test 1: Basic HuggingFace API connectivity
    const testUrl = "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0";
    
    console.log('[Network Test] Testing URL:', testUrl);
    console.log('[Network Test] Using key:', apiKey.slice(0, 8) + "...");
    
    const res = await fetch(testUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'EditX-AI/1.0'
      },
      body: JSON.stringify({
        inputs: "test prompt",
        parameters: {
          width: 512,
          height: 512,
          num_inference_steps: 10
        }
      })
    });
    
    console.log('[Network Test] Response status:', res.status);
    console.log('[Network Test] Response headers:', Object.fromEntries(res.headers.entries()));
    
    if (res.status === 503) {
      return NextResponse.json({
        success: false,
        status: "model_loading",
        message: "Model is loading, this is normal. Wait 30 seconds and try again.",
        httpStatus: res.status
      });
    }
    
    if (res.status === 200) {
      const buffer = await res.arrayBuffer();
      return NextResponse.json({
        success: true,
        status: "working",
        message: "HuggingFace API is working perfectly!",
        httpStatus: res.status,
        imageSize: buffer.byteLength
      });
    }
    
    const errorText = await res.text().catch(() => 'Could not read response');
    return NextResponse.json({
      success: false,
      status: "api_error", 
      message: `API returned ${res.status}`,
      httpStatus: res.status,
      error: errorText.slice(0, 200)
    });
    
  } catch (err: any) {
    console.error('[Network Test] Failed:', err);
    
    return NextResponse.json({
      success: false,
      status: "network_error",
      message: "Cannot reach HuggingFace servers",
      error: err.message || String(err),
      troubleshooting: {
        possibleCauses: [
          "Internet connection issue",
          "DNS resolution problem", 
          "Firewall blocking requests",
          "Corporate proxy interference",
          "ISP blocking HuggingFace"
        ],
        solutions: [
          "Check internet connection",
          "Try from different network", 
          "Disable antivirus/firewall temporarily",
          "Use mobile hotspot to test"
        ]
      }
    }, { status: 500 });
  }
}
