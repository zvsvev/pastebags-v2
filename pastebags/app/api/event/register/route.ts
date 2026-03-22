import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function generateReferralCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(req: Request) {
  try {
    const { wallet, xUsername, referralCode } = await req.json();

    if (!wallet || !xUsername) {
      return NextResponse.json({ error: "Wallet and X username required" }, { status: 400 });
    }

    // Check if already registered
    const { data: existing } = await supabase
      .from("event_participants")
      .select("*")
      .eq("wallet_address", wallet)
      .single();

    if (existing) {
      return NextResponse.json(existing);
    }

    // Handle referral tracking
    let referredBy = null;
    if (referralCode) {
      const { data: referrer } = await supabase
        .from("event_participants")
        .select("id")
        .eq("referral_code", referralCode)
        .single();
        
      if (referrer) {
        referredBy = referrer.id;
      }
    }

    let newCode = generateReferralCode();
    // Ensure uniqueness (simple retry logic)
    for (let i = 0; i < 3; i++) {
        const { count } = await supabase.from("event_participants").select("*", { count: 'exact', head: true }).eq("referral_code", newCode);
        if (count === 0) break;
        newCode = generateReferralCode();
    }

    // Insert user
    const { data: newUser, error: insertError } = await supabase
      .from("event_participants")
      .insert({
        wallet_address: wallet,
        x_username: xUsername.replace("@", ""),
        referral_code: newCode,
        referred_by: referredBy,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Record referral pending state
    if (referredBy) {
      await supabase.from("event_referrals").insert({
        referrer_id: referredBy,
        invitee_id: newUser.id,
      });
    }

    return NextResponse.json(newUser);

  } catch (error: unknown) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Failed to register" }, { status: 500 });
  }
}
