const map = new Map<string, number>();

export function rateLimit(ip: string, limit = 5): boolean {
  const count = map.get(ip) ?? 0;
  if (count >= limit) return false;
  map.set(ip, count + 1);
  return true;
}
