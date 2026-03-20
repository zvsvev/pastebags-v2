import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export interface LeaderboardEntry {
  rank: number;
  wallet_address: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  total_pastes: number;
  total_views: number;
  holder_views: number;
  reputation_score: number;
  fee_share_bps: number;
}

export async function GET() {
  try {
    const supabase = getAdmin();

    // Aggregate views per author via paste_views → pastes → users
    // Reputation score = unique_views + (holder_views × 2) = holder views count 3x total
    const { data, error } = await supabase.rpc("get_author_leaderboard", {
      limit_count: 20,
    });

    if (error) {
      console.error("Leaderboard query error:", error);
      return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
    }

    // Calculate fee share for top 5 (proportional to reputation score)
    const TOP_N = 5;
    const AUTHOR_POOL_BPS = 2500; // 25%
    const top5 = (data ?? []).slice(0, TOP_N);
    const totalScore = top5.reduce((sum: number, a: { reputation_score: number }) => sum + a.reputation_score, 0);

    const entries: LeaderboardEntry[] = (data ?? []).map((row: {
      wallet_address: string;
      username: string | null;
      display_name: string | null;
      avatar_url: string | null;
      total_pastes: number;
      total_views: number;
      holder_views: number;
      reputation_score: number;
    }, i: number) => {
      let feeBps = 0;
      if (i < TOP_N && totalScore > 0) {
        feeBps = Math.floor((row.reputation_score / totalScore) * AUTHOR_POOL_BPS);
      }
      return {
        rank: i + 1,
        wallet_address: row.wallet_address,
        username: row.username,
        display_name: row.display_name,
        avatar_url: row.avatar_url,
        total_pastes: row.total_pastes,
        total_views: row.total_views,
        holder_views: row.holder_views,
        reputation_score: row.reputation_score,
        fee_share_bps: feeBps,
      };
    });

    // Fix rounding: ensure top 5 bps sum to exactly AUTHOR_POOL_BPS
    if (entries.length > 0 && totalScore > 0) {
      const top5Entries = entries.slice(0, TOP_N);
      const bpsSum = top5Entries.reduce((s, e) => s + e.fee_share_bps, 0);
      const remainder = AUTHOR_POOL_BPS - bpsSum;
      if (remainder > 0) {
        top5Entries[0].fee_share_bps += remainder;
      }
    }

    return NextResponse.json({
      entries,
      meta: {
        authorPoolBps: AUTHOR_POOL_BPS,
        topN: TOP_N,
        totalScore,
      },
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
