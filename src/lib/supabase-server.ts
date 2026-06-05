import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

let cachedClient: ReturnType<typeof createServerClient> | null = null;

export async function createServerSupabase() {
  // Cache the client for the lifetime of the request
  if (cachedClient) return cachedClient;

  const cookieStore = await cookies();
  cachedClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          try { return cookieStore.getAll(); } catch { return []; }
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
  return cachedClient;
}

/**
 * Lightweight Supabase client for IP-based credit operations.
 * Skips the cookie middleware overhead since check-credits doesn't need auth.
 */
export async function createAnonymousSupabase() {
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}