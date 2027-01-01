-- HotGraphic DISC — Complete Supabase Schema (Run once in Supabase SQL Editor)
-- Separate table prefix `disc_` so you can safely share the same FREE Supabase project
-- (or run on a brand-new Supabase project) with ZERO conflict with Zodiac!

CREATE TABLE IF NOT EXISTS disc_saved_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  user_email TEXT,
  person_name TEXT,
  style_code TEXT,
  focus TEXT,
  language TEXT DEFAULT 'ar',
  report_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_disc_saved_reports_user ON disc_saved_reports(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS disc_user_credits (
  user_id UUID PRIMARY KEY,
  user_email TEXT,
  credits INTEGER NOT NULL DEFAULT 1,
  match_credits INTEGER NOT NULL DEFAULT 1,
  is_vip BOOLEAN NOT NULL DEFAULT FALSE,
  trial_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS disc_payment_orders (
  order_id TEXT PRIMARY KEY,
  user_id UUID,
  user_email TEXT,
  provider TEXT DEFAULT 'paypal',
  pack_id TEXT,
  amount_usd NUMERIC(10,2) DEFAULT 0,
  credits_granted INTEGER DEFAULT 1,
  status TEXT DEFAULT 'paid',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS disc_usage_logs (
  id BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL,
  mode TEXT,
  country TEXT,
  city TEXT,
  style_code TEXT,
  language TEXT,
  revenue_usd NUMERIC(10,4) DEFAULT 0,
  user_email TEXT,
  meta JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_disc_usage_logs_created ON disc_usage_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS disc_seo_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  meta_description TEXT,
  keywords TEXT,
  language TEXT DEFAULT 'ar',
  body_html TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS disc_seo_agent_state (
  id TEXT PRIMARY KEY DEFAULT 'default',
  state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS disc_support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT DEFAULT 'general',
  name TEXT,
  email TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deny-by-default Row Level Security (only backend service_role accesses private DISC tables)
ALTER TABLE disc_saved_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_seo_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_seo_agent_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE disc_support_messages ENABLE ROW LEVEL SECURITY;

-- Ensure backend service_role always has full read/write permissions even with RLS enabled
GRANT ALL ON TABLE
  disc_saved_reports,
  disc_user_credits,
  disc_payment_orders,
  disc_usage_logs,
  disc_seo_articles,
  disc_seo_agent_state,
  disc_support_messages
TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
