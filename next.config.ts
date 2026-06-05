import type { NextConfig } from "next";
import os from "os";

const DEV_PORT = process.env.PORT ?? "3000";

function getLanIps(): string[] {
  const ips: string[] = [];
  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const net of interfaces ?? []) {
      if (net.family === "IPv4" && !net.internal && !net.address.startsWith("169.254.")) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

function buildAllowedDevOrigins(): string[] {
  const set = new Set<string>([
    "localhost",
    "127.0.0.1",
    "*.localhost",
    "0.0.0.0",
  ]);

  for (const ip of getLanIps()) {
    set.add(ip);
    set.add(`${ip}:${DEV_PORT}`);
  }

  const fromEnv = process.env.ALLOWED_DEV_ORIGINS?.split(",")
    .map((h) => h.trim())
    .filter(Boolean) ?? [];

  for (const h of fromEnv) {
    set.add(h);
    if (!h.includes(":")) set.add(`${h}:${DEV_PORT}`);
  }

  return [...set];
}

const nextConfig: NextConfig = {
  allowedDevOrigins: buildAllowedDevOrigins(),
  devIndicators: false,
};

export default nextConfig;
