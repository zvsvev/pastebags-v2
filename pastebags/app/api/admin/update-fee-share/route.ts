import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { updateFeeShareConfig } from "@/lib/bags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!;
const ADMIN_WALLET = process.env.ADMIN_WALLET!;
const LIQUIDITY_WALLET = process.env.LIQUIDITY_WALLET!;

const CREATOR_BPS = 6500; // 65% to creator
const LIQUIDITY_BPS = 1000; // 10% to compound liquidity
const AUTHOR_POOL_BPS = 2500; // 25% to top 5 authors
const TOP_N = 5;

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  try {
    const { adminWallet } = await req.json();

    // Verify the requester is the admin
    if (adminWallet !== ADMIN_WALLET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const supabase = getAdmin();

    // Get top N authors by reputation score
    const { data: leaderboard, error } = await supabase.rpc(
      "get_author_leaderboard",
      { limit_count: TOP_N }
    );

    if (error) {
      console.error("Leaderboard query error:", error);
      return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
    }

    // Start building the config arrays
    const claimersArray: string[] = [ADMIN_WALLET, LIQUIDITY_WALLET];
    const basisPointsArray: number[] = [CREATOR_BPS, LIQUIDITY_BPS];

    if (leaderboard && leaderboard.length > 0) {
      // Calculate total reputation score of top authors
      const totalScore = leaderboard.reduce(
        (sum: number, a: { reputation_score: number }) => sum + a.reputation_score,
        0
      );

      if (totalScore > 0) {
        // Calculate proportional bps for each author
        let assignedBps = 0;
        const authorEntries: { wallet: string; bps: number }[] = [];

        for (const author of leaderboard) {
          const bps = Math.floor(
            (author.reputation_score / totalScore) * AUTHOR_POOL_BPS
          );
          authorEntries.push({
            wallet: author.wallet_address,
            bps,
          });
          assignedBps += bps;
        }

        // Assign remainder to #1 author to ensure total = 10,000
        const remainder = AUTHOR_POOL_BPS - assignedBps;
        if (remainder > 0 && authorEntries.length > 0) {
          authorEntries[0].bps += remainder;
        }

        // Add authors to arrays
        for (const entry of authorEntries) {
          claimersArray.push(entry.wallet);
          basisPointsArray.push(entry.bps);
        }
      } else {
        // No views yet — give all author pool to creator
        basisPointsArray[0] += AUTHOR_POOL_BPS;
      }
    } else {
      // No authors qualified — give all author pool to creator
      basisPointsArray[0] += AUTHOR_POOL_BPS;
    }

    // Verify total = 10,000
    const total = basisPointsArray.reduce((s, b) => s + b, 0);
    if (total !== 10000) {
      return NextResponse.json(
        { error: `BPS total is ${total}, expected 10000` },
        { status: 500 }
      );
    }

    // Call Bags API to update fee share config
    const result = await updateFeeShareConfig({
      baseMint: TOKEN_MINT,
      basisPointsArray,
      claimersArray,
      payer: ADMIN_WALLET,
    });

    // Save reward snapshot to author_rewards table
    if (leaderboard && leaderboard.length > 0) {
      const now = new Date();
      const periodStart = new Date(now);
      periodStart.setDate(periodStart.getDate() - 30); // last 30 days

      const rewardRows = leaderboard.map(
        (author: { wallet_address: string; total_views: number; holder_weighted_views?: number; reputation_score: number }, i: number) => ({
          wallet_address: author.wallet_address,
          period_start: periodStart.toISOString().split("T")[0],
          period_end: now.toISOString().split("T")[0],
          total_views: author.total_views,
          holder_weighted_views: author.holder_weighted_views ?? 0,
          rank: i + 1,
          basis_points:
            basisPointsArray[i + 2] ?? 0, // offset by creator + liquidity
        })
      );

      await supabase.from("author_rewards").insert(rewardRows);
    }

    return NextResponse.json({
      success: true,
      config: {
        claimers: claimersArray.map((w, i) => ({
          wallet: w,
          bps: basisPointsArray[i],
          pct: `${(basisPointsArray[i] / 100).toFixed(1)}%`,
        })),
        totalBps: total,
      },
      // Return the unsigned transactions for the admin to sign
      transactions: result.transactions,
    });
  } catch (error) {
    console.error("Fee share update error:", error);
    return NextResponse.json({ error: "Failed to update fee share config" }, { status: 500 });
  }
}
