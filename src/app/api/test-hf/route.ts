import { NextResponse } from "next/server";

export async function GET() {
  try {
    const key = process.env.HUGGINGFACE_API_KEY_1;
    
    if (!key) {
      return NextResponse.json({ error: "No API key" }, { status: 500 });
    }

    console.log("Testing HF API with key:", key.slice(0, 10) + "...");

    const res = await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: "a cat",
        parameters: { width: 512, height: 512 }
      }),
    });

    const text = await res.text();
    console.log("Status:", res.status, "Response:", text.slice(0, 300));

    return NextResponse.json({ 
      status: res.status,
      response: text.slice(0, 500),
      ok: res.ok
    });
  } catch (err: any) {
    console.error("Error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
