import { NextResponse } from "next/server";
import {
  getPastePool,
  getLifetimeFees,
  getClaimStats,
  getClaimEvents,
  getTokenCreators,
} from "@/lib/bags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!;

export async function GET() {
  try {
    // Fetch all data in parallel
    const [pool, lifetimeFees, claimStats, claimEvents, creators] =
      await Promise.allSettled([
        getPastePool(TOKEN_MINT),
        getLifetimeFees(TOKEN_MINT),
        getClaimStats(TOKEN_MINT),
        getClaimEvents(TOKEN_MINT, 10),
        getTokenCreators(TOKEN_MINT),
      ]);

    return NextResponse.json({
      pool: pool.status === "fulfilled" ? pool.value : null,
      lifetimeFees: lifetimeFees.status === "fulfilled" ? lifetimeFees.value : null,
      claimStats: claimStats.status === "fulfilled" ? claimStats.value : null,
      claimEvents: claimEvents.status === "fulfilled" ? claimEvents.value : null,
      creators: creators.status === "fulfilled" ? creators.value : null,
    });
  } catch (error) {
    console.error("Token stats error:", error);
    return NextResponse.json({ error: "Failed to fetch token stats" }, { status: 500 });
  }
}
