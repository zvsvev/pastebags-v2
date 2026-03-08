import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkPasteTokenBalance } from "@/lib/solana";

const HOLDER_THRESHOLD = BigInt(5_000_000) * BigInt(1_000_000_000);

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const { pasteId, walletAddress, title, content, slug, isPublic, expiresAt } = await req.json();

  if (!pasteId || !walletAddress) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabaseAdmin = getAdmin();

  // Look up user by wallet
  const { data: user } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("wallet_address", walletAddress)
    .single();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify ownership and get current slug
  const { data: currentPaste } = await supabaseAdmin
    .from("pastes")
    .select("user_id, slug")
    .eq("id", pasteId)
    .single();

  if (!currentPaste || currentPaste.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // If slug is changing, require holder status
  const incomingSlug = slug?.trim() || currentPaste.slug;
  if (incomingSlug !== currentPaste.slug) {
    const balance = await checkPasteTokenBalance(walletAddress);
    if (balance < HOLDER_THRESHOLD) {
      return NextResponse.json(
        { error: "Custom slugs require holding 5M $PASTE" },
        { status: 403 }
      );
    }
  }

  const { data, error } = await supabaseAdmin
    .from("pastes")
    .update({
      title: title.trim(),
      content,
      slug: incomingSlug,
      is_public: isPublic ?? true,
      expires_at: expiresAt ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", pasteId)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "That slug is already taken. Try a different one." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
