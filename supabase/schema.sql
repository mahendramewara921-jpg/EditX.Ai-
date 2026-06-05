-- Run in Supabase SQL Editor (one time)

-- Wallet + ad tracking on daily credits rows
ALTER TABLE credits ADD COLUMN IF NOT EXISTS wallet integer DEFAULT 5;
ALTER TABLE credits ADD COLUMN IF NOT EXISTS ads_watched integer DEFAULT 0;

-- Speed up check-credits queries: WHERE ip='x' AND date='y'
CREATE INDEX IF NOT EXISTS idx_credits_ip_date ON credits (ip, date);

-- Speed up user-based lookups: WHERE user_id='x' AND date='y'
CREATE INDEX IF NOT EXISTS idx_credits_user_id_date ON credits (user_id, date);

-- One-time signup bonus per user
CREATE TABLE IF NOT EXISTS user_bonus (
  user_id text PRIMARY KEY,
  signup_bonus_claimed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Exit / leave-site feedback
CREATE TABLE IF NOT EXISTS exit_feedback (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  comment text NOT NULL,
  rating integer DEFAULT 5,
  user_id text,
  user_name text DEFAULT 'Guest',
  ip text,
  created_at timestamptz DEFAULT now()
);

-- Optional: allow anon inserts (adjust if you use RLS)
ALTER TABLE exit_feedback ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "exit_feedback_insert" ON exit_feedback;
CREATE POLICY "exit_feedback_insert" ON exit_feedback FOR INSERT WITH CHECK (true);

ALTER TABLE user_bonus ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "user_bonus_all" ON user_bonus;
CREATE POLICY "user_bonus_all" ON user_bonus FOR ALL USING (true) WITH CHECK (true);
