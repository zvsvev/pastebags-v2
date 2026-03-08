"use client";

import BuiltOnBags from "./BuiltOnBags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";

export default function Footer() {
  return (
    <div style={{ padding: "0 24px 24px 24px", marginTop: "auto" }}>
      <footer
        style={{
          background: "var(--bg-elevated)",
          borderRadius: 16, /* Soft Skim Pintar geometry */
          padding: "64px 48px", /* Spacious padding */
          maxWidth: 1200,
          margin: "80px auto 0",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 48,
            alignItems: "flex-start",
          }}
        >
          {/* Brand Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{
                color: "white",
                background: "var(--accent)",
                borderRadius: "50%",
                width: 40,
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20
              }}>
                📋
              </span>
              <span style={{ fontSize: 24, fontWeight: 800, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.03em" }}>PasteBags</span>
            </div>
            <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.6, maxWidth: 300 }}>
              The decentralized clipboard. Code snippets, notes, markdown. All tied to your wallet.
            </p>
            <BuiltOnBags />
          </div>

          {/* Links Columns Container */}
          <div style={{
            display: "flex",
            gap: 48,
            flexWrap: "wrap",
            justifyContent: "flex-start"
          }}>
            {/* Social/Community Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Community</h4>
              <a href="https://x.com/PasteBags" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 15, fontWeight: 500, transition: "color 0.2s" }}>
                X
              </a>
              {TOKEN_MINT && (
                <a href={`https://bags.fm/${TOKEN_MINT}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 15, fontWeight: 500, transition: "color 0.2s" }}>
                  $PASTE Token
                </a>
              )}
            </div>

            {/* Resources Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Resources</h4>
              <a href="https://docs.pastebags.com" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 15, fontWeight: 500, transition: "color 0.2s" }}>
                Documentation
              </a>
              <a href="https://bags.fm" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: 15, fontWeight: 500, transition: "color 0.2s" }}>
                Bags.fm
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
