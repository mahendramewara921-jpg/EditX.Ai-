import { NextRequest, NextResponse } from "next/server";
import { getCreditStatus, REWARD_AD_DURATION_MS } from "@/lib/credits";
import { startAdSession, getAdSession, clearAdSession } from "@/lib/credits-store";
import { getClientIP } from "@/utils/getClientIP";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const userId = typeof body?.userId === "string" ? body.userId.trim() : undefined;
    const ip = getClientIP(req);

    const status = await getCreditStatus(ip, userId);
    const isDevForce = process.env.NODE_ENV !== "production" && body?.force === true;
    if (status.dailyExhausted) {
      return NextResponse.json({ error: "daily_limit" }, { status: 403 });
    }
    if (status.wallet > 0 && !isDevForce) {
      return NextResponse.json({ error: "still_has_credits" }, { status: 400 });
    }

    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const existing = getAdSession(keyField, key);
    if (existing && !existing.consumed && Date.now() < existing.completesAt) {
      // Already an active session, hand back its remaining time.
      return NextResponse.json({
        success: true,
        startedAt: existing.startedAt,
        completesAt: existing.completesAt,
        durationMs: REWARD_AD_DURATION_MS,
        remainingMs: Math.max(0, existing.completesAt - Date.now()),
        adId: existing.adId,
      });
    }

    const adId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const session = startAdSession(keyField, key, REWARD_AD_DURATION_MS, adId);

    return NextResponse.json({
      success: true,
      startedAt: session.startedAt,
      completesAt: session.completesAt,
      durationMs: REWARD_AD_DURATION_MS,
      remainingMs: REWARD_AD_DURATION_MS,
      adId: session.adId,
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  // Allows the client to abandon an in-progress ad (e.g. modal closed)
  // so a new ad can be started next time.
  try {
    const body = await req.json().catch(() => ({}));
    const userId = typeof body?.userId === "string" ? body.userId.trim() : undefined;
    const ip = getClientIP(req);
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    clearAdSession(keyField, key);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
