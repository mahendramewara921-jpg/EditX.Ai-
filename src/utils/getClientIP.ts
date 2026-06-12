import { NextRequest } from "next/server";

export function getClientIP(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded && forwarded !== "unknown") return forwarded;

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const guest = req.cookies.get("editx_guest")?.value?.trim();
  if (guest) return `guest:${guest}`;

  return "unknown";
}

export function guestCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  };
}
