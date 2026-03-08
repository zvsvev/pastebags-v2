import { notFound } from "next/navigation";
import { getPublicPastesByWallet, getUserByWallet } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteCard from "@/components/PasteCard";
import { User } from "lucide-react";

interface Props {
  params: { wallet: string };
}

export default async function ProfilePage({ params }: Props) {
  const { wallet } = params;

  // Basic validation
  if (!wallet || wallet.length < 30) notFound();

  const [pastes, user] = await Promise.all([
    getPublicPastesByWallet(wallet),
    getUserByWallet(wallet),
  ]);

  const displayName = user?.username ?? shortenAddress(wallet);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      {/* Profile header */}
      <div style={{ marginBottom: 48, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent), var(--positive))",
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            boxShadow: "0 8px 32px var(--accent-muted)"
          }}
        >
          <User size={40} color="white" />
        </div>
        <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 8, letterSpacing: "-0.03em", fontFamily: "Nunito, sans-serif" }}>
          {displayName}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <span
            style={{
              fontFamily: "JetBrains Mono, monospace",
              fontSize: 14,
              color: "var(--text-secondary)",
              background: "var(--bg-elevated)",
              padding: "4px 12px",
              borderRadius: 3,
              border: "1px solid var(--border-subtle)",
            }}
          >
            {wallet}
          </span>
          <span style={{ fontSize: 16, fontWeight: 600, color: "var(--text-secondary)" }}>
            {pastes.length} public paste{pastes.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Pastes */}
      <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "24px 16px", boxShadow: "var(--shadow-elevated)" }}>
        {pastes.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              background: "var(--bg-elevated)",
              borderRadius: 3,
              border: "1px solid var(--border)"
            }}
          >
            <p style={{ fontSize: 18, fontWeight: 600, color: "var(--text-secondary)" }}>No public pastes yet.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {pastes.map((paste) => (
              <PasteCard key={paste.id} paste={paste} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
