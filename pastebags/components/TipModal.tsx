"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { buildTipTransaction, getConnection } from "@/lib/solana";
import { Transaction } from "@solana/web3.js";
import { CheckCircle2, X } from "lucide-react";

const PRESET_AMOUNTS = [0.01, 0.05, 0.1];
const TREASURY = process.env.NEXT_PUBLIC_PLATFORM_TREASURY_WALLET!;

interface TipModalProps {
  pasteId: string;
  creatorWallet: string;
  onClose: () => void;
}

export default function TipModal({ pasteId, creatorWallet, onClose }: TipModalProps) {
  const { publicKey, sendTransaction } = useWallet();
  const [amount, setAmount] = useState<number>(0.05);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const walletAddress = publicKey?.toString();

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

      const sig = await sendTransaction(tx as Transaction, connection);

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
        background: "rgba(0,0,0,0.4)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 24,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card fade-in"
        style={{
          width: "100%",
          maxWidth: 440,
          padding: 40,
          background: "var(--bg-surface)",
          borderRadius: 3,
          border: "1px solid var(--border)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)"
        }}
      >
        {success ? (
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "center", color: "var(--positive)", marginBottom: 16 }}><CheckCircle2 size={64} /></div>
            <h3 style={{ fontSize: 24, fontWeight: 900, fontFamily: "Nunito, sans-serif" }}>Tip Sent!</h3>
            <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500 }}>
              You sent <strong>{tipAmount} SOL</strong> to the creator.
            </p>
            <a
              href={`https://solscan.io/tx/${success}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              style={{ fontSize: 15, padding: "0 20px", height: 48, background: "var(--bg-elevated)", marginTop: 8 }}
            >
              View on Solscan ↗
            </a>
            <button className="btn-primary" onClick={onClose} style={{ height: 48 }}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
              <h3 style={{ fontSize: 22, fontWeight: 900, fontFamily: "Nunito, sans-serif", margin: 0 }}>Tip the Creator</h3>
              <button
                onClick={onClose}
                style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", cursor: "pointer", color: "var(--text-secondary)", width: 36, height: 36, borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, transition: "background 0.2s" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Preset amounts */}
            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
              {PRESET_AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={amount === a && !custom ? "btn-primary" : "btn-ghost"}
                  style={{ flex: 1, fontSize: 15, height: 48, background: amount === a && !custom ? "var(--accent)" : "var(--bg-elevated)", color: amount === a && !custom ? "white" : "var(--text-primary)" }}
                  onClick={() => { setAmount(a); setCustom(""); }}
                >
                  {a} SOL
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <div style={{ marginBottom: 24 }}>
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
                borderRadius: 3,
                padding: "16px 20px",
                marginBottom: 24,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                fontSize: 14,
                fontWeight: 600
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Creator receives</span>
                <span style={{ color: "var(--positive)" }}>{isNaN(creatorAmount) ? "—" : `${creatorAmount} SOL`}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>PasteBags fee (10%)</span>
                <span style={{ color: "var(--text-muted)" }}>{isNaN(platformFee) ? "—" : `${platformFee} SOL`}</span>
              </div>
            </div>

            {error && (
              <p style={{ fontSize: 14, color: "var(--negative)", marginBottom: 24, padding: "12px 16px", background: "var(--negative-muted)", border: "1px solid var(--negative)", borderRadius: 3, fontWeight: 600 }}>
                {error}
              </p>
            )}

            <button
              className="btn-primary"
              onClick={handleTip}
              disabled={loading || !walletAddress || !tipAmount || tipAmount <= 0}
              style={{ width: "100%", fontSize: 16, height: 56 }}
            >
              {loading ? (
                <>
                  <svg className="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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
