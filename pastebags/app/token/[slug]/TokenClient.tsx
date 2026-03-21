"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { Copy, Flame, ArrowUp, Star } from "lucide-react";
import { Token } from "@/lib/supabase";
import { createTransferInstruction, getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { PublicKey, Transaction } from "@solana/web3.js";
import { getConnection } from "@/lib/solana";

export default function TokenClient({ token, initialUpvotes }: { token: Token; initialUpvotes: number }) {
  const { publicKey, sendTransaction } = useWallet();
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [loading, setLoading] = useState(false);
  const [upvoting, setUpvoting] = useState(false);

  const isFeatured = token.is_featured && token.featured_until && new Date(token.featured_until) > new Date();

  const handleUpvote = async () => {
    if (!publicKey) return alert("Please connect your wallet first!");
    setUpvoting(true);
    try {
      const res = await fetch(`/api/tokens/${token.slug}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: publicKey.toString() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.action === "added") setUpvotes((u) => u + 1);
      if (data.action === "removed") setUpvotes((u) => u - 1);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setUpvoting(false);
    }
  };

  const handleBurn = async (featureType: "ticker" | "featured") => {
    if (!publicKey) return alert("Please connect your wallet first!");
    setLoading(true);
    try {
      const connection = getConnection();
      const burnWallet = new PublicKey("1nc1nerator11111111111111111111111111111111");
      const pasteMint = new PublicKey(process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!);

      const fromAta = await getAssociatedTokenAddress(pasteMint, publicKey);
      const toAta = await getAssociatedTokenAddress(pasteMint, burnWallet, true);

      const amount = 1_000_000 * Math.pow(10, 6);

      const tx = new Transaction().add(
        createTransferInstruction(fromAta, toAta, publicKey, amount, [], TOKEN_PROGRAM_ID)
      );

      const signature = await sendTransaction(tx, connection);

      const sigRes = await fetch(`/api/tokens/${token.slug}/burn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature, wallet: publicKey.toString(), featureType }),
      });

      if (!sigRes.ok) {
        const errData = await sigRes.json();
        throw new Error(errData.error || "Failed to verify burn");
      }

      alert("Premium feature unlocked successfully!");
      window.location.reload();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Featured Banner */}
      {isFeatured && (
        <div
          className="card"
          style={{
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--accent-muted)",
          }}
        >
          <Star size={20} color="var(--accent)" />
          <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>This token is currently featured!</span>
        </div>
      )}

      {/* Token Header Card */}
      <div className="card" style={{ padding: "48px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 24 }}>
          <div>
            <h1
              style={{
                fontSize: "clamp(2rem, 5vw, 3rem)",
                fontFamily: "Nunito, sans-serif",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                marginBottom: 12,
                color: "var(--text-primary)",
              }}
            >
              {token.name || "Unknown Token"}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--text-secondary)",
                fontFamily: "monospace",
                fontSize: 14,
                background: "var(--bg-primary)",
                padding: "8px 12px",
                borderRadius: 8,
                width: "fit-content",
              }}
            >
              <span style={{ wordBreak: "break-all" }}>{token.ca}</span>
              <button
                onClick={() => navigator.clipboard.writeText(token.ca)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                  padding: 4,
                  flexShrink: 0,
                }}
              >
                <Copy size={14} />
              </button>
            </div>
          </div>

          {/* Upvote Button */}
          <button
            onClick={handleUpvote}
            disabled={upvoting}
            className="btn-ghost"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px 24px",
              borderRadius: 16,
              gap: 4,
              minWidth: 80,
            }}
          >
            <ArrowUp size={28} color="var(--accent)" />
            <span style={{ fontSize: 22, fontWeight: 800 }}>{upvotes}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Upvote
            </span>
          </button>
        </div>

        {/* Stats */}
        <div style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
          <div
            style={{
              background: "var(--bg-primary)",
              padding: "16px 20px",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>Price USD</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "var(--text-primary)" }}>
              ${parseFloat(token.price || "0").toFixed(6)}
            </div>
          </div>
        </div>
      </div>

      {/* Premium Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        {/* Burn to Feature */}
        <div className="card" style={{ padding: "32px 32px" }}>
          <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--bg-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Flame size={22} color="var(--text-secondary)" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800 }}>Burn to Feature</h3>
          </div>
          <p style={{ fontSize: 15, fontWeight: 500, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24 }}>
            Burn 1M $PASTE to pin this token to the top of the leaderboard for 24 hours. Gain massive visibility.
          </p>
          <button
            onClick={() => handleBurn("featured")}
            disabled={loading}
            className="btn-primary"
            style={{ width: "100%", height: 48, fontSize: 16 }}
          >
            {loading ? "Approving..." : "Burn 1M $PASTE"}
          </button>
        </div>

        {/* Unlock Ticker Slug */}
        <div className="card" style={{ padding: "32px 32px" }}>
          <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--bg-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Star size={22} color="var(--text-secondary)" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800 }}>Unlock Ticker Slug</h3>
          </div>
          <p style={{ fontSize: 15, fontWeight: 500, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24 }}>
            Burn 1M $PASTE to unlock the token&apos;s ticker as the URL (e.g.
            degen.pastebags.com/PEPE) instead of the custom 6-character slug.
          </p>
          <button
            onClick={() => handleBurn("ticker")}
            disabled={loading || token.ticker_slug_unlocked}
            className="btn-primary"
            style={{ width: "100%", height: 48, fontSize: 16 }}
          >
            {token.ticker_slug_unlocked ? "Already Unlocked" : "Burn 1M $PASTE"}
          </button>
        </div>
      </div>
    </div>
  );
}
