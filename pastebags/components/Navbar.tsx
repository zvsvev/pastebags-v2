"use client";

import Link from "next/link";
import WalletButton from "./WalletButton";
import PasteTicker from "./PasteTicker";
import ThemeToggle from "./ThemeToggle";
import { useWallet } from "@solana/wallet-adapter-react";

export default function Navbar() {
  const { connected: authenticated } = useWallet();

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "var(--navbar-bg)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
        height: 60,
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          width: "100%",
          margin: "0 auto",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "var(--text-primary)",
            textDecoration: "none",
            letterSpacing: "-0.5px",
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexShrink: 0,
          }}
        >
          <span style={{ color: "var(--accent)" }}>📋</span>
          PasteBags
        </Link>

        {/* Ticker */}
        <PasteTicker />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Link
            href="/guest"
            style={{ fontSize: 14, color: "var(--text-secondary)", textDecoration: "none", padding: "6px 10px", borderRadius: 6, transition: "color 0.15s" }}
          >
            Guest
          </Link>
          {authenticated && (
            <>
              <Link
                href="/dashboard"
                style={{ fontSize: 14, color: "var(--text-secondary)", textDecoration: "none", padding: "6px 10px", borderRadius: 6, transition: "color 0.15s" }}
              >
                Dashboard
              </Link>
              <Link
                href="/new"
                className="btn-primary"
                style={{ fontSize: 13, padding: "6px 14px" }}
              >
                + New Paste
              </Link>
            </>
          )}
        </div>

        <ThemeToggle />
        <WalletButton />
      </div>
    </nav>
  );
}
