"use client";

import { useState } from "react";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { buildTipTransaction, getConnection } from "@/lib/solana";
import { Transaction } from "@solana/web3.js";

const PRESET_AMOUNTS = [0.01, 0.05, 0.1];
const TREASURY = process.env.NEXT_PUBLIC_PLATFORM_TREASURY_WALLET!;

interface TipModalProps {
  pasteId: string;
  creatorWallet: string;
  onClose: () => void;
}

export default function TipModal({ pasteId, creatorWallet, onClose }: TipModalProps) {
  const { user, sendTransaction } = usePrivy();
  const [amount, setAmount] = useState<number>(0.05);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const walletAddress = user?.linkedAccounts?.find((a) => a.type === "wallet")?.address;

  const tipAmount = custom ? parseFloat(custom) : amount;
  const platformFee = +(tipAmount * 0.1).toFixed(6);
  const creatorAmount = +(tipAmount * 0.9).toFixed(6);

  const handleTip = async () => {
    if (!walletAddress || !tipAmount || tipAmount <= 0) return;
    setLoading(true);
    setError(null);

    try {
      const tx = await buildTipTransaction(walletAddress, creatorWallet, TREASURY, tipAmount);
      const connection = getConnection();

      // @ts-expect-error Privy sendTransaction accepts Transaction
      const result = await sendTransaction(tx as Transaction, connection);
      // Privy returns signature string for Solana
      const sig: string = typeof result === "string" ? result : (result as { hash: string }).hash;

      // Save tip record
      await fetch("/api/tip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paste_id: pasteId,
          tipper_wallet: walletAddress,
          creator_wallet: creatorWallet,
          amount_sol: tipAmount,
          platform_fee_sol: platformFee,
          tx_signature: sig,
        }),
      });

      setSuccess(sig);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 16,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card fade-in"
        style={{ width: "100%", maxWidth: 420, padding: 28 }}
      >
        {success ? (
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontSize: 48 }}>🎉</div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Tip Sent!</h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
              You sent <strong>{tipAmount} SOL</strong> to the creator.
            </p>
            <a
              href={`https://solscan.io/tx/${success}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              style={{ fontSize: 13 }}
            >
              View on Solscan ↗
            </a>
            <button className="btn-primary" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Tip the Creator</h3>
              <button
                onClick={onClose}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: 18, lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            {/* Preset amounts */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {PRESET_AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={amount === a && !custom ? "btn-primary" : "btn-ghost"}
                  style={{ flex: 1, fontSize: 13 }}
                  onClick={() => { setAmount(a); setCustom(""); }}
                >
                  {a} SOL
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <div style={{ marginBottom: 16 }}>
              <label className="label">Custom amount (SOL)</label>
              <input
                className="input"
                type="number"
                min="0.001"
                step="0.001"
                placeholder="e.g. 0.25"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              />
            </div>

            {/* Breakdown */}
            <div
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "12px 14px",
                marginBottom: 16,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                fontSize: 13,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Creator receives</span>
                <span style={{ fontWeight: 600, color: "var(--positive)" }}>{isNaN(creatorAmount) ? "—" : `${creatorAmount} SOL`}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>PasteBags fee (10%)</span>
                <span style={{ color: "var(--text-muted)" }}>{isNaN(platformFee) ? "—" : `${platformFee} SOL`}</span>
              </div>
            </div>

            {error && (
              <p style={{ fontSize: 13, color: "var(--negative)", marginBottom: 12, padding: "8px 12px", background: "var(--negative-muted)", borderRadius: 8 }}>
                {error}
              </p>
            )}

            <button
              className="btn-primary"
              onClick={handleTip}
              disabled={loading || !walletAddress || !tipAmount || tipAmount <= 0}
              style={{ width: "100%", fontSize: 15, padding: "11px 0" }}
            >
              {loading ? (
                <>
                  <svg className="spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                  Sending...
                </>
              ) : `Tip ${isNaN(tipAmount) ? "—" : tipAmount} SOL`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
