import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { wallet, taskType } = await req.json();

    if (!wallet || !taskType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Must be task 2, 3, or 4
    if (!["like_rt_announcement", "follow_pastebags", "follow_cpcxrypto"].includes(taskType)) {
       return NextResponse.json({ error: "Invalid task type for direct claim" }, { status: 400 });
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

    // Check if already submitted/claimed ever
    const { data: existing } = await supabase
      .from("event_task_submissions")
      .select("id")
      .eq("participant_id", p.id)
      .eq("task_type", taskType)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "Task already claimed or pending review" }, { status: 400 });
    }

    // Insert pending submission (no link needed, admin verifies by checking the user's handle)
    const { error: insertError } = await supabase
      .from("event_task_submissions")
      .insert({
        participant_id: p.id,
        task_type: taskType,
        proof_link: "self-verify",
        status: "pending",
      });

    if (insertError) throw insertError;
    
    // Check referral
    const { data: referral } = await supabase
        .from('event_referrals')
        .select('id, referrer_id, base_points_awarded')
        .eq('invitee_id', p.id)
        .eq('base_points_awarded', false)
        .single();
        
    if (referral) {
        // Award 1000 points to referrer
        await supabase.from('event_points').insert({
            participant_id: referral.referrer_id,
            task_type: 'referral_base',
            points: 1000,
            metadata: { invitee: p.x_username }
        });
        
        await supabase.from('event_referrals').update({ base_points_awarded: true }).eq('id', referral.id);
    }

    return NextResponse.json({ success: true, message: "Claimed, pending review" });

  } catch (error: unknown) {
    console.error("Claim task error:", error);
    return NextResponse.json({ error: "Failed to claim task" }, { status: 500 });
  }
}
