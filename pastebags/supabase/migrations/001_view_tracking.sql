-- View tracking with anti-cheat
create table if not exists paste_views (
  id uuid default gen_random_uuid() primary key,
  paste_id uuid references pastes(id) on delete cascade not null,
  viewer_ip_hash text not null,
  viewer_wallet text,
  is_holder boolean default false,
  viewed_at timestamptz default now() not null
);

-- Dedup: 1 view per IP per paste per day
create unique index if not exists idx_paste_views_dedup
  on paste_views (paste_id, viewer_ip_hash, (viewed_at::date));

-- Fast aggregation indexes
create index if not exists idx_paste_views_paste_id on paste_views (paste_id);
create index if not exists idx_paste_views_viewed_at on paste_views (viewed_at);

-- Author rewards snapshot table
create table if not exists author_rewards (
  id uuid default gen_random_uuid() primary key,
  wallet_address text not null,
  period_start date not null,
  period_end date not null,
  total_views integer not null,
  holder_weighted_views integer not null,
  rank integer not null,
  basis_points integer not null,
  created_at timestamptz default now()
);

-- Add view_count column to pastes
alter table pastes add column if not exists view_count integer default 0;

-- RPC function for atomic view count increment
create or replace function increment_view_count(paste_id_input uuid)
returns void as $$
begin
  update pastes
  set view_count = view_count + 1
  where id = paste_id_input;
end;
$$ language plpgsql security definer;

-- Leaderboard: aggregate views per author with reputation score
-- Score = unique_views + (holder_views × 2)  → holders count 3x total
create or replace function get_author_leaderboard(limit_count integer default 20)
returns table (
  wallet_address text,
  username text,
  display_name text,
  avatar_url text,
  total_pastes bigint,
  total_views bigint,
  holder_views bigint,
  reputation_score bigint
) as $$
begin
  return query
    select
      u.wallet_address,
      u.username,
      u.display_name,
      u.avatar_url,
      count(distinct p.id) as total_pastes,
      count(pv.id) as total_views,
      count(pv.id) filter (where pv.is_holder = true) as holder_views,
      count(pv.id) + count(pv.id) filter (where pv.is_holder = true) * 2 as reputation_score
    from users u
    join pastes p on p.user_id = u.id and p.is_public = true
    left join paste_views pv on pv.paste_id = p.id
    where u.wallet_address != 'guest'
    group by u.wallet_address, u.username, u.display_name, u.avatar_url
    having count(pv.id) > 0
    order by reputation_score desc
    limit limit_count;
end;
$$ language plpgsql security definer;
