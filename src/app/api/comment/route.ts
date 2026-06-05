import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { comment, user_id, user_name, rating } = await req.json();

    if (!comment?.trim()) {
      return NextResponse.json({ error: "Comment is required" }, { status: 400 });
    }

    const { error } = await supabase.from("comments").insert({
      comment: comment.trim(),
      user_id: user_id ?? null,
      user_name: user_name ?? "Anonymous",
      rating: rating ?? 5,
      created_at: new Date().toISOString(),
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to save comment" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { data } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    return NextResponse.json({ comments: data ?? [] });
  } catch {
    return NextResponse.json({ comments: [] });
  }
}
