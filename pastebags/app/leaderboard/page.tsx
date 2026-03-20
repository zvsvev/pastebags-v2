"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Eye, TrendingUp, Award } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  wallet_address: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  total_pastes: number;
  total_views: number;
  holder_views: number;
  reputation_score: number;
  fee_share_bps: number;
}

interface LeaderboardData {
  entries: LeaderboardEntry[];
  meta: {
    authorPoolBps: number;
    topN: number;
    totalScore: number;
  };
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const shortenWallet = (w: string) => `${w.slice(0, 4)}...${w.slice(-4)}`;

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { background: "linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,215,0,0.05))", border: "1px solid rgba(255,215,0,0.3)" };
    if (rank === 2) return { background: "linear-gradient(135deg, rgba(192,192,192,0.15), rgba(192,192,192,0.05))", border: "1px solid rgba(192,192,192,0.3)" };
    if (rank === 3) return { background: "linear-gradient(135deg, rgba(205,127,50,0.15), rgba(205,127,50,0.05))", border: "1px solid rgba(205,127,50,0.3)" };
    return { background: "var(--bg-surface)", border: "1px solid var(--border)" };
  };

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <Trophy size={32} color="var(--accent)" />
          <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>
            Author Leaderboard
          </h1>
        </div>
        <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>
          Top paste authors ranked by reputation score. Top 5 earn a share of $PASTE trading fees.
        </p>

        {/* Info card */}
        <div style={{
          marginTop: 20,
          padding: "16px 20px",
          background: "var(--accent-muted)",
          border: "1px solid rgba(97, 186, 101, 0.3)",
          borderRadius: 3,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}>
          <Award size={20} color="var(--accent)" style={{ flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
              25% of $PASTE trading fees go to top 5 authors
            </p>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 500, margin: "4px 0 0" }}>
              Score = views + (holder views × 3). Holder views count more because they&apos;re harder to fake.
            </p>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="card pulse" style={{ height: 80, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
          ))}
        </div>
      ) : !data || data.entries.length === 0 ? (
        <div style={{
          padding: "48px 24px",
          textAlign: "center",
          background: "var(--bg-elevated)",
          borderRadius: 3,
          border: "1px solid var(--border)",
        }}>
          <Trophy size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
          <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>No authors ranked yet</p>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "8px 0 0" }}>
            Views are being tracked. Check back soon for rankings!
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.entries.map((entry) => (
            <div
              key={entry.wallet_address}
              className="card fade-in"
              style={{
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                borderRadius: 3,
                boxShadow: "none",
                ...getRankStyle(entry.rank),
              }}
            >
              {/* Rank */}
              <div style={{
                fontSize: entry.rank <= 3 ? 28 : 18,
                fontWeight: 900,
                fontFamily: "Nunito, sans-serif",
                minWidth: 48,
                textAlign: "center",
                color: entry.rank > 3 ? "var(--text-muted)" : undefined,
              }}>
                {getRankEmoji(entry.rank)}
              </div>

              {/* Author info */}
              <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12 }}>
                {entry.avatar_url && (
                  <img src={entry.avatar_url} alt="" width={40} height={40} style={{ borderRadius: "50%", objectFit: "cover" }} />
                )}
                <div>
                  <Link
                    href={`/profile/${entry.wallet_address}`}
                    style={{
                      display: "block",
                      fontSize: 16,
                      fontWeight: 800,
                      fontFamily: "Nunito, sans-serif",
                      color: "var(--text-primary)",
                      textDecoration: "none",
                      marginBottom: 4,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {entry.display_name || entry.username || shortenWallet(entry.wallet_address)}
                  </Link>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>
                    {entry.username && <span style={{ fontFamily: "JetBrains Mono, monospace" }}>@{entry.username}</span>}
                    {entry.username && <span style={{ color: "var(--text-muted)" }}>·</span>}
                    <span>{entry.total_pastes} paste{entry.total_pastes !== 1 ? "s" : ""}</span>
                    <span style={{ color: "var(--text-muted)" }}>·</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Eye size={12} /> {entry.total_views.toLocaleString()} views
                    </span>
                  </div>
                </div>
              </div>

              {/* Score + Fee share */}
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end", marginBottom: 4 }}>
                  <TrendingUp size={14} color="var(--accent)" />
                  <span style={{ fontSize: 18, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--text-primary)" }}>
                    {entry.reputation_score.toLocaleString()}
                  </span>
                </div>
                {entry.fee_share_bps > 0 && (
                  <span
                    className="pill"
                    style={{
                      background: "var(--positive-muted)",
                      color: "var(--positive)",
                      fontSize: 12,
                      padding: "2px 8px",
                      border: "1px solid var(--positive)",
                    }}
                  >
                    {(entry.fee_share_bps / 100).toFixed(1)}% fee share
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* How it works */}
      <div style={{
        marginTop: 48,
        padding: "24px",
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: 3,
      }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, fontFamily: "Nunito, sans-serif", margin: "0 0 16px" }}>
          How Reputation Score Works
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {[
            { label: "Regular View", value: "+1 point", desc: "Each unique viewer per day" },
            { label: "Holder View", value: "+3 points", desc: "$PASTE holders viewing your paste" },
            { label: "Self-Views", value: "Not counted", desc: "Your own views are excluded" },
          ].map((item) => (
            <div key={item.label} style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderRadius: 3, border: "1px solid var(--border)" }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", margin: 0 }}>{item.label}</p>
              <p style={{ fontSize: 20, fontWeight: 900, color: "var(--accent)", fontFamily: "JetBrains Mono, monospace", margin: "4px 0" }}>{item.value}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
