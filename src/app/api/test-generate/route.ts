import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/huggingface";

export async function GET(req: NextRequest) {
  try {
    console.log('[TEST] Testing HuggingFace API key...');
    
    // Simple test prompt
    const testPrompt = "a beautiful sunset over mountains";
    const imageUrl = await generateImage(testPrompt, "1:1", "Realistic");
    
    if (imageUrl.startsWith('data:image/')) {
      return NextResponse.json({ 
        success: true, 
        message: "HuggingFace API working perfectly!",
        imageSize: imageUrl.length,
        keyUsed: "hf_acexmpL...",
        preview: imageUrl.slice(0, 100) + "..."
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        error: "Invalid image format returned" 
      }, { status: 500 });
    }
    
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error('[TEST] Failed:', message);
    
    return NextResponse.json({ 
      success: false, 
      error: message,
      keyBeingUsed: process.env.HUGGINGFACE_API_KEY?.slice(0, 8) + "..." || "missing"
    }, { status: 500 });
  }
}