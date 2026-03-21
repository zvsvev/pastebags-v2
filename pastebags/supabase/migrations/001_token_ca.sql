-- Setup Token CA Schema

CREATE TABLE tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ca TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT,
  price TEXT,
  description TEXT,
  is_featured BOOLEAN DEFAULT false,
  featured_until TIMESTAMPTZ,
  ticker_slug_unlocked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE token_upvotes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token_id UUID REFERENCES tokens(id) ON DELETE CASCADE,
  user_wallet TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(token_id, user_wallet)
);
