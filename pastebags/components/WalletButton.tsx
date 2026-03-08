"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { shortenAddress } from "@/lib/solana";

export default function WalletButton() {
  const { connected, connecting, disconnect, publicKey } = useWallet();
  const { setVisible } = useWalletModal();

  const walletAddress = publicKey?.toString() ?? null;

  if (connecting) {
    return (
      <button className="btn-ghost" disabled style={{ minWidth: 120, height: 40, padding: "0 16px" }}>
        <span className="pulse" style={{ display: "inline-block", width: 60, height: 14, background: "var(--border)", borderRadius: 4 }} />
      </button>
    );
  }

  if (connected && walletAddress) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          className="pill"
          style={{
            background: "var(--accent-muted)",
            color: "var(--accent)",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 13,
            padding: "4px 10px",
          }}
        >
          {shortenAddress(walletAddress)}
        </span>
        <button
          className="btn-ghost"
          onClick={disconnect}
          style={{ fontSize: 12, padding: "0 8px", height: 32 }}
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button className="btn-primary" onClick={() => setVisible(true)} style={{ fontSize: 14, height: 40, padding: "0 20px" }}>
      Connect Wallet
    </button>
  );
}
