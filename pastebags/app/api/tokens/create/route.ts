import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { ca } = await req.json();

    if (!ca || typeof ca !== "string" || ca.length < 32) {
      return NextResponse.json({ error: "Invalid Solana Contract Address" }, { status: 400 });
    }

    // Check if CA already exists
    const { data: existingToken } = await supabase
      .from("tokens")
      .select("slug")
      .eq("ca", ca)
      .single();

    if (existingToken) {
      return NextResponse.json({ slug: existingToken.slug });
    }

    // Fetch Token Data from DexScreener
    const dsRes = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${ca}`);
    const dsData = await dsRes.json();

    let name = "Unknown Token";
    let price = "0";

    if (dsData.pairs && dsData.pairs.length > 0) {
      const pair = dsData.pairs[0];
      name = pair.baseToken.name;
      price = pair.priceUsd;
    }

    // Generate unique 6-char slug
    let slug = "";
    let isUnique = false;
    for (let i = 0; i < 5; i++) { // retry 5 times
      slug = Math.random().toString(36).substring(2, 8);
      const { data: collision } = await supabase
        .from("tokens")
        .select("id")
        .eq("slug", slug)
        .single();
      if (!collision) {
        isUnique = true;
        break;
      }
    }

    if (!isUnique) {
      return NextResponse.json({ error: "Failed to generate unique slug" }, { status: 500 });
    }

    const { data, error } = await supabase
      .from("tokens")
      .insert({
        ca,
        slug,
        name,
        price,
        description: null, // DexScreener doesn't typically provide this easily without scraping
      })
      .select("slug")
      .single();

    if (error) {
      console.error("Tokens insert error:", error);
      return NextResponse.json({ error: "Failed to save token" }, { status: 500 });
    }

    return NextResponse.json({ slug: data.slug });

  } catch (error) {
    console.error("Create token error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
