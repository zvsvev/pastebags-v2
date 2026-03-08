"use client";

import BuiltOnBags from "./BuiltOnBags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";

export default function Footer() {
  return (
    <div style={{ padding: "0 24px 24px 24px", marginTop: "auto" }}>
      <footer
        style={{
          background: "var(--bg-elevated)", /* Enclosed massive card look */
          borderRadius: 32, /* Super rounded */
          padding: "56px 32px",
          maxWidth: 1200,
          margin: "80px auto 0",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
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

          <BuiltOnBags />

          <p style={{ fontSize: 15, color: "var(--text-muted)", maxWidth: 480, lineHeight: 1.6 }}>
            PasteBags is built on{" "}
            <a href="https://bags.fm" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}>
              Bags.fm
            </a>{" "}
            — the Solana creator platform.
          </p>

          <div style={{ display: "flex", gap: 24, fontSize: 15, fontWeight: 600, marginTop: 16 }}>
            <a
              href="https://bags.fm"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--text-secondary)", textDecoration: "none", transition: "color 0.2s" }}
            >
              Bags.fm
            </a>
            {TOKEN_MINT && (
              <a
                href={`https://bags.fm/${TOKEN_MINT}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--text-secondary)", textDecoration: "none", transition: "color 0.2s" }}
              >
                $PASTE Token
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
