import { NextRequest, NextResponse } from "next/server";
import { getCreditStatus } from "@/lib/credits";
import { getClientIP, guestCookieOptions } from "@/utils/getClientIP";

export async function GET(req: NextRequest) {
  let ip = getClientIP(req);
  let newGuestId: string | null = null;

  if (ip === "unknown") {
    newGuestId = crypto.randomUUID();
    ip = `guest:${newGuestId}`;
  }

  const userId = req.nextUrl.searchParams.get("userId")?.trim() || undefined;
  const status = await getCreditStatus(ip, userId);

  const res = NextResponse.json({
    credits: status.wallet,
    ...status,
  });

  if (newGuestId) {
    res.cookies.set("editx_guest", newGuestId, guestCookieOptions());
  }

  return res;
}
