import { NextRequest, NextResponse } from "next/server";
import { grantAdCredits } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const userId = typeof body?.userId === "string" ? body.userId.trim() : undefined;
    const ip = getClientIP(req);

    const result = await grantAdCredits(ip, userId);

    if ("error" in result) {
      const messages: Record<string, string> = {
        daily_limit: "Aaj ke 30 credits use ho chuke. Kal wapas aao!",
        still_has_credits: "Abhi credits bache hain — pehle unhe use karo.",
        server_error: "Credits update fail. Please try again.",
      };
      return NextResponse.json(
        { error: messages[result.error] ?? "Could not grant credits." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      credits: result.wallet,
      ...result,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
