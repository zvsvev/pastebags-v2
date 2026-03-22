import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function getTaskPoints(taskType: string, hasBlueCheck: boolean): number {
  switch (taskType) {
    case "like_rt_announcement": return 1000;
    case "follow_pastebags": return 500;
    case "follow_cpcxrypto": return 500;
    case "quote_rt_latest": return 1000;
    case "creative_post": return hasBlueCheck ? 2000 : 1000;
    case "create_paste": return 1000;
    default: return 0;
  }
}

export async function POST(req: Request) {
  try {
    const { wallet, submissionId, action, hasBlueCheck } = await req.json();

    // Verify Admin
    // Using simple env variable for admin wallet address
    const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET;
    if (!adminWallet || wallet !== adminWallet) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!submissionId || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    // Get submission details
    const { data: sub } = await supabase
      .from("event_task_submissions")
      .select("*")
      .eq("id", submissionId)
      .single();

    if (!sub || sub.status !== "pending") {
      return NextResponse.json({ error: "Submission not pending or not found" }, { status: 404 });
    }

    if (action === "reject") {
        await supabase
          .from("event_task_submissions")
          .update({ status: "rejected", reviewed_at: new Date().toISOString() })
          .eq("id", submissionId);
          
        return NextResponse.json({ success: true, message: "Rejected" });
    }

    // Approve
    const points = getTaskPoints(sub.task_type, hasBlueCheck ?? false);

    // Update submission
    await supabase
      .from("event_task_submissions")
      .update({ 
          status: "approved", 
          has_blue_check: hasBlueCheck ?? false,
          reviewed_at: new Date().toISOString() 
      })
      .eq("id", submissionId);

    // Award points
    await supabase
      .from("event_points")
      .insert({
          participant_id: sub.participant_id,
          task_type: sub.task_type,
          points: points,
          metadata: { submission_id: submissionId }
      });

    return NextResponse.json({ success: true, message: "Approved and points awarded" });

  } catch (error: unknown) {
    console.error("Admin review error:", error);
    return NextResponse.json({ error: "Failed to review" }, { status: 500 });
  }
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const wallet = searchParams.get("wallet");
        const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET;
        
        if (!adminWallet || wallet !== adminWallet) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch pending submissions with user info
        const { data: submissions, error } = await supabase
            .from("event_task_submissions")
            .select(`
                *,
                event_participants:participant_id (wallet_address, x_username)
            `)
            .eq("status", "pending")
            .order("created_at", { ascending: true });
            
        if (error) throw error;
        
        return NextResponse.json(submissions);

    } catch (error: unknown) {
        console.error("Admin fetch error:", error);
        return NextResponse.json({ error: "Failed to load pending submissions" }, { status: 500 });
    }
}
