import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { nanoid } from "nanoid";
import { checkPasteTokenBalance } from "@/lib/solana";

const HOLDER_THRESHOLD = BigInt(5_000_000) * BigInt(1_000_000_000);

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const { walletAddress, title, content, slug, isPublic, expiresAt } = await req.json();

  if (!walletAddress || !title || content === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabaseAdmin = getAdmin();

  // Get or create user
  let { data: user } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("wallet_address", walletAddress)
    .single();

  if (!user) {
    const { data: created } = await supabaseAdmin
      .from("users")
      .insert({ wallet_address: walletAddress })
      .select("id")
      .single();
    user = created;
  }

  if (!user) {
    return NextResponse.json({ error: "Failed to resolve user" }, { status: 500 });
  }

  // Determine final slug — custom slug requires holder status
  let finalSlug = nanoid(5);
  if (slug?.trim()) {
    const balance = await checkPasteTokenBalance(walletAddress);
    if (balance < HOLDER_THRESHOLD) {
      return NextResponse.json(
        { error: "Custom slugs require holding 5M $PASTE" },
        { status: 403 }
      );
    }
    finalSlug = slug.trim();
  }

  const { data, error } = await supabaseAdmin
    .from("pastes")
    .insert({
      user_id: user.id,
      title: title.trim(),
      content,
      slug: finalSlug,
      is_public: isPublic ?? true,
      expires_at: expiresAt ?? null,
    })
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
