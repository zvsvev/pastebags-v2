import { NextRequest, NextResponse } from "next/server";
import { getTradeQuote } from "@/lib/bags";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const inputMint = searchParams.get("inputMint");
  const outputMint = searchParams.get("outputMint");
  const amount = searchParams.get("amount");

  if (!inputMint || !outputMint || !amount) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  try {
    const quote = await getTradeQuote(inputMint, outputMint, Number(amount));
    return NextResponse.json(quote);
  } catch (error) {
    console.error("trade/quote error:", error);
    return NextResponse.json({ error: "Failed to get quote" }, { status: 500 });
  }
}
