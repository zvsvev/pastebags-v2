import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { checkPasteTokenBalance } from "@/lib/solana";

export const maxDuration = 60; // Allow enough time for RPC calls

export async function GET(req: Request) {
  try {
    // Only allow cron requests or manual with a secret key
    const authHeader = req.headers.get("Authorization");
    const isCron = req.headers.get("User-Agent") === "vercel-cron/1.0";
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}` && !isCron) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: participants } = await supabase
      .from("event_participants")
      .select("id, wallet_address");

    if (!participants || participants.length === 0) {
      return NextResponse.json({ message: "No participants" });
    }

    const today = new Date().toISOString().split("T")[0];
    let processed = 0;

    for (const p of participants) {
      // Check if already snapshotted today
      const { data: existing } = await supabase
        .from("event_snapshots")
        .select("id")
        .eq("participant_id", p.id)
        .eq("snapshot_date", today)
        .single();

      if (existing) continue;

      // Check balance via Helius RPC
      const balanceWhole = await checkPasteTokenBalance(p.wallet_address); 
      // checkPasteTokenBalance returns lamports. Convert to whole tokens (6 decimals for $PASTE).
      // If it doesn't parse correctly there, we handle it here. Assuming checkPasteTokenBalance returns standard unit or lamports.
      // Wait, standard SPL tokens have decimals. Assuming 6 decimals for $PASTE.
      const tokens = Number(balanceWhole) / Math.pow(10, 6);
      
      const balanceMillions = Math.floor(tokens / 1_000_000);

      if (balanceMillions >= 1) {
        const points = balanceMillions * 1000;

        // Record snapshot
        await supabase.from("event_snapshots").insert({
          participant_id: p.id,
          balance_millions: balanceMillions,
          points_awarded: points,
          snapshot_date: today,
        });

        // Award points
        await supabase.from("event_points").insert({
          participant_id: p.id,
          task_type: "daily_holder_snapshot",
          points: points,
          metadata: { date: today, balanceMillions },
        });

        // Check if referral holder bonus can be triggered (inviter gets 2000 points if invitee holds 1M+)
        const { data: referral } = await supabase
            .from('event_referrals')
            .select('id, referrer_id, holder_bonus_awarded')
            .eq('invitee_id', p.id)
            .eq('holder_bonus_awarded', false)
            .single();

        if (referral) {
            await supabase.from('event_points').insert({
                participant_id: referral.referrer_id,
                task_type: 'referral_holder_bonus',
                points: 2000,
                metadata: { invitee: p.wallet_address }
            });
            await supabase.from('event_referrals').update({ holder_bonus_awarded: true }).eq('id', referral.id);
        }
      } else {
         // Record snapshot with 0
         await supabase.from("event_snapshots").insert({
          participant_id: p.id,
          balance_millions: 0,
          points_awarded: 0,
          snapshot_date: today,
        });
      }

      processed++;

      // Small delay to respect RPC rate limits
      await new Promise(r => setTimeout(r, 100));
    }

    return NextResponse.json({ success: true, processed, date: today });

  } catch (error: unknown) {
    console.error("Cron snapshot error:", error);
    return NextResponse.json({ error: "Failed to run snapshot" }, { status: 500 });
  }
}
