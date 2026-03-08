"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { getConnection } from "@/lib/solana";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";
const SOL_MINT = "So11111111111111111111111111111111111111112";
const TOKEN_PAGE = `https://bags.fm/${TOKEN_MINT}`;

interface BuyPasteWidgetProps {
  onSuccess?: () => void;
}

export default function BuyPasteWidget({ onSuccess }: BuyPasteWidgetProps) {
  const { publicKey, sendTransaction } = useWallet();
  const [solAmount, setSolAmount] = useState("0.1");
  const [quote, setQuote] = useState<{ outputAmount: number; priceImpact: number } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const walletAddress = publicKey?.toString();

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
        style={{
          padding: "32px 24px",
          background: "var(--positive-muted)",
          border: "1px solid var(--positive)",
          borderRadius: 3,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <span style={{ fontSize: 40 }}>🎉</span>
        <p style={{ fontWeight: 800, fontSize: 18, color: "var(--positive)" }}>$PASTE purchased!</p>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 500 }}>Refresh to see your holder badge.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "32px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        background: "var(--accent-muted)",
        border: "1px solid rgba(97, 186, 101, 0.3)",
        borderRadius: 3,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <h3 style={{ fontSize: 18, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.01em", margin: "0 0 8px 0" }}>
          Unlock Premium
        </h3>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 500, margin: 0 }}>
          Hold $PASTE to unlock custom slugs and holder badges.
        </p>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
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
        <button className="btn-ghost" onClick={fetchQuote} disabled={quoteLoading} style={{ whiteSpace: "nowrap", height: 48, padding: "0 20px", background: "var(--bg-surface)", fontWeight: 700 }}>
          {quoteLoading ? "..." : "Get Quote"}
        </button>
      </div>

      {quote && (
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 3,
            padding: "16px 20px",
            fontSize: 14,
            fontWeight: 500,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-secondary)" }}>You receive</span>
            <span style={{ fontWeight: 700, color: "var(--positive)", fontFamily: "JetBrains Mono, monospace" }}>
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
        <p style={{ fontSize: 13, color: "var(--negative)", background: "var(--negative-muted)", border: "1px solid var(--negative)", padding: "12px 16px", borderRadius: 3, fontWeight: 600, margin: 0, textAlign: "center" }}>
          {error}
        </p>
      )}

      <button
        className="btn-primary"
        onClick={handleBuy}
        disabled={swapping || !walletAddress || !parseFloat(solAmount)}
        style={{ width: "100%", fontSize: 15, height: 52 }}
      >
        {swapping ? (
          <>
            <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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
        style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center", textDecoration: "none", fontWeight: 700, marginTop: 4 }}
      >
        Or buy on Bags.fm →
      </a>
    </div>
  );
}
