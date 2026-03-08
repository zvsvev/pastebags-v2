import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const { pasteId, walletAddress } = await req.json();

  if (!pasteId || !walletAddress) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabaseAdmin = getAdmin();

  // Look up the user by wallet
  const { data: user } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("wallet_address", walletAddress)
    .single();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check paste ownership
  const { data: paste } = await supabaseAdmin
    .from("pastes")
    .select("user_id")
    .eq("id", pasteId)
    .single();

  if (!paste || paste.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Delete with admin client (bypasses RLS)
  const { error } = await supabaseAdmin.from("pastes").delete().eq("id", pasteId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
