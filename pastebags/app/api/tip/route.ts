import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyTipTransaction } from "@/lib/solana";

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

const MIN_TIP_SOL = 0.01;
const TREASURY_WALLET = process.env.NEXT_PUBLIC_PLATFORM_TREASURY_WALLET!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paste_id, tipper_wallet, creator_wallet, amount_sol, platform_fee_sol, tx_signature } = body;

    if (!paste_id || !tipper_wallet || !creator_wallet || !amount_sol || !platform_fee_sol || !tx_signature) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Minimum tip check
    if (amount_sol < MIN_TIP_SOL) {
      return NextResponse.json({ error: `Minimum tip is ${MIN_TIP_SOL} SOL` }, { status: 400 });
    }

    const supabaseAdmin = getAdmin();

    // Reject duplicate transactions
    const { data: existing } = await supabaseAdmin
      .from("tips")
      .select("id")
      .eq("tx_signature", tx_signature)
      .single();

    if (existing) {
      return NextResponse.json({ error: "Transaction already recorded" }, { status: 409 });
    }

    // Verify the transaction actually happened on-chain
    const verification = await verifyTipTransaction(
      tx_signature,
      tipper_wallet,
      creator_wallet,
      TREASURY_WALLET,
      amount_sol
    );

    if (!verification.valid) {
      return NextResponse.json({ error: `Invalid transaction: ${verification.reason}` }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("tips")
      .insert({ paste_id, tipper_wallet, creator_wallet, amount_sol, platform_fee_sol, tx_signature })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, tip: data });
  } catch (error) {
    console.error("tip record error:", error);
    return NextResponse.json({ error: "Failed to save tip" }, { status: 500 });
  }
}
