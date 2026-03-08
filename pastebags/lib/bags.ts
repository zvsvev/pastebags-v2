// Server-side Bags API helper — never import this in client components
const BAGS_API_BASE = "https://public-api-v2.bags.fm/api/v1";
const BAGS_API_KEY = process.env.BAGS_API_KEY!;

function bagsHeaders() {
  return {
    "x-api-key": BAGS_API_KEY,
    "Content-Type": "application/json",
  };
}

export interface PoolInfo {
  price: number;
  price_24h_change: number;
  volume_24h: number;
  market_cap: number;
  liquidity: number;
}

export async function getPastePool(tokenMint: string): Promise<PoolInfo> {
  const res = await fetch(`${BAGS_API_BASE}/pools/token/${tokenMint}`, {
    headers: bagsHeaders(),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Bags pool API error: ${res.status}`);
  return res.json();
}

export interface TradeQuote {
  inputAmount: number;
  outputAmount: number;
  priceImpact: number;
  fee: number;
}

export async function getTradeQuote(
  inputMint: string,
  outputMint: string,
  amount: number // in lamports
): Promise<TradeQuote> {
  const url = new URL(`${BAGS_API_BASE}/trade/quote`);
  url.searchParams.set("inputMint", inputMint);
  url.searchParams.set("outputMint", outputMint);
  url.searchParams.set("amount", String(amount));

  const res = await fetch(url.toString(), { headers: bagsHeaders() });
  if (!res.ok) throw new Error(`Bags quote API error: ${res.status}`);
  return res.json();
}

export interface SwapResult {
  transaction: string; // base64-encoded serialized transaction
  blockhash: string;
}

export async function buildSwapTransaction(body: {
  inputMint: string;
  outputMint: string;
  amount: number;
  walletAddress: string;
  slippageBps: number;
}): Promise<SwapResult> {
  const res = await fetch(`${BAGS_API_BASE}/trade/swap`, {
    method: "POST",
    headers: bagsHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Bags swap API error: ${res.status}`);
  return res.json();
}
