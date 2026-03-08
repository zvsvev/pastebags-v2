"use client";

import { useState, useEffect } from "react";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { isPasteExpired, getExpiryLabel, type Paste } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteViewClient from "./PasteViewClient";
import { Lock } from "lucide-react";

interface Props {
  slug: string;
}

export default function PrivatePasteClient({ slug }: Props) {
  const { ready } = usePrivy();
  const { walletAddress, loading: userLoading } = useCurrentUser();
  const authLoading = !ready || userLoading;

  const [pasteData, setPasteData] = useState<{
    paste: Paste;
    creatorWallet: string;
    expired: boolean;
    expiryLabel: string;
  } | null>(null);
  const [fetchDone, setFetchDone] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!walletAddress) {
      // Not logged in — show lock screen immediately
      setFetchDone(true);
      return;
    }

    fetch("/api/paste/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, walletAddress }),
    })
      .then(async (res) => {
        if (res.ok) {
          const data: Paste = await res.json();
          const creatorWallet = (data.users as { wallet_address: string } | undefined)?.wallet_address ?? "";
          setPasteData({
            paste: data,
            creatorWallet,
            expired: isPasteExpired(data),
            expiryLabel: getExpiryLabel(data.expires_at),
          });
        }
      })
      .finally(() => setFetchDone(true));
  }, [authLoading, walletAddress, slug]);

  // Loading: auth not resolved or fetch in flight
  if (authLoading || !fetchDone) {
    return (
      <div style={{ maxWidth: 860, margin: "80px auto", padding: "0 32px" }}>
        <div className="card pulse" style={{ height: 400, border: "none", background: "var(--bg-elevated)", borderRadius: 32 }} />
      </div>
    );
  }

  // Not owner (403) or not logged in
  if (!pasteData) {
    return (
      <div style={{ maxWidth: 860, margin: "80px auto", padding: "0 16px", textAlign: "center" }}>
        <div
          style={{
            padding: "64px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 3 /* Pastebin sharp style */
          }}
        >
          <Lock size={64} color="var(--text-muted)" />
          <h1 style={{ fontSize: 24, fontWeight: 800, fontFamily: "Nunito, sans-serif" }}>Private Paste</h1>
          <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500 }}>
            This paste is private. Only the creator can view it.
          </p>
        </div>
      </div>
    );
  }

  const { paste, creatorWallet, expired, expiryLabel } = pasteData;
  return (
    <PasteViewClient
      paste={paste}
      expired={expired}
      expiryLabel={expiryLabel}
      creatorWallet={creatorWallet}
      shortenedCreator={creatorWallet ? shortenAddress(creatorWallet) : "Unknown"}
    />
  );
}
