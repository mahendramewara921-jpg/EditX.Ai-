import { createServerSupabase, createAnonymousSupabase } from "./supabase-server";
import {
  memoryEnsure,
  memoryGet,
  memorySave,
  getAdSession,
  consumeAdSession,
} from "./credits-store";

export const BATCH_SIZE = 5;
export const DAILY_LIMIT = 30;
export const REQUEST_TIMEOUT_MS = 5000;

// Reward ad policy. The user must actually sit through a minimum of
// `REWARD_AD_DURATION_MS` before any credits are granted. This matches
// the Adsterra reward ad policy (typically 2 minutes) and prevents
// users from getting free credits by simply closing the modal.
export const REWARD_AD_DURATION_MS = 2 * 60 * 1000;
export const REWARD_AD_COOLDOWN_MS = 5 * 60 * 1000; // 5 min between ad claims
export const REWARD_AD_MAX_PER_DAY = 12;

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

function supabaseConfigured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function resolveWallet(row: CreditRow): number {
  if (typeof row.wallet === "number") return Math.max(0, row.wallet);
  return Math.max(0, Math.min(BATCH_SIZE, DAILY_LIMIT - row.count));
}

async function getDb(keyField: "ip" | "user_id") {
  if (keyField === "ip") {
    return createAnonymousSupabase();
  }
  return createServerSupabase();
}

async function getRow(supabase: any, keyField: "ip" | "user_id", key: string) {
  const { data, error } = await supabase
    .from("credits")
    .select("count, wallet, ads_watched")
    .eq(keyField, key)
    .eq("date", today())
    .maybeSingle();
  if (error) throw error;
  return data as CreditRow | null;
}

async function ensureRow(
  supabase: any,
  keyField: "ip" | "user_id",
  key: string
): Promise<CreditRow> {
  try {
    const existing = await getRow(supabase, keyField, key);
    if (existing) return existing;

    const insertData =
      keyField === "user_id"
        ? { user_id: key, date: today(), count: 0, wallet: BATCH_SIZE, ads_watched: 0 }
        : { ip: key, date: today(), count: 0, wallet: BATCH_SIZE, ads_watched: 0 };

    const { data, error } = await supabase
      .from("credits")
      .insert(insertData as any)
      .select("count, wallet, ads_watched")
      .single();

    if (error) {
      const retry = await getRow(supabase, keyField, key);
      if (retry) return retry;
      throw error;
    }

    return data as CreditRow;
  } catch {
    return memoryEnsure(keyField, key);
  }
}

async function persistRow(
  supabase: any,
  keyField: "ip" | "user_id",
  key: string,
  row: CreditRow
) {
  memorySave(keyField, key, {
    count: row.count ?? 0,
    wallet: resolveWallet(row),
    ads_watched: row.ads_watched ?? 0,
  });

  if (!supabaseConfigured()) return;

  try {
    const { error } = await supabase
      .from("credits")
      .update({
        wallet: resolveWallet(row),
        count: row.count ?? 0,
        ads_watched: row.ads_watched ?? 0,
      })
      .eq(keyField, key)
      .eq("date", today());

    if (error) throw error;
  } catch (err) {
    console.error("persistRow fallback to memory:", err);
  }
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

async function loadRow(keyField: "ip" | "user_id", key: string): Promise<CreditRow> {
  const mem = memoryGet(keyField, key);
  if (mem) return mem;

  if (!supabaseConfigured()) {
    return memoryEnsure(keyField, key);
  }

  try {
    const supabase = await getDb(keyField);
    return await ensureRow(supabase, keyField, key);
  } catch {
    return memoryEnsure(keyField, key);
  }
}

export async function getCreditStatus(ip: string, userId?: string): Promise<CreditStatus> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const row = await loadRow(keyField, key);
    return toStatus(row);
  } catch (err) {
    console.error("getCreditStatus error:", err);
    return toStatus(memoryEnsure(userId ? "user_id" : "ip", userId || ip));
  }
}

/** @deprecated use getCreditStatus — returns wallet only */
export async function getCredits(ip: string, userId?: string): Promise<number> {
  const status = await getCreditStatus(ip, userId);
  return status.wallet;
}

export async function deductCredit(ip: string, userId?: string): Promise<CreditStatus | null> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const row = await loadRow(keyField, key);
    const wallet = resolveWallet(row);
    const dailyUsed = row.count ?? 0;

    if (dailyUsed >= DAILY_LIMIT || wallet <= 0) return null;

    const updated: CreditRow = {
      count: dailyUsed + 1,
      wallet: wallet - 1,
      ads_watched: row.ads_watched ?? 0,
    };

    if (supabaseConfigured()) {
      try {
        const supabase = await getDb(keyField);
        await persistRow(supabase, keyField, key, updated);
      } catch {
        memorySave(keyField, key, {
          count: updated.count ?? 0,
          wallet: resolveWallet(updated),
          ads_watched: updated.ads_watched ?? 0,
        });
      }
    } else {
      memorySave(keyField, key, {
        count: updated.count ?? 0,
        wallet: resolveWallet(updated),
        ads_watched: updated.ads_watched ?? 0,
      });
    }

    return toStatus(updated);
  } catch (err) {
    console.error("deductCredit error:", err);
    return null;
  }
}

export async function grantAdCredits(ip: string, userId?: string): Promise<CreditStatus | { error: string }> {
  try {
    const keyField = userId ? "user_id" : "ip";
    const key = userId || ip;
    const row = await loadRow(keyField, key);
    const wallet = resolveWallet(row);
    const dailyUsed = row.count ?? 0;
    const adsWatched = row.ads_watched ?? 0;

    if (dailyUsed >= DAILY_LIMIT) {
      return { error: "daily_limit" };
    }
    if (wallet > 0) {
      return { error: "still_has_credits" };
    }
    if (adsWatched >= REWARD_AD_MAX_PER_DAY) {
      return { error: "ad_limit_reached" };
    }

    // The client must call /api/credits/start-ad first, then wait at
    // least REWARD_AD_DURATION_MS before calling this endpoint again.
    const session = getAdSession(keyField, key);
    if (!session) {
      return { error: "ad_not_started" };
    }
    if (session.consumed) {
      return { error: "ad_already_claimed" };
    }
    if (Date.now() < session.completesAt) {
      return { error: "ad_not_finished" };
    }
    if (Date.now() - session.startedAt < REWARD_AD_DURATION_MS - 2_000) {
      // Defence in depth: even if the client clock is skewed, never
      // grant credits for an impossible-to-have-watched ad.
      return { error: "ad_not_finished" };
    }

    consumeAdSession(keyField, key);

    const grant = Math.min(BATCH_SIZE, DAILY_LIMIT - dailyUsed);
    const updated: CreditRow = {
      count: dailyUsed,
      wallet: grant,
      ads_watched: adsWatched + 1,
    };

    if (supabaseConfigured()) {
      try {
        const supabase = await getDb(keyField);
        await persistRow(supabase, keyField, key, updated);
      } catch {
        memorySave(keyField, key, {
          count: updated.count ?? 0,
          wallet: grant,
          ads_watched: updated.ads_watched ?? 0,
        });
      }
    } else {
      memorySave(keyField, key, {
        count: updated.count ?? 0,
        wallet: grant,
        ads_watched: updated.ads_watched ?? 0,
      });
    }

    return toStatus(updated);
  } catch {
    return { error: "server_error" };
  }
}

export async function claimSignupBonus(userId: string, ip: string): Promise<{ ok: boolean; message: string }> {
  try {
    if (!supabaseConfigured()) {
      const row = await loadRow("user_id", userId);
      const updated: CreditRow = {
        ...row,
        wallet: resolveWallet(row) + BATCH_SIZE,
      };
      memorySave("user_id", userId, {
        count: updated.count ?? 0,
        wallet: resolveWallet(updated),
        ads_watched: updated.ads_watched ?? 0,
      });
      return { ok: true, message: "bonus_granted" };
    }

    const supabase = await createServerSupabase();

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

    const row = await loadRow("user_id", userId);
    const updated: CreditRow = {
      ...row,
      wallet: resolveWallet(row) + BATCH_SIZE,
    };
    await persistRow(supabase, "user_id", userId, updated);

    return { ok: true, message: "bonus_granted" };
  } catch {
    return { ok: false, message: "server_error" };
  }
}
