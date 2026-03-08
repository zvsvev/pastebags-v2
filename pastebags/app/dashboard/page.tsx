"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsPasteHolder } from "@/hooks/useIsPasteHolder";
import { getPastesByWallet, type Paste } from "@/lib/supabase";
import PasteCard from "@/components/PasteCard";
import HolderBadge from "@/components/HolderBadge";
import BuyPasteWidget from "@/components/BuyPasteWidget";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const { ready, authenticated } = usePrivy();
  const { walletAddress, loading: userLoading } = useCurrentUser();
  const { isHolder, isLoading: holderLoading } = useIsPasteHolder(walletAddress);
  const [pastes, setPastes] = useState<Paste[]>([]);
  const [pastesLoading, setPastesLoading] = useState(true);

  useEffect(() => {
    if (ready && !authenticated) {
      router.push("/");
    }
  }, [ready, authenticated, router]);

  useEffect(() => {
    if (!walletAddress) return;
    setPastesLoading(true);
    getPastesByWallet(walletAddress)
      .then(setPastes)
      .finally(() => setPastesLoading(false));
  }, [walletAddress]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this paste? This cannot be undone.")) return;
    const res = await fetch("/api/paste/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pasteId: id, walletAddress }),
    });
    if (res.ok) {
      setPastes((prev) => prev.filter((p) => p.id !== id));
    }
  };

  if (!ready || userLoading) {
    return (
      <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card pulse" style={{ height: 90, borderRadius: 12 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>My Pastes</h1>
          {!holderLoading && isHolder && <HolderBadge />}
        </div>
        <Link href="/new" className="btn-primary">
          + New Paste
        </Link>
      </div>

      {/* Buy widget for non-holders */}
      {!holderLoading && !isHolder && (
        <div style={{ marginBottom: 28 }}>
          <BuyPasteWidget />
        </div>
      )}

      {/* Pastes list */}
      {pastesLoading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1, 2].map((i) => (
            <div key={i} className="card pulse" style={{ height: 90 }} />
          ))}
        </div>
      ) : pastes.length === 0 ? (
        <div
          className="card"
          style={{ padding: "48px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}
        >
          <span style={{ fontSize: 40 }}>📋</span>
          <p style={{ fontSize: 16, fontWeight: 500 }}>No pastes yet</p>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Create your first paste to get started.</p>
          <Link href="/new" className="btn-primary" style={{ marginTop: 8 }}>
            Create Paste
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {pastes.map((paste) => (
            <PasteCard key={paste.id} paste={paste} showActions onDelete={handleDelete} />
          ))}
        </div>
      )}

      {pastes.length > 0 && (
        <p style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center", marginTop: 24 }}>
          {pastes.length} paste{pastes.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
