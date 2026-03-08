"use client";

import { useState, useEffect } from "react";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { isPasteExpired, getExpiryLabel, type Paste } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteViewClient from "./PasteViewClient";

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
      <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px" }}>
        <div className="card pulse" style={{ height: 200 }} />
      </div>
    );
  }

  // Not owner (403) or not logged in
  if (!pasteData) {
    return (
      <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
        <div
          className="card"
          style={{
            padding: "48px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 40 }}>🔒</span>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Private Paste</h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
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
