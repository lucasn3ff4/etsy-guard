CREATE TABLE IF NOT EXISTS shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  etsy_shop_id TEXT NOT NULL UNIQUE,
  shop_name TEXT NOT NULL,
  etsy_access_token TEXT NOT NULL,
  etsy_refresh_token TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  active_listing_count INT DEFAULT 0,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listing_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  sync_id UUID NOT NULL,
  etsy_listing_id TEXT NOT NULL,
  title TEXT,
  state TEXT NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_snapshots_shop_sync ON listing_snapshots(shop_id, sync_id);

CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  etsy_listing_id TEXT,
  listing_title TEXT,
  alert_type TEXT NOT NULL,
  previous_state TEXT,
  current_state TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT NOT NULL,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'trialing',
  plan TEXT NOT NULL DEFAULT 'basic',
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  alert_id UUID REFERENCES alerts(id),
  appeal_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE appeals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own shops" ON shops FOR ALL USING (user_id = auth.uid());
CREATE POLICY "own snapshots" ON listing_snapshots FOR ALL
  USING (shop_id IN (SELECT id FROM shops WHERE user_id = auth.uid()));
CREATE POLICY "own alerts" ON alerts FOR ALL
  USING (shop_id IN (SELECT id FROM shops WHERE user_id = auth.uid()));
CREATE POLICY "own subscriptions" ON subscriptions FOR ALL USING (user_id = auth.uid());
CREATE POLICY "own appeals" ON appeals FOR ALL
  USING (shop_id IN (SELECT id FROM shops WHERE user_id = auth.uid()));
