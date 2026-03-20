"use client";

import { useEffect, useState } from "react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Users,
  ArrowUpRight,
  Clock,
} from "lucide-react";

interface PoolInfo {
  price: number;
  price_24h_change: number;
  volume_24h: number;
  market_cap: number;
  liquidity: number;
}

interface ClaimStat {
  username: string;
  pfp: string;
  royaltyBps: number;
  isCreator: boolean;
  wallet: string;
  totalClaimed: string;
  provider: string;
  providerUsername: string;
  twitterUsername: string;
}

interface ClaimEvent {
  wallet: string;
  isCreator: boolean;
  amount: string;
  signature: string;
  timestamp: string;
}

interface Creator {
  username: string;
  pfp: string;
  royaltyBps: number;
  isCreator: boolean;
  wallet: string;
  provider: string;
  providerUsername: string;
  twitterUsername: string;
}

interface TokenStats {
  pool: PoolInfo | null;
  lifetimeFees: string | null;
  claimStats: ClaimStat[] | null;
  claimEvents: ClaimEvent[] | null;
  creators: Creator[] | null;
}

const TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT ?? "";

export default function TokenPage() {
  const [stats, setStats] = useState<TokenStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/token/stats")
      .then((res) => res.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const shortenWallet = (w: string) => `${w.slice(0, 4)}...${w.slice(-4)}`;

  const formatSol = (lamports: string) => {
    const sol = Number(BigInt(lamports)) / LAMPORTS_PER_SOL;
    return sol < 0.01 ? sol.toFixed(6) : sol.toFixed(4);
  };

  const formatUsd = (n: number) => {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
    return `$${n.toFixed(2)}`;
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
      " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card pulse" style={{ height: 120, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
          ))}
        </div>
      </div>
    );
  }

  const pool = stats?.pool;
  const isPositive = (pool?.price_24h_change ?? 0) >= 0;

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <Coins size={32} color="var(--accent)" />
          <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>
            $PASTE Token
          </h1>
        </div>
        <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>
          Live analytics powered by the <a href="https://docs.bags.fm" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 700 }}>Bags API</a>.
        </p>
      </div>

      {/* Price + Stats Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
        marginBottom: 32,
      }}>
        {/* Price */}
        <div style={{ padding: "20px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", margin: "0 0 8px" }}>Price</p>
          <p style={{ fontSize: 24, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--text-primary)", margin: 0 }}>
            ${pool?.price ? (pool.price < 0.01 ? pool.price.toFixed(6) : pool.price.toFixed(4)) : "—"}
          </p>
          {pool && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 700, marginTop: 6,
              color: isPositive ? "var(--positive)" : "var(--negative)",
            }}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(pool.price_24h_change).toFixed(1)}%
            </span>
          )}
        </div>

        {/* Market Cap */}
        <div style={{ padding: "20px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", margin: "0 0 8px" }}>Market Cap</p>
          <p style={{ fontSize: 24, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--text-primary)", margin: 0 }}>
            {pool?.market_cap ? formatUsd(pool.market_cap) : "—"}
          </p>
        </div>

        {/* Volume */}
        <div style={{ padding: "20px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", margin: "0 0 8px" }}>24h Volume</p>
          <p style={{ fontSize: 24, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--text-primary)", margin: 0 }}>
            {pool?.volume_24h ? formatUsd(pool.volume_24h) : "—"}
          </p>
        </div>

        {/* Liquidity */}
        <div style={{ padding: "20px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", margin: "0 0 8px" }}>Liquidity</p>
          <p style={{ fontSize: 24, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--text-primary)", margin: 0 }}>
            {pool?.liquidity ? formatUsd(pool.liquidity) : "—"}
          </p>
        </div>
      </div>

      {/* Lifetime Fees */}
      {stats?.lifetimeFees && (
        <div style={{
          padding: "24px",
          background: "var(--accent-muted)",
          border: "1px solid rgba(97, 186, 101, 0.3)",
          borderRadius: 3,
          marginBottom: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", margin: "0 0 4px" }}>
              <BarChart3 size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
              Total Lifetime Fees Generated
            </p>
            <p style={{ fontSize: 32, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--accent)", margin: 0 }}>
              {formatSol(stats.lifetimeFees)} SOL
            </p>
          </div>
          <a
            href={`https://bags.fm/${TOKEN_MINT}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ height: 40, padding: "0 20px", fontSize: 14, flexShrink: 0 }}
          >
            Trade on Bags <ArrowUpRight size={14} />
          </a>
        </div>
      )}

      {/* Two column: Creators + Claim Events */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 24,
      }}>
        {/* Creators / Fee Claimers */}
        {stats?.creators && stats.creators.length > 0 && (
          <div style={{ padding: "24px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, fontFamily: "Nunito, sans-serif", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
              <Users size={18} /> Token Creators
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {stats.creators.map((creator, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {creator.pfp && (
                    <img
                      src={creator.pfp}
                      alt=""
                      width={32}
                      height={32}
                      style={{ borderRadius: "50%", objectFit: "cover" }}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {creator.providerUsername || creator.twitterUsername || shortenWallet(creator.wallet)}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0, fontWeight: 500 }}>
                      {creator.provider}{creator.isCreator ? " · Creator" : ""}
                    </p>
                  </div>
                  <span style={{
                    fontSize: 13, fontWeight: 700,
                    fontFamily: "JetBrains Mono, monospace",
                    color: "var(--accent)",
                  }}>
                    {(creator.royaltyBps / 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Claim Events */}
        {stats?.claimEvents && stats.claimEvents.length > 0 && (
          <div style={{ padding: "24px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, fontFamily: "Nunito, sans-serif", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
              <Clock size={18} /> Recent Fee Claims
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {stats.claimEvents.map((event, i) => (
                <a
                  key={i}
                  href={`https://solscan.io/tx/${event.signature}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    borderRadius: 3,
                    textDecoration: "none",
                    fontSize: 13,
                    transition: "border-color 0.15s",
                  }}
                >
                  <div>
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 600, color: "var(--text-primary)" }}>
                      {shortenWallet(event.wallet)}
                    </span>
                    <span style={{ color: "var(--text-muted)", marginLeft: 8, fontSize: 12 }}>
                      {formatTime(event.timestamp)}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: "var(--positive)", fontFamily: "JetBrains Mono, monospace" }}>
                    +{formatSol(event.amount)} SOL
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Claim Stats */}
      {stats?.claimStats && stats.claimStats.length > 0 && (
        <div style={{ marginTop: 24, padding: "24px", background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 3 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, fontFamily: "Nunito, sans-serif", margin: "0 0 16px" }}>
            Fee Claim Totals
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stats.claimStats.map((stat, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 14px", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 3,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {stat.pfp && (
                    <img src={stat.pfp} alt="" width={28} height={28} style={{ borderRadius: "50%" }}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  <span style={{ fontSize: 14, fontWeight: 700 }}>
                    {stat.providerUsername || stat.twitterUsername || shortenWallet(stat.wallet)}
                  </span>
                  {stat.isCreator && (
                    <span className="pill" style={{ fontSize: 11, padding: "1px 6px", background: "var(--accent-muted)", color: "var(--accent)", border: "1px solid rgba(97,186,101,0.3)" }}>Creator</span>
                  )}
                </div>
                <span style={{ fontWeight: 800, fontFamily: "JetBrains Mono, monospace", color: "var(--positive)" }}>
                  {formatSol(stat.totalClaimed)} SOL
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
