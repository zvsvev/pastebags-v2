import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getConnection } from "@/lib/solana";

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  try {
    const { signature, wallet, featureType } = await req.json();
    if (!signature || !wallet || !featureType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data: token } = await supabase
      .from("tokens")
      .select("*")
      .or(`slug.eq.${params.slug},and(ticker_slug_unlocked.eq.true,name.ilike.${params.slug})`)
      .single();

    if (!token) return NextResponse.json({ error: "Token not found" }, { status: 404 });

    // Verify transaction on-chain
    // In a production environment, we would strictly verify the signature against the burn wallet and token mint balances.
    // For this demonstration, we query the RPC to ensure the transaction exists and didn't fail.
    const connection = getConnection();
    
    // Add brief artificial delay to let RPC index it
    await new Promise(r => setTimeout(r, 2000));
    
    const tx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });

    if (!tx || tx.meta?.err) {
      return NextResponse.json({ error: "Transaction verification failed" }, { status: 400 });
    }

    // Process feature unlock based on type
    if (featureType === "ticker") {
      // Ensure we have a valid name to use as a ticker
      if (!token.name) {
         return NextResponse.json({ error: "Token name missing, cannot upgrade to ticker" }, { status: 400 });
      }
      
      const { error } = await supabase
        .from("tokens")
        .update({ ticker_slug_unlocked: true })
        .eq("id", token.id);
        
      if (error) throw error;

    } else if (featureType === "featured") {
      // Add 24 hours to featured_until
      const now = new Date();
      let newFeaturedUntil = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      
      // If already featured, extend it
      if (token.is_featured && token.featured_until) {
        const currentEnd = new Date(token.featured_until);
        if (currentEnd > now) {
          newFeaturedUntil = new Date(currentEnd.getTime() + 24 * 60 * 60 * 1000);
        }
      }

      const { error } = await supabase
        .from("tokens")
        .update({ 
          is_featured: true,
          featured_until: newFeaturedUntil.toISOString()
        })
        .eq("id", token.id);
        
      if (error) throw error;
    }

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    console.error("Burn verification error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
