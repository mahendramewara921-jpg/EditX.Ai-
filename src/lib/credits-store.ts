const BATCH_SIZE = 5;

type StoreRow = {
  count: number;
  wallet: number;
  ads_watched: number;
};

type AdSession = {
  startedAt: number; // epoch ms
  completesAt: number; // epoch ms when ad is considered fully watched
  consumed: boolean;
  adId: string;
};

const memory = new Map<string, StoreRow>();
const adSessions = new Map<string, AdSession>();

function today() {
  return new Date().toISOString().split("T")[0];
}

export function memoryKey(keyField: "ip" | "user_id", key: string) {
  return `${keyField}:${key}:${today()}`;
}

export function memoryGet(keyField: "ip" | "user_id", key: string): StoreRow | null {
  return memory.get(memoryKey(keyField, key)) ?? null;
}

export function memoryEnsure(keyField: "ip" | "user_id", key: string): StoreRow {
  const k = memoryKey(keyField, key);
  const existing = memory.get(k);
  if (existing) return existing;
  const row = { count: 0, wallet: BATCH_SIZE, ads_watched: 0 };
  memory.set(k, row);
  return row;
}

export function memorySave(keyField: "ip" | "user_id", key: string, row: StoreRow) {
  memory.set(memoryKey(keyField, key), row);
}

// Reward-ad session bookkeeping. The session is created when the user
// opens the reward modal, and is consumed (i.e. credits are granted)
// only when the server verifies that the configured minimum duration
// has actually elapsed.
export function startAdSession(keyField: "ip" | "user_id", key: string, durationMs: number, adId: string) {
  const k = `${keyField}:${key}:ad`;
  const session: AdSession = {
    startedAt: Date.now(),
    completesAt: Date.now() + durationMs,
    consumed: false,
    adId,
  };
  adSessions.set(k, session);
  return session;
}

export function getAdSession(keyField: "ip" | "user_id", key: string) {
  return adSessions.get(`${keyField}:${key}:ad`) ?? null;
}

export function consumeAdSession(keyField: "ip" | "user_id", key: string) {
  const k = `${keyField}:${key}:ad`;
  const session = adSessions.get(k);
  if (!session) return null;
  if (session.consumed) return null;
  session.consumed = true;
  adSessions.set(k, session);
  return session;
}

export function clearAdSession(keyField: "ip" | "user_id", key: string) {
  adSessions.delete(`${keyField}:${key}:ad`);
}
