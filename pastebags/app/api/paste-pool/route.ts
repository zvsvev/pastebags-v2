import { NextResponse } from "next/server";
import { getPastePool } from "@/lib/bags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!;

export async function GET() {
  try {
    const data = await getPastePool(TOKEN_MINT);
    return NextResponse.json(data);
  } catch (error) {
    console.error("paste-pool error:", error);
    return NextResponse.json({ error: "Failed to fetch price" }, { status: 500 });
  }
}
