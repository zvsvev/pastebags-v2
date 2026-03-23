import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const wallet = searchParams.get("wallet");

    // Get all participants with their total points
    // Note: In Supabase RPC or view would be better for scale, but standard query works for hackathon size
    const { data: participants, error: pError } = await supabase
      .from("event_participants")
      .select("id, wallet_address, x_username");

    if (pError) throw pError;

    const { data: points, error: tError } = await supabase
      .from("event_points")
      .select("participant_id, points");

    if (tError) throw tError;

    // Aggregate points
    const pointMap: Record<string, number> = {};
    for (const p of points) {
      pointMap[p.participant_id] = (pointMap[p.participant_id] || 0) + p.points;
    }

    // Build leaderboard array
    let leaderboard = participants.map((p) => ({
      id: p.id,
      wallet: p.wallet_address,
      xUsername: p.x_username,
      points: pointMap[p.id] || 0,
    }));

    // Sort descending
    leaderboard = leaderboard.sort((a, b) => b.points - a.points);

    // Apply ranking
    const ranked = leaderboard.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));

    const top10 = ranked.slice(0, 10);
    let userPosition = null;

    if (wallet) {
      userPosition = ranked.find((u) => u.wallet === wallet) || null;
    }

    let completedTasks: { type: string, completedAt: string, status?: string }[] = [];
    let userPointsHistory: { taskType: string, points: number, createdAt: string }[] = [];

    if (userPosition) {
        const { data: pData } = await supabase.from("event_participants").select("referral_code").eq("id", userPosition.id).single();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (pData) (userPosition as any).referralCode = pData.referral_code;

        const { data: subs } = await supabase.from("event_task_submissions").select("task_type, created_at, status").eq("participant_id", userPosition.id);
        if (subs) {
            completedTasks = subs.map(s => ({
                type: s.task_type,
                completedAt: s.created_at,
                status: s.status
            }));
        }

        const { data: userPts } = await supabase
            .from("event_points")
            .select("task_type, points, created_at")
            .eq("participant_id", userPosition.id)
            .order("created_at", { ascending: false });
            
        if (userPts) {
            userPointsHistory = userPts.map(p => ({
                taskType: p.task_type,
                points: p.points,
                createdAt: p.created_at
            }));
        }
    }

    return NextResponse.json({
      top10,
      userPosition,
      totalParticipants: ranked.length,
      completedTasks,
      userPointsHistory
    });

  } catch (error: unknown) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Failed to load leaderboard" }, { status: 500 });
  }
}
