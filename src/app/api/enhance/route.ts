import { NextResponse } from "next/server";
import { enhancePromptWithMeta } from "@/lib/enhance-prompt";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ enhanced: "", error: "Prompt is required." }, { status: 400 });
    }

    const { text } = await enhancePromptWithMeta(prompt);
    return NextResponse.json({ enhanced: text });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Enhance endpoint error:", message);
    return NextResponse.json({ enhanced: "", error: message }, { status: 500 });
  }
}