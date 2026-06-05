import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getClientIP } from "@/utils/getClientIP";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { comment, rating, user_id, user_name } = await req.json();

    if (!comment?.trim()) {
      return NextResponse.json({ error: "Feedback is required" }, { status: 400 });
    }

    const ip = getClientIP(req);

    const { error } = await supabase.from("exit_feedback").insert({
      comment: comment.trim(),
      rating: typeof rating === "number" ? rating : 5,
      user_id: user_id ?? null,
      user_name: user_name ?? "Guest",
      ip,
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error("exit_feedback insert:", error.message);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}
