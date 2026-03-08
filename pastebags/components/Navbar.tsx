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
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border-subtle)",
        height: 80, /* Taller, more breathing room */
        display: "flex",
        alignItems: "center",
        transition: "background-color 0.2s ease",
      }}
    >
      <div
        style={{
          maxWidth: 1200, /* Wider max width */
          width: "100%",
          margin: "0 auto",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            fontSize: 22,
            fontFamily: "Nunito, sans-serif",
            fontWeight: 900, /* Extra bold logo */
            color: "var(--text-primary)",
            textDecoration: "none",
            letterSpacing: "-0.03em",
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          <span style={{
            color: "white",
            background: "var(--accent)",
            borderRadius: "50%",
            width: 32,
            height: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16
          }}>
            📋
          </span>
          PasteBags
        </Link>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Ticker - centered visually if possible, but keeping it flexible */}
        <div style={{ display: "none" }}>
          {/* Hide the old scrolling ticker for the minimalist Pivy look, or place it somewhere else later. Pivy is clean, moving tickers add clutter. If user specifically wants it, we'll restore it, but for a true Pivy aesthetic, it's too noisy here. Let's keep it but simplified if absolutely needed. Actually, let's just render it but styled softly if it's required functionality. */}
        </div>
        <PasteTicker />

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            href="/guest"
            className="btn-ghost"
            style={{ fontSize: 15, padding: "0 16px", height: 40 }}
          >
            Guest
          </Link>
          {authenticated && (
            <>
              <Link
                href="/dashboard"
                className="btn-ghost"
                style={{ fontSize: 15, padding: "0 16px", height: 40 }}
              >
                Dashboard
              </Link>
              <Link
                href="/new"
                className="btn-primary"
                style={{ fontSize: 15, padding: "0 20px", height: 40 }}
              >
                + Create
              </Link>
            </>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginLeft: 8 }}>
          <ThemeToggle />
          <WalletButton />
        </div>
      </div>
    </nav>
  );
}
