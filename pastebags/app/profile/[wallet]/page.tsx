import { notFound } from "next/navigation";
import { getPublicPastesByWallet, getUserByWallet } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteCard from "@/components/PasteCard";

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
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
      {/* Profile header */}
      <div style={{ marginBottom: 36 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent), var(--positive))",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
          }}
        >
          👤
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{displayName}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              fontFamily: "JetBrains Mono, monospace",
              fontSize: 12,
              color: "var(--text-muted)",
              background: "var(--bg-elevated)",
              padding: "2px 10px",
              borderRadius: 999,
              border: "1px solid var(--border)",
            }}
          >
            {wallet}
          </span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {pastes.length} public paste{pastes.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Pastes */}
      {pastes.length === 0 ? (
        <div
          className="card"
          style={{ padding: "48px 24px", textAlign: "center" }}
        >
          <p style={{ fontSize: 15, color: "var(--text-muted)" }}>No public pastes yet.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {pastes.map((paste) => (
            <PasteCard key={paste.id} paste={paste} />
          ))}
        </div>
      )}
    </div>
  );
}
