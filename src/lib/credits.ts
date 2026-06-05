import { createServerSupabase, createAnonymousSupabase } from "./supabase-server";

export const BATCH_SIZE = 5;
export const DAILY_LIMIT = 30;
export const REQUEST_TIMEOUT_MS = 5000;

export type CreditStatus = {
  wallet: number;
  dailyUsed: number;
  dailyLimit: number;
  batchSize: number;
  canWatchAd: boolean;
  dailyExhausted: boolean;
};

function today() {
  return new Date().toISOString().split("T")[0];
}

type CreditRow = {
  count: number;
  wallet?: number | null;
  ads_watched?: number | null;
};

function resolveWallet(row: CreditRow): number {
  if (typeof row.wallet === "number") return Math.max(0, row.wallet);
  return Math.max(0, Math.min(BATCH_SIZE, DAILY_LIMIT - row.count));
}

/**
 * Use anonymous client for IP lookups (avoids cookie overhead).
 * Falls back to server client for user_id lookups (needs auth context).
 */
async function getDb(keyField: "ip" | "user_id") {
  if (keyField === "ip") {
    return createAnonymousSupabase();
  }
  return createServerSupabase();
}

async function getRow(supabase: any, keyField: "ip" | "user_id", key: string) {
  const { data } = await supabase
    .from("credits")
    .select("count, wallet, ads_watched")
    .eq(keyField, key)
    .eq("date", today())
    .maybeSingle();
  return data as CreditRow | null;
}

async function ensureRow(
  supabase: any,
  keyField: "ip" | "user_id",
  key: string
): Promise<CreditRow> {
  const existing = await getRow(supabase, keyField, key);
  if (existing) return existing;

  const insertData =
    keyField === "user_id"
      ? { user_id: key, date: today(), count: 0, wallet: BATCH_SIZE, ads_watched: 0 }
      : { ip: key, date: today(), count: 0, wallet: BATCH_SIZE, ads_watched: 0 };

  const { data, error } = await supabase.from("credits").insert(insertData as any).select("count, wallet, ads_watched").single();

  if (error) {
    const retry = await getRow(supabase, keyField, key);
    if (retry) return retry;
    return { count: 0, wallet: BATCH_SIZE, ads_watched: 0 };
  }

  return data as CreditRow;
}

function toStatus(row: CreditRow): CreditStatus {
  const dailyUsed = row.count ?? 0;
  const wallet = resolveWallet(row);
  const dailyExhausted = dailyUsed >= DAILY_LIMIT;
  const canWatchAd = !dailyExhausted && wallet <= 0;

  return {
    wallet,
    dailyUsed,
    dailyLimit: DAILY_LIMIT,
    batchSize: BATCH_SIZE,
    canWatchAd,
    dailyExhausted,
  };
}

export async function getCreditStatus(ip: string, userId?: string): Promise<CreditStatus> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const supabase = await getDb(keyField);
    const row = await ensureRow(supabase, keyField, key);
    return toStatus(row);
  } catch (err) {
    console.error("getCreditStatus error:", err);
    return {
      wallet: BATCH_SIZE,
      dailyUsed: 0,
      dailyLimit: DAILY_LIMIT,
      batchSize: BATCH_SIZE,
      canWatchAd: false,
      dailyExhausted: false,
    };
  }
}

/** @deprecated use getCreditStatus — returns wallet only */
export async function getCredits(ip: string, userId?: string): Promise<number> {
  const status = await getCreditStatus(ip, userId);
  return status.wallet;
}

export async function deductCredit(ip: string, userId?: string): Promise<boolean> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const supabase = await getDb(keyField);
    const row = await ensureRow(supabase, keyField, key);
    const wallet = resolveWallet(row);
    const dailyUsed = row.count ?? 0;

    if (dailyUsed >= DAILY_LIMIT || wallet <= 0) return false;

    const newWallet = wallet - 1;
    const newCount = dailyUsed + 1;

    await supabase
      .from("credits")
      .update({ wallet: newWallet, count: newCount })
      .eq(keyField, key)
      .eq("date", today());

    return true;
  } catch (err) {
    console.error("deductCredit error:", err);
    return true;
  }
}

export async function grantAdCredits(ip: string, userId?: string): Promise<CreditStatus | { error: string }> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const supabase = await getDb(keyField);
    const row = await ensureRow(supabase, keyField, key);
    const wallet = resolveWallet(row);
    const dailyUsed = row.count ?? 0;

    if (dailyUsed >= DAILY_LIMIT) {
      return { error: "daily_limit" };
    }
    if (wallet > 0) {
      return { error: "still_has_credits" };
    }

    const grant = Math.min(BATCH_SIZE, DAILY_LIMIT - dailyUsed);
    const adsWatched = (row.ads_watched ?? 0) + 1;

    await supabase
      .from("credits")
      .update({ wallet: grant, ads_watched: adsWatched })
      .eq(keyField, key)
      .eq("date", today());

    return toStatus({ count: dailyUsed, wallet: grant, ads_watched: adsWatched });
  } catch {
    return { error: "server_error" };
  }
}

export async function claimSignupBonus(userId: string, ip: string): Promise<{ ok: boolean; message: string }> {
  try {
    const supabase = await createServerSupabase();
    // signup bonus always needs server client for user context

    const { data: bonusRow } = await supabase
      .from("user_bonus")
      .select("signup_bonus_claimed")
      .eq("user_id", userId)
      .maybeSingle();

    if (bonusRow?.signup_bonus_claimed) {
      return { ok: false, message: "already_claimed" };
    }

    await supabase.from("user_bonus").upsert({
      user_id: userId,
      signup_bonus_claimed: true,
    });

    const row = await ensureRow(supabase, "user_id", userId);
    const newWallet = resolveWallet(row) + BATCH_SIZE;

    await supabase
      .from("credits")
      .update({ wallet: newWallet })
      .eq("user_id", userId)
      .eq("date", today());

    return { ok: true, message: "bonus_granted" };
  } catch {
    return { ok: false, message: "server_error" };
  }
}
