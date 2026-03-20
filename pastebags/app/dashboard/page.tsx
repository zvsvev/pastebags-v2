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
import { ClipboardList } from "lucide-react";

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
    if (!confirm("Are you sure you want to delete this paste? This action cannot be undone.")) return;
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
      <div style={{ maxWidth: 860, margin: "80px auto", padding: "0 32px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card pulse" style={{ height: 120, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "64px 32px" }}>
      {/* Header - Pivy Minimalist Dashboard style */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 48,
        flexWrap: "wrap", gap: 16
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 32, letterSpacing: "-0.02em", margin: 0 }}>Dashboard</h1>
            {!holderLoading && isHolder && <HolderBadge />}
          </div>
          <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, margin: 0 }}>
            Manage your pastes and settings
          </p>
        </div>

        <Link href="/new" className="btn-primary" style={{ height: 40, padding: "0 20px", fontSize: 14 }}>
          + Create Paste
        </Link>
      </div>

      {/* Buy widget for non-holders */}
      {!holderLoading && !isHolder && (
        <div style={{ marginBottom: 40 }}>
          <BuyPasteWidget />
        </div>
      )}

      {/* Pastes list */}
      <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "24px 16px", boxShadow: "var(--shadow-elevated)" }}>
        <h2 style={{ fontSize: 18, marginBottom: 20, paddingBottom: 12, borderBottom: "1px solid var(--border)", letterSpacing: "-0.01em" }}>
          Your Pastes
        </h2>

        {pastesLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2].map((i) => (
              <div key={i} className="card pulse" style={{ height: 100, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
            ))}
          </div>
        ) : pastes.length === 0 ? (
          <div style={{
            padding: "48px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            alignItems: "center",
            background: "var(--bg-elevated)",
            borderRadius: 3,
            border: "1px solid var(--border)"
          }}>
            <span style={{
              fontSize: 48,
              width: 80, height: 80,
              background: "var(--bg-surface)",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%",
              marginBottom: 8
            }}><ClipboardList size={40} color="var(--text-muted)" /></span>
            <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>It&apos;s quiet here</p>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0 }}>You haven&apos;t created any pastes yet.</p>
            <Link href="/new" className="btn-primary" style={{ marginTop: 12, height: 40 }}>
              Create your first paste
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pastes.map((paste) => (
              <PasteCard key={paste.id} paste={paste} showActions onDelete={handleDelete} />
            ))}
          </div>
        )}

        {pastes.length > 0 && (
          <p style={{ fontSize: 14, color: "var(--text-muted)", textAlign: "center", marginTop: 32, fontWeight: 500 }}>
            {pastes.length} item{pastes.length !== 1 ? "s" : ""} securely stored
          </p>
        )}
      </div>
    </div>
  );
}
