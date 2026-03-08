import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paste_id, tipper_wallet, creator_wallet, amount_sol, platform_fee_sol, tx_signature } = body;

    if (!paste_id || !tipper_wallet || !creator_wallet || !amount_sol || !platform_fee_sol || !tx_signature) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const { data, error } = await supabase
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
