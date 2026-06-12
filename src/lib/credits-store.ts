const BATCH_SIZE = 5;

type StoreRow = {
  count: number;
  wallet: number;
  ads_watched: number;
};

const memory = new Map<string, StoreRow>();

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
