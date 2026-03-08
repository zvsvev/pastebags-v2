"use client";

import { useState } from "react";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { getConnection } from "@/lib/solana";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";
const SOL_MINT = "So11111111111111111111111111111111111111112";
const TOKEN_PAGE = `https://bags.fm/${TOKEN_MINT}`;

interface BuyPasteWidgetProps {
  onSuccess?: () => void;
}

export default function BuyPasteWidget({ onSuccess }: BuyPasteWidgetProps) {
  const { user, sendTransaction } = usePrivy();
  const [solAmount, setSolAmount] = useState("0.1");
  const [quote, setQuote] = useState<{ outputAmount: number; priceImpact: number } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const walletAddress = user?.linkedAccounts?.find((a) => a.type === "wallet")?.address;

  const fetchQuote = async () => {
    const sol = parseFloat(solAmount);
    if (!sol || sol <= 0) return;

    setQuoteLoading(true);
    setError(null);
    try {
      const lamports = Math.round(sol * LAMPORTS_PER_SOL);
      const res = await fetch(`/api/trade/quote?inputMint=${SOL_MINT}&outputMint=${TOKEN_MINT}&amount=${lamports}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setQuote(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch quote");
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!walletAddress) return;
    const sol = parseFloat(solAmount);
    if (!sol || sol <= 0) return;

    setSwapping(true);
    setError(null);
    try {
      const lamports = Math.round(sol * LAMPORTS_PER_SOL);
      const res = await fetch("/api/trade/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputMint: SOL_MINT,
          outputMint: TOKEN_MINT,
          amount: lamports,
          walletAddress,
          slippageBps: 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Deserialize and send transaction
      const { Transaction } = await import("@solana/web3.js");
      const txBuffer = Buffer.from(data.transaction, "base64");
      const tx = Transaction.from(txBuffer);
      const connection = getConnection();

      // @ts-expect-error Privy sendTransaction
      await sendTransaction(tx, connection);

      setSuccess(true);
      onSuccess?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Swap failed");
    } finally {
      setSwapping(false);
    }
  };

  if (success) {
    return (
      <div
        className="card"
        style={{
          padding: "20px",
          background: "var(--positive-muted)",
          border: "1px solid var(--positive)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <span style={{ fontSize: 32 }}>🎉</span>
        <p style={{ fontWeight: 600, color: "var(--positive)" }}>$PASTE purchased!</p>
        <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Refresh to see your holder badge.</p>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        background: "var(--accent-muted)",
        border: "1px solid var(--accent)",
      }}
    >
      <div>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
          Unlock Premium Features
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
          Hold $PASTE to unlock custom slugs and holder badges.
        </p>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="input"
          type="number"
          min="0.001"
          step="0.01"
          value={solAmount}
          onChange={(e) => { setSolAmount(e.target.value); setQuote(null); }}
          placeholder="SOL amount"
          style={{ flex: 1, fontFamily: "JetBrains Mono, monospace" }}
        />
        <button className="btn-ghost" onClick={fetchQuote} disabled={quoteLoading} style={{ whiteSpace: "nowrap" }}>
          {quoteLoading ? "..." : "Get Quote"}
        </button>
      </div>

      {quote && (
        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "10px 14px",
            fontSize: 13,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-secondary)" }}>You receive</span>
            <span style={{ fontWeight: 600, color: "var(--positive)", fontFamily: "JetBrains Mono, monospace" }}>
              ~{quote.outputAmount.toLocaleString()} $PASTE
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-secondary)" }}>Price impact</span>
            <span style={{ color: quote.priceImpact > 3 ? "var(--negative)" : "var(--text-muted)" }}>
              {quote.priceImpact.toFixed(2)}%
            </span>
          </div>
        </div>
      )}

      {error && (
        <p style={{ fontSize: 12, color: "var(--negative)", background: "var(--negative-muted)", padding: "8px 12px", borderRadius: 8 }}>
          {error}
        </p>
      )}

      <button
        className="btn-primary"
        onClick={handleBuy}
        disabled={swapping || !walletAddress || !parseFloat(solAmount)}
        style={{ width: "100%", fontSize: 14 }}
      >
        {swapping ? (
          <>
            <svg className="spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
              <path d="M12 2a10 10 0 0 1 10 10" />
            </svg>
            Swapping...
          </>
        ) : `Buy $PASTE`}
      </button>

      <a
        href={TOKEN_PAGE}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", textDecoration: "none" }}
      >
        Or buy on Bags.fm →
      </a>
    </div>
  );
}
