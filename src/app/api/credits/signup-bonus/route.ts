import { NextRequest, NextResponse } from "next/server";
import { claimSignupBonus, getCreditStatus } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";

    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }

    const ip = getClientIP(req);
    const result = await claimSignupBonus(userId, ip);

    if (!result.ok) {
      const msg =
        result.message === "already_claimed"
          ? "Signup bonus already claimed."
          : "Could not grant signup bonus.";
      return NextResponse.json({ error: msg, alreadyClaimed: result.message === "already_claimed" }, { status: 400 });
    }

    const status = await getCreditStatus(ip, userId);
    return NextResponse.json({
      success: true,
      message: "+5 signup bonus added!",
      credits: status.wallet,
      ...status,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
