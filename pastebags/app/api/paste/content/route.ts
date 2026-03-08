import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const { slug, walletAddress } = await req.json();

  if (!slug || !walletAddress) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabaseAdmin = getAdmin();

  const { data: paste } = await supabaseAdmin
    .from("pastes")
    .select("*, users(wallet_address, username)")
    .eq("slug", slug)
    .single();

  if (!paste) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (paste.is_public) {
    return NextResponse.json({ error: "Paste is public" }, { status: 400 });
  }

  // Only the owner can fetch private paste content
  if (paste.users?.wallet_address !== walletAddress) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(paste);
}
