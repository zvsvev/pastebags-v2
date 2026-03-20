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

// ─── Analytics APIs ───────────────────────────────────────────────

export async function getLifetimeFees(tokenMint: string): Promise<string> {
  const url = new URL(`${BAGS_API_BASE}/token-launch/lifetime-fees`);
  url.searchParams.set("tokenMint", tokenMint);
  const res = await fetch(url.toString(), {
    headers: bagsHeaders(),
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error(`Bags lifetime-fees API error: ${res.status}`);
  const data = await res.json();
  return data.response; // lamports as string
}

export interface ClaimStat {
  username: string;
  pfp: string;
  royaltyBps: number;
  isCreator: boolean;
  wallet: string;
  totalClaimed: string;
  provider: string;
  providerUsername: string;
  twitterUsername: string;
  bagsUsername: string;
  isAdmin: boolean;
}

export async function getClaimStats(tokenMint: string): Promise<ClaimStat[]> {
  const url = new URL(`${BAGS_API_BASE}/token-launch/claim-stats`);
  url.searchParams.set("tokenMint", tokenMint);
  const res = await fetch(url.toString(), {
    headers: bagsHeaders(),
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error(`Bags claim-stats API error: ${res.status}`);
  const data = await res.json();
  return data.response;
}

export interface ClaimEvent {
  wallet: string;
  isCreator: boolean;
  amount: string;
  signature: string;
  timestamp: string;
}

export async function getClaimEvents(
  tokenMint: string,
  limit = 20
): Promise<ClaimEvent[]> {
  const url = new URL(`${BAGS_API_BASE}/fee-share/token/claim-events`);
  url.searchParams.set("tokenMint", tokenMint);
  url.searchParams.set("mode", "offset");
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", "0");
  const res = await fetch(url.toString(), {
    headers: bagsHeaders(),
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error(`Bags claim-events API error: ${res.status}`);
  const data = await res.json();
  return data.response?.events ?? [];
}

export interface Creator {
  username: string;
  pfp: string;
  royaltyBps: number;
  isCreator: boolean;
  wallet: string;
  provider: string;
  providerUsername: string;
  twitterUsername: string;
  bagsUsername: string;
  isAdmin: boolean;
}

export async function getTokenCreators(tokenMint: string): Promise<Creator[]> {
  const url = new URL(`${BAGS_API_BASE}/token-launch/creator/v3`);
  url.searchParams.set("tokenMint", tokenMint);
  const res = await fetch(url.toString(), {
    headers: bagsHeaders(),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Bags creators API error: ${res.status}`);
  const data = await res.json();
  return data.response;
}

// ─── Fee Sharing APIs ─────────────────────────────────────────────

export interface FeeShareTransaction {
  blockhash: { blockhash: string; lastValidBlockHeight: number };
  transaction: string;
}

export async function updateFeeShareConfig(body: {
  baseMint: string;
  basisPointsArray: number[];
  claimersArray: string[];
  payer: string;
}): Promise<{ transactions: FeeShareTransaction[] }> {
  const res = await fetch(`${BAGS_API_BASE}/fee-share/admin/update-config`, {
    method: "POST",
    headers: bagsHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Bags update-config API error: ${res.status}`);
  const data = await res.json();
  return data.response;
}

// ─── Social Identity API ──────────────────────────────────────────

export interface FeeShareWallet {
  provider: string;
  platformData: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string;
  };
  wallet: string;
}

export async function getFeeShareWallet(
  provider: string,
  username: string
): Promise<FeeShareWallet> {
  const url = new URL(`${BAGS_API_BASE}/token-launch/fee-share/wallet/v2`);
  url.searchParams.set("provider", provider);
  url.searchParams.set("username", username);
  const res = await fetch(url.toString(), {
    headers: bagsHeaders(),
    next: { revalidate: 600 },
  });
  if (!res.ok) throw new Error(`Bags fee-share wallet API error: ${res.status}`);
  const data = await res.json();
  return data.response;
}
