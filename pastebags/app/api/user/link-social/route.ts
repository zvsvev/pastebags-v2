import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getFeeShareWallet } from "@/lib/bags";

function getAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  try {
    const { walletAddress, provider, username } = await req.json();

    if (!walletAddress || !provider || !username) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Call Bags API to verify wallet
    try {
      const bagsProfile = await getFeeShareWallet(provider, username);
      
      if (!bagsProfile || !bagsProfile.wallet) {
        return NextResponse.json({ error: "Could not find profile on Bags network" }, { status: 404 });
      }

      // Exact match verify
      if (bagsProfile.wallet.toLowerCase() !== walletAddress.toLowerCase()) {
        return NextResponse.json(
          { 
            error: "Wallet mismatch", 
            details: `Bags account ${username} is connected to a different wallet (${bagsProfile.wallet.slice(0, 4)}...${bagsProfile.wallet.slice(-4)})` 
          }, 
          { status: 403 }
        );
      }

      // Extract the interesting data
      const platformData = bagsProfile.platformData || {};
      const actualUsername = platformData.username || username;
      const display_name = platformData.display_name || null;
      const avatar_url = platformData.avatar_url || null;

      const supabase = getAdmin();

      // Update user in our database
      const { error } = await supabase
        .from("users")
        .update({
          username: actualUsername,
          display_name,
          avatar_url,
        })
        .eq("wallet_address", walletAddress);

      if (error) {
        console.error("Supabase update error:", error);
        return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        profile: {
          username: actualUsername,
          display_name,
          avatar_url,
        }
      });
      
    } catch (apiError: any) {
      console.error("Bags API verification failed:", apiError);
      return NextResponse.json(
        { error: "Verification failed. Ensure your social account is linked on bags.fm" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Link social error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
