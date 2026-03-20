import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";
import { checkPasteTokenBalance } from "@/lib/solana";

const HOLDER_THRESHOLD = BigInt(5_000_000) * BigInt(1_000_000_000);

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function hashIP(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  try {
    const { pasteId, viewerWallet } = await req.json();

    if (!pasteId) {
      return NextResponse.json({ error: "Missing pasteId" }, { status: 400 });
    }

    const supabase = getAdmin();
    const ip = getClientIP(req);
    const ipHash = hashIP(ip);

    // Fetch paste to check ownership (self-view exclusion)
    const { data: paste } = await supabase
      .from("pastes")
      .select("user_id, users(wallet_address)")
      .eq("id", pasteId)
      .single();

    if (!paste) {
      return NextResponse.json({ error: "Paste not found" }, { status: 404 });
    }

    // Exclude self-views
    const pasteData = paste as unknown as { user_id: string; users?: { wallet_address: string } };
    const ownerWallet = pasteData.users?.wallet_address;
    if (viewerWallet && ownerWallet && viewerWallet === ownerWallet) {
      return NextResponse.json({ counted: false, reason: "self-view" });
    }

    // Check if viewer is a $PASTE holder
    let isHolder = false;
    if (viewerWallet) {
      try {
        const balance = await checkPasteTokenBalance(viewerWallet);
        isHolder = balance >= HOLDER_THRESHOLD;
      } catch {
        // Ignore balance check failures
      }
    }

    // Insert view (dedup handled by unique index — will conflict on same IP+paste+day)
    const { error: insertError } = await supabase
      .from("paste_views")
      .insert({
        paste_id: pasteId,
        viewer_ip_hash: ipHash,
        viewer_wallet: viewerWallet || null,
        is_holder: isHolder,
      });

    if (insertError) {
      // Unique constraint violation = duplicate view today, that's fine
      if (insertError.code === "23505") {
        return NextResponse.json({ counted: false, reason: "duplicate" });
      }
      console.error("View insert error:", insertError);
      return NextResponse.json({ error: "Failed to record view" }, { status: 500 });
    }

    // Increment the view_count on the paste
    await supabase.rpc("increment_view_count", { paste_id_input: pasteId });

    return NextResponse.json({ counted: true, isHolder });
  } catch (error) {
    console.error("View tracking error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
