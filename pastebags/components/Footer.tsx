"use client";

import BuiltOnBags from "./BuiltOnBags";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border)",
        padding: "32px 24px",
        marginTop: "auto",
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <BuiltOnBags />
        <p style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 480 }}>
          PasteBags is built on{" "}
          <a href="https://bags.fm" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>
            Bags.fm
          </a>{" "}
          — the Solana creator platform
        </p>
        <div style={{ display: "flex", gap: 16, fontSize: 13, color: "var(--text-muted)" }}>
          <a
            href="https://bags.fm"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--text-muted)", textDecoration: "none" }}
          >
            Bags.fm
          </a>
          {TOKEN_MINT && (
            <a
              href={`https://bags.fm/${TOKEN_MINT}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--text-muted)", textDecoration: "none" }}
            >
              $PASTE Token
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
