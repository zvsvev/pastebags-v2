import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  try {
    const { wallet } = await req.json();
    if (!wallet) return NextResponse.json({ error: "Wallet required" }, { status: 400 });

    // Find the token by slug or unlocked ticker
    const { data: token } = await supabase
      .from("tokens")
      .select("id")
      .or(`slug.eq.${params.slug},and(ticker_slug_unlocked.eq.true,name.ilike.${params.slug})`)
      .single();

    if (!token) return NextResponse.json({ error: "Token not found" }, { status: 404 });

    // Toggle upvote
    const { data: existing } = await supabase
      .from("token_upvotes")
      .select("id")
      .match({ token_id: token.id, user_wallet: wallet })
      .single();

    if (existing) {
      const { error } = await supabase.from("token_upvotes").delete().match({ id: existing.id });
      if (error) throw error;
      return NextResponse.json({ action: "removed" });
    } else {
      const { error } = await supabase.from("token_upvotes").insert({ token_id: token.id, user_wallet: wallet });
      if (error) throw error;
      return NextResponse.json({ action: "added" });
    }
  } catch (error: unknown) {
    console.error("Upvote error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
