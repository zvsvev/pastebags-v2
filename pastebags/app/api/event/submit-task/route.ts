import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { wallet, taskType, proofLink } = await req.json();

    if (!wallet || !taskType || !proofLink) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get participant ID
    const { data: p } = await supabase
      .from("event_participants")
      .select("id, x_username")
      .eq("wallet_address", wallet)
      .single();

    if (!p) {
      return NextResponse.json({ error: "Not registered for event" }, { status: 404 });
    }

    // For once-a-day tasks (5, 6, 8), check if already submitted or pending today.
    // Daily reset is 23:59 UTC, so checking the current UTC date is sufficient.
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    
    // Select any submission for this task type today
    const { data: existing } = await supabase
      .from("event_task_submissions")
      .select("id")
      .eq("participant_id", p.id)
      .eq("task_type", taskType)
      .gte("created_at", `${today}T00:00:00Z`)
      .lte("created_at", `${today}T23:59:59Z`)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "Already submitted this task today" }, { status: 400 });
    }

    // Insert new pending submission
    const { error: insertError } = await supabase
      .from("event_task_submissions")
      .insert({
        participant_id: p.id,
        task_type: taskType,
        proof_link: proofLink,
        status: "pending",
      });

    if (insertError) throw insertError;

    // Check if referral can be partially triggered
    // Trigger "friend completed 1 task" if not already done
    const { data: referral } = await supabase
        .from('event_referrals')
        .select('id, referrer_id, base_points_awarded')
        .eq('invitee_id', p.id)
        .eq('base_points_awarded', false)
        .single();
        
    if (referral) {
        // Award 1000 points to referrer for completing simple task
        await supabase.from('event_points').insert({
            participant_id: referral.referrer_id,
            task_type: 'referral_base',
            points: 1000,
            metadata: { invitee: p.x_username }
        });
        
        await supabase.from('event_referrals').update({ base_points_awarded: true }).eq('id', referral.id);
    }

    return NextResponse.json({ success: true, message: "Submitted for review" });

  } catch (error: unknown) {
    console.error("Submit task error:", error);
    return NextResponse.json({ error: "Failed to submit task" }, { status: 500 });
  }
}
