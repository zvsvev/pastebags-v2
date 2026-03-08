"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import BuiltOnBags from "@/components/BuiltOnBags";

const FEATURES_FREE = [
  "Unlimited public pastes",
  "Markdown rendering",
  "Auto-generated short slugs",
  ".md export",
  "Tip creators with SOL",
  "7-day expiry max",
];

const FEATURES_HOLDER = [
  "Everything in Free",
  "Custom slug (memorable URLs)",
  "$PASTE Holder badge",
  "No feature lock on updates",
];

export default function LandingPage() {
  const { ready, authenticated, login } = usePrivy();
  const router = useRouter();

  useEffect(() => {
    if (ready && authenticated) {
      router.push("/dashboard");
    }
  }, [ready, authenticated, router]);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "60px 24px" }}>
      {/* Hero */}
      <section style={{ textAlign: "center", marginBottom: 80 }}>
        <div style={{ marginBottom: 16 }}>
          <BuiltOnBags />
        </div>

        <h1
          style={{
            fontSize: "clamp(2.2rem, 6vw, 3.6rem)",
            fontWeight: 800,
            letterSpacing: "-1.5px",
            lineHeight: 1.1,
            marginBottom: 20,
            color: "var(--text-primary)",
          }}
        >
          The Solana-native
          <br />
          <span style={{ color: "var(--accent)" }}>Pastebin</span>
        </h1>

        <p style={{ fontSize: 17, color: "var(--text-secondary)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.65 }}>
          Create and share code snippets, notes, and markdown — connected to your wallet.
          Hold <strong style={{ color: "var(--accent)" }}>$PASTE</strong> to unlock premium features.
        </p>

        <button
          className="btn-primary"
          onClick={login}
          style={{ fontSize: 16, padding: "12px 32px" }}
        >
          Connect Wallet →
        </button>

        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 12 }}>
          Supports Phantom, Backpack, Solflare & more
        </p>
      </section>

      {/* Feature comparison */}
      <section>
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            textAlign: "center",
            marginBottom: 32,
            color: "var(--text-primary)",
          }}
        >
          Free vs $PASTE Holder
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Free */}
          <div className="card" style={{ padding: "24px 28px" }}>
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Free</h3>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Connect your wallet and start pasting</p>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 10, listStyle: "none", padding: 0 }}>
              {FEATURES_FREE.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--text-secondary)" }}>
                  <span style={{ color: "var(--positive)", flexShrink: 0 }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Holder */}
          <div
            className="card"
            style={{
              padding: "24px 28px",
              background: "var(--accent-muted)",
              border: "1px solid var(--accent)",
            }}
          >
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>$PASTE Holder</h3>
                <span
                  className="pill"
                  style={{ background: "var(--positive-muted)", color: "var(--positive)", border: "1px solid var(--positive)", fontSize: 11 }}
                >
                  ★ Premium
                </span>
              </div>
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Hold any $PASTE to unlock</p>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 10, listStyle: "none", padding: 0 }}>
              {FEATURES_HOLDER.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--text-secondary)" }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>✦</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features row */}
      <section style={{ marginTop: 80, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {[
          { icon: "📝", title: "Markdown-first", desc: "Full GFM markdown with live preview and clean rendering." },
          { icon: "🔗", title: "Custom URLs", desc: "Create memorable slugs for your pastes. $PASTE holders only." },
          { icon: "💰", title: "Tip Creators", desc: "Send SOL tips directly to paste authors, 90% goes to the creator." },
        ].map((item) => (
          <div key={item.title} className="card" style={{ padding: "20px 22px" }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>{item.icon}</div>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{item.title}</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
