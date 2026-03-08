"use client";

import { usePrivySafe } from "@/hooks/usePrivySafe";
import { shortenAddress } from "@/lib/solana";

export default function WalletButton() {
  const { ready, authenticated, login, logout, user } = usePrivySafe();

  const walletAddress =
    user?.linkedAccounts?.find((a) => a.type === "wallet")?.address ?? null;

  if (!ready) {
    return (
      <button className="btn-ghost" disabled style={{ minWidth: 120 }}>
        <span className="pulse" style={{ display: "inline-block", width: 60, height: 14, background: "var(--border)", borderRadius: 4 }} />
      </button>
    );
  }

  if (authenticated && walletAddress) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          className="pill"
          style={{
            background: "var(--accent-muted)",
            color: "var(--accent)",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 12,
          }}
        >
          {shortenAddress(walletAddress)}
        </span>
        <button className="btn-ghost" onClick={logout} style={{ fontSize: 13, padding: "6px 12px" }}>
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button className="btn-primary" onClick={login}>
      Connect Wallet
    </button>
  );
}
