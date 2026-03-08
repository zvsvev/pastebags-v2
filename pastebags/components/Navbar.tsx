"use client";

import Link from "next/link";
import WalletButton from "./WalletButton";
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
        minHeight: 80, /* Change to minHeight for wrapping */
        display: "flex",
        alignItems: "center",
        transition: "background-color 0.2s ease",
        padding: "16px 0" /* Padding for wrapped rows */
      }}
    >
      <div
        className="navbar-container" /* Added class for mobile media queries later if needed */
        style={{
          maxWidth: 1200,
          width: "100%",
          margin: "0 auto",
          padding: "0 24px", /* Slightly tighter padding for mobile */
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between", /* Use space-between for main items */
          flexWrap: "wrap", /* Enable wrapping on small screens */
          gap: 16,
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            fontSize: 22,
            fontFamily: "Nunito, sans-serif",
            fontWeight: 900,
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

        {/* Action Area (Right side) */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>

          {/* Nav links */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
                  className="btn-primary flex-hide-mobile"
                  style={{ fontSize: 14, padding: "0 16px", height: 40, whiteSpace: "nowrap" }}
                >
                  + Create
                </Link>
              </>
            )}
          </div>

          {/* Theme & Wallet */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
            <div style={{ transform: "scale(0.95)", transformOrigin: "right center" }}>
              <WalletButton />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
