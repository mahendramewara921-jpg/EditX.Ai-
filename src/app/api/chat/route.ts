import { NextResponse } from "next/server";
import { findAnswer } from "@/lib/editx-chat-data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const reply = findAnswer(message);
    return NextResponse.json({ reply });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("/api/chat error:", message, error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}