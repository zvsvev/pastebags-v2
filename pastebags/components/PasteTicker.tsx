"use client";

import { usePastePrice } from "@/hooks/usePastePrice";

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";

export default function PasteTicker() {
  const { price, change24h, isLoading } = usePastePrice();

  const isPositive = (change24h ?? 0) >= 0;
  const tokenPageUrl = `https://bags.fm/${TOKEN_MINT}`;

  if (isLoading) {
    return (
      <div className="pulse" style={{ display: "flex", alignItems: "center", gap: 6, height: 28, width: 140, background: "var(--border)", borderRadius: 8 }} />
    );
  }

  return (
    <a
      href={tokenPageUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        textDecoration: "none",
        cursor: "pointer",
        transition: "border-color 0.15s",
      }}
    >
      {/* Bags logo */}
      <img
        src="https://bags.fm/favicon.ico"
        alt="Bags"
        width={14}
        height={14}
        style={{ borderRadius: 3, objectFit: "cover" }}
        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
      />
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", fontFamily: "JetBrains Mono, monospace" }}>
        $PASTE
      </span>
      {price !== null && (
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          ${price < 0.01 ? price.toFixed(6) : price.toFixed(4)}
        </span>
      )}
      {change24h !== null && (
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: isPositive ? "var(--positive)" : "var(--negative)",
          }}
        >
          {isPositive ? "▲" : "▼"} {Math.abs(change24h).toFixed(1)}%
        </span>
      )}
    </a>
  );
}
