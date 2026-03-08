import { NextRequest, NextResponse } from "next/server";
import { buildSwapTransaction } from "@/lib/bags";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { inputMint, outputMint, amount, walletAddress, slippageBps } = body;

    if (!inputMint || !outputMint || !amount || !walletAddress) {
      return NextResponse.json({ error: "Missing params" }, { status: 400 });
    }

    const result = await buildSwapTransaction({
      inputMint,
      outputMint,
      amount,
      walletAddress,
      slippageBps: slippageBps ?? 100,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("trade/swap error:", error);
    return NextResponse.json({ error: "Failed to build swap tx" }, { status: 500 });
  }
}
