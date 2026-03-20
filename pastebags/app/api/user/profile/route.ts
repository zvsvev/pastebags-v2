import { NextRequest, NextResponse } from "next/server";
import { getUserByWallet } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const wallet = req.nextUrl.searchParams.get("wallet");
    if (!wallet) {
      return NextResponse.json({ error: "Missing wallet parameter" }, { status: 400 });
    }

    const user = await getUserByWallet(wallet);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
