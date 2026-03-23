"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import WalletButton from "./WalletButton";
import ThemeToggle from "./ThemeToggle";
import { useWallet } from "@solana/wallet-adapter-react";

export default function Navbar() {
  const { connected: authenticated } = useWallet();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        width: "100%",
        zIndex: 100,
        background: scrolled ? "var(--navbar-bg)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid var(--border-subtle)" : "1px solid transparent",
        minHeight: 80, /* More spacious */
        display: "flex",
        alignItems: "center",
        transition: "all 0.3s ease",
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
          gap: 8,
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
          <Image
            src="/logo.png"
            alt="PasteBags Logo"
            width={32}
            height={32}
            style={{ borderRadius: "50%" }}
            priority
          />
          <span className="flex-hide-mobile">PasteBags</span>
        </Link>

        {/* Action Area (Right side) */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>

          {/* Nav links */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a
              href="https://pastebags.com/about"
              className="btn-ghost flex-hide-mobile"
              style={{ fontSize: 14, padding: "0 10px", height: 36 }}
            >
              About
            </a>
            <a
              href="https://tools.pastebags.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost flex-hide-mobile"
              style={{ fontSize: 14, padding: "0 10px", height: 36, color: "var(--accent)", fontWeight: 800 }}
            >
              Tools
            </a>
            {authenticated && (
              <>
                <a
                  href="https://pastebags.com/dashboard"
                  className="btn-ghost"
                  style={{ fontSize: 14, padding: "0 10px", height: 36 }}
                >
                  Dashboard
                </a>
                <a
                  href="https://pastebags.com/new"
                  className="btn-primary flex-hide-mobile"
                  style={{ fontSize: 14, padding: "0 16px", height: 40, whiteSpace: "nowrap" }}
                >
                  + Create
                </a>
              </>
            )}
          </div>

          {/* Theme & Wallet */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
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
