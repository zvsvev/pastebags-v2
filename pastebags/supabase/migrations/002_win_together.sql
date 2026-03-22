-- WIN TOGETHER Event Schema

-- Participants: users who register for the event
CREATE TABLE event_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address TEXT UNIQUE NOT NULL,
  x_username TEXT,
  referral_code TEXT UNIQUE NOT NULL,
  referred_by UUID REFERENCES event_participants(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Point records: every individual point award
CREATE TABLE event_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES event_participants(id) ON DELETE CASCADE NOT NULL,
  task_type TEXT NOT NULL,
  points INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Daily holder snapshots: log of each daily $PASTE balance check
CREATE TABLE event_snapshots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES event_participants(id) ON DELETE CASCADE NOT NULL,
  balance_millions INTEGER NOT NULL,
  points_awarded INTEGER NOT NULL,
  snapshot_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(participant_id, snapshot_date)
);

-- Task submissions: user-submitted proof links for manual review
CREATE TABLE event_task_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES event_participants(id) ON DELETE CASCADE NOT NULL,
  task_type TEXT NOT NULL,
  proof_link TEXT NOT NULL,
  has_blue_check BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Referral tracking: when does the referrer earn points
CREATE TABLE event_referrals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id UUID REFERENCES event_participants(id) ON DELETE CASCADE NOT NULL,
  invitee_id UUID REFERENCES event_participants(id) ON DELETE CASCADE NOT NULL,
  base_points_awarded BOOLEAN DEFAULT false,
  holder_bonus_awarded BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(referrer_id, invitee_id)
);

-- Index for leaderboard queries
CREATE INDEX idx_event_points_participant ON event_points(participant_id);
CREATE INDEX idx_event_snapshots_date ON event_snapshots(snapshot_date);
CREATE INDEX idx_event_submissions_status ON event_task_submissions(status);
