"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { ClipboardList, Sparkles, Check, FileText, Link as LinkIcon, Wrench, Award } from "lucide-react";

const FEATURES_FREE = [
  "Unlimited public pastes",
  "Markdown rendering",
  "Auto-generated short slugs",
  ".md export",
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
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "120px 24px 80px" }}>
      {/* Hero Section - Pivy Inspired (Center Aligned, Massive Bold Text) */}
      <section style={{ textAlign: "center", marginBottom: 120 }}>
        <h1
          className="reveal-up"
          style={{
            fontSize: "clamp(3.5rem, 8vw, 6rem)", /* Huge oversized typography */
            fontFamily: "Nunito, sans-serif",
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            marginBottom: 24,
            color: "var(--text-primary)",
          }}
        >
          Paste Anything.
          <br />
          <span style={{ color: "var(--accent)" }}>Share Anything.</span>
        </h1>

        <p
          className="reveal-up delay-100"
          style={{
            fontSize: "clamp(1.1rem, 2vw, 1.4rem)",
            fontFamily: "Nunito, sans-serif",
            fontWeight: 600,
            color: "var(--text-secondary)",
            maxWidth: 600,
            margin: "0 auto 48px",
            lineHeight: 1.5
          }}>
          Code snippets, notes, markdown. All tied to your wallet.
          Everything you need instantly, no setup required.
        </p>

        <div className="reveal-up delay-200" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <button
              className="btn-primary"
              onClick={login}
              style={{ fontSize: 18, height: 64, padding: "0 48px" }} /* Massive CTA button */
            >
              Connect Wallet →
            </button>
            <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", margin: 0 }}>
              Supports Phantom, Backpack, Solflare & more
            </p>
          </div>

          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-secondary)", margin: "8px 0" }}>
            or
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <button
              className="btn-ghost"
              onClick={() => router.push("/guest")}
              style={{ fontSize: 16, padding: "0 32px", height: 48, fontWeight: 700 }}
            >
              Guest Mode
            </button>
            <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500, margin: 0 }}>
              Paste directly without connecting any wallet
            </p>
          </div>

          <button
            className="btn-ghost"
            onClick={() => router.push("/feed")}
            style={{ fontSize: 14, padding: "0 28px", height: 40, fontWeight: 600, marginTop: 8 }}
          >
            Browse Public Feed →
          </button>
        </div>
      </section>

      {/* Sub-products Banner Row */}
      <section className="reveal-up delay-300" style={{ marginBottom: 160, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        <a 
          href="https://tools.pastebags.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="card paste-card-hover" 
          style={{ 
            display: "flex", alignItems: "center", gap: 24, padding: "32px 40px", 
            textDecoration: "none", color: "inherit",
            background: "linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-elevated) 100%)",
            border: "1px solid var(--border-subtle)",
            transition: "all 0.3s ease",
            cursor: "pointer"
          }}
        >
          <div style={{ padding: 16, background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)", borderRadius: 16 }}>
             <Wrench size={32} color="var(--text-primary)" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <h3 style={{ fontSize: 22, margin: 0, fontWeight: 900 }}>PasteBags Tools</h3>
            </div>
            <p style={{ margin: 0, fontSize: 15, color: "var(--text-secondary)", fontWeight: 600 }}>
              Tools for everything, just copy and paste.
            </p>
          </div>
        </a>

        <a 
          href="https://win.pastebags.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="card paste-card-hover" 
          style={{ 
            display: "flex", alignItems: "center", gap: 24, padding: "32px 40px", 
            textDecoration: "none", color: "inherit",
            background: "linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-elevated) 100%)",
            border: "1px solid var(--accent-muted)",
            transition: "all 0.3s ease",
            cursor: "pointer"
          }}
        >
          <div style={{ padding: 16, background: "var(--accent-muted)", borderRadius: 16 }}>
             <Award size={32} color="var(--accent)" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <h3 style={{ fontSize: 22, margin: 0, fontWeight: 900 }}>WIN TOGETHER</h3>
                <span style={{ fontSize: 11, fontWeight: 800, padding: "4px 8px", background: "var(--accent)", color: "white", borderRadius: 12, textTransform: "uppercase" }}>Event</span>
            </div>
            <p style={{ margin: 0, fontSize: 15, color: "var(--text-secondary)", fontWeight: 600 }}>
              Hold $PASTE & complete daily tasks to share 50% of the prize!
            </p>
          </div>
        </a>
      </section>

      {/* Feature comparison - Soft Floating Layout */}
      <section style={{ marginBottom: 160 }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 className="reveal-up" style={{ fontSize: "clamp(2rem, 4vw, 2.5rem)", letterSpacing: "-0.02em" }}>
            The good stuff.
          </h2>
          <p className="reveal-up delay-100" style={{ fontSize: 18, fontWeight: 600, color: "var(--text-secondary)" }}>
            And even better stuff if you hold <span style={{ color: "var(--accent)" }}>$PASTE</span>.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 32,
          alignItems: "stretch"
        }}>
          {/* Free */}
          <div className="card reveal-up delay-200" style={{ padding: "48px 40px" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ marginBottom: 16 }}><ClipboardList size={40} color="var(--text-primary)" /></div>
              <h3 style={{ fontSize: 24, marginBottom: 8 }}>Free</h3>
              <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)" }}>Connect your wallet and start pasting instantly.</p>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 16, listStyle: "none", padding: 0 }}>
              {FEATURES_FREE.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 16, fontWeight: 600, color: "var(--text-secondary)" }}>
                  <span style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width: 24, height: 24, borderRadius: 12,
                    background: "var(--positive-muted)", color: "var(--positive)",
                    flexShrink: 0, fontSize: 13
                  }}><Check size={14} /></span>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Holder */}
          <div
            className="card reveal-up delay-300"
            style={{
              padding: "48px 40px",
              background: "var(--accent-muted)",
            }}
          >
            <div style={{ marginBottom: 32 }}>
              <div style={{ marginBottom: 16 }}><Sparkles size={40} color="white" /></div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <h3 style={{ fontSize: 24, margin: 0 }}>$PASTE Holder</h3>
              </div>
              <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)" }}>Hold 5M $PASTE to unlock full features.</p>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 16, listStyle: "none", padding: 0 }}>
              {FEATURES_HOLDER.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>
                  <span style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width: 24, height: 24, borderRadius: 12,
                    background: "var(--accent)", color: "white",
                    flexShrink: 0, fontSize: 13
                  }}><Check size={14} /></span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features row - Clean minimal icons */}
      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 32
      }}>
        {[
          { icon: <FileText size={32} color="var(--text-secondary)" />, title: "Markdown-first", desc: "Full GFM markdown with live preview and clean beautiful typography." },
          { icon: <LinkIcon size={32} color="var(--text-secondary)" />, title: "Custom URLs", desc: "Create memorable slugs for your pastes. Available exclusively for $PASTE holders." },
        ].map((item, index) => (
          <div key={item.title} className={`reveal-up delay-${(index + 2) * 100}`} style={{ padding: "16px 8px" }}>
            <div style={{
              marginBottom: 20,
              width: 64, height: 64,
              background: "var(--bg-elevated)",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: 16
            }}>{item.icon}</div>
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>{item.title}</h3>
            <p style={{ fontSize: 15, fontWeight: 500, color: "var(--text-secondary)", lineHeight: 1.7 }}>{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
