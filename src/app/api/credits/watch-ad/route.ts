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
      const messages: Record<string, { msg: string; remainingMs?: number }> = {
        daily_limit: { msg: "Aaj ke 30 credits use ho chuke. Kal wapas aao!" },
        still_has_credits: { msg: "Abhi credits bache hain — pehle unhe use karo." },
        server_error: { msg: "Credits update fail. Please try again." },
        ad_limit_reached: { msg: "Aaj ke liye ad watch limit poori ho gayi." },
        ad_not_started: { msg: "Pehle ad start karo." },
        ad_already_claimed: { msg: "Yeh ad ka credit pehle hi mil chuka hai." },
        ad_not_finished: { msg: "Ad abhi complete nahi hua. Thoda aur wait karo." },
      };
      return NextResponse.json(
        { error: messages[result.error]?.msg ?? "Could not grant credits." },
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
