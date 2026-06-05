import { NextRequest, NextResponse } from "next/server";
import { getCreditStatus } from "@/lib/credits";
import { getClientIP } from "@/utils/getClientIP";

export async function GET(req: NextRequest) {
  const ip = getClientIP(req);
  const userId = req.nextUrl.searchParams.get("userId")?.trim() || undefined;
  const status = await getCreditStatus(ip, userId);
  return NextResponse.json({
    credits: status.wallet,
    ...status,
  });
}
