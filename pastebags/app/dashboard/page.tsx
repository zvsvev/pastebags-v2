"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsPasteHolder } from "@/hooks/useIsPasteHolder";
import { getPastesByWallet, type Paste } from "@/lib/supabase";
import PasteCard from "@/components/PasteCard";
import HolderBadge from "@/components/HolderBadge";
import BuyPasteWidget from "@/components/BuyPasteWidget";
import Link from "next/link";
import { ClipboardList, Trophy, TrendingUp, Eye, Twitter, Github, CheckCircle2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { ready, authenticated } = usePrivy();
  const { walletAddress, loading: userLoading } = useCurrentUser();
  const { isHolder, isLoading: holderLoading } = useIsPasteHolder(walletAddress);
  const [pastes, setPastes] = useState<Paste[]>([]);
  const [pastesLoading, setPastesLoading] = useState(true);
  const [rewardInfo, setRewardInfo] = useState<{
    rank: number;
    total_views: number;
    reputation_score: number;
    fee_share_bps: number;
  } | null>(null);

  const [profile, setProfile] = useState<{ username: string | null; display_name: string | null; avatar_url: string | null } | null>(null);
  const [linkingSocial, setLinkingSocial] = useState(false);
  const [socialProvider, setSocialProvider] = useState<"twitter" | "github">("twitter");
  const [socialUsername, setSocialUsername] = useState("");
  const [socialError, setSocialError] = useState("");

  useEffect(() => {
    if (ready && !authenticated) {
      router.push("/");
    }
  }, [ready, authenticated, router]);

  useEffect(() => {
    if (!walletAddress) return;
    setPastesLoading(true);
    getPastesByWallet(walletAddress)
      .then(setPastes)
      .finally(() => setPastesLoading(false));

    // Fetch user profile
    fetch(`/api/user/profile?wallet=${walletAddress}`)
      .then(res => res.json())
      .then(data => {
        if (data.user) setProfile(data.user);
      })
      .catch(console.error);

    // Fetch leaderboard to check if user is a top author
    fetch("/api/leaderboard")
      .then((res) => res.json())
      .then((data) => {
        if (data.entries) {
          const entry = data.entries.find(
            (e: { wallet_address: string }) => e.wallet_address === walletAddress
          );
          if (entry) setRewardInfo(entry);
        }
      })
      .catch(() => {});
  }, [walletAddress]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this paste? This action cannot be undone.")) return;
    const res = await fetch("/api/paste/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pasteId: id, walletAddress }),
    });
    if (res.ok) {
      setPastes((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleLinkSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialUsername.trim()) return;
    
    setLinkingSocial(true);
    setSocialError("");
    
    try {
      const res = await fetch("/api/user/link-social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          provider: socialProvider,
          username: socialUsername.trim().replace(/^@/, "")
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to link social account");
      
      setProfile(data.profile);
      setSocialUsername("");
    } catch (err: any) {
      setSocialError(err.message);
    } finally {
      setLinkingSocial(false);
    }
  };

  if (!ready || userLoading) {
    return (
      <div style={{ maxWidth: 860, margin: "80px auto", padding: "0 32px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card pulse" style={{ height: 120, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "64px 32px" }}>
      {/* Header - Pivy Minimalist Dashboard style */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 48,
        flexWrap: "wrap", gap: 16
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 32, letterSpacing: "-0.02em", margin: 0 }}>Dashboard</h1>
            {!holderLoading && isHolder && <HolderBadge />}
          </div>
          <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, margin: 0 }}>
            Manage your pastes and settings
          </p>
        </div>

        <Link href="/new" className="btn-primary" style={{ height: 40, padding: "0 20px", fontSize: 14 }}>
          + Create Paste
        </Link>
      </div>

      {/* Buy widget for non-holders */}
      {!holderLoading && !isHolder && (
        <div style={{ marginBottom: 40 }}>
          <BuyPasteWidget />
        </div>
      )}

      {/* Your Rewards card */}
      {rewardInfo && (
        <div style={{
          marginBottom: 40,
          padding: "24px",
          background: rewardInfo.rank <= 5 ? "var(--accent-muted)" : "var(--bg-surface)",
          border: rewardInfo.rank <= 5 ? "1px solid rgba(97, 186, 101, 0.3)" : "1px solid var(--border)",
          borderRadius: 3,
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Trophy size={20} color="var(--accent)" />
                <h3 style={{ fontSize: 18, fontWeight: 900, fontFamily: "Nunito, sans-serif", margin: 0 }}>
                  Your Author Rewards
                </h3>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
                <span>Rank #{rewardInfo.rank}</span>
                <span style={{ color: "var(--text-muted)" }}>·</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Eye size={14} /> {rewardInfo.total_views.toLocaleString()} views
                </span>
                <span style={{ color: "var(--text-muted)" }}>·</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <TrendingUp size={14} /> Score: {rewardInfo.reputation_score.toLocaleString()}
                </span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              {rewardInfo.fee_share_bps > 0 ? (
                <>
                  <p style={{ fontSize: 28, fontWeight: 900, fontFamily: "JetBrains Mono, monospace", color: "var(--accent)", margin: 0 }}>
                    {(rewardInfo.fee_share_bps / 100).toFixed(1)}%
                  </p>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 600, margin: 0 }}>
                    of $PASTE trading fees
                  </p>
                </>
              ) : (
                <p style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, margin: 0 }}>
                  Reach top 5 to earn fees
                </p>
              )}
            </div>
          </div>
          <Link href="/leaderboard" style={{ display: "inline-block", marginTop: 12, fontSize: 13, fontWeight: 700, color: "var(--accent)", textDecoration: "none" }}>
            View Leaderboard →
          </Link>
        </div>
      )}

      {/* Social Identity Linking */}
      <div style={{
        marginBottom: 40,
        padding: "24px",
        background: profile?.username ? "var(--positive-muted)" : "var(--bg-surface)",
        border: profile?.username ? "1px solid rgba(97, 186, 101, 0.3)" : "1px solid var(--border)",
        borderRadius: 3,
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ flex: "1 1 auto", minWidth: 300 }}>
            <h3 style={{ fontSize: 18, fontWeight: 900, fontFamily: "Nunito, sans-serif", margin: "0 0 8px", display: "flex", alignItems: "center", gap: 8 }}>
              {profile?.username ? <><CheckCircle2 size={20} color="var(--positive)" /> Social Profile Verified</> : "Verify Social Profile"}
            </h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "0 0 16px", maxWidth: 460 }}>
              {profile?.username 
                ? "Your identity is verified. Your avatar and username will appear on your pastes and the leaderboard."
                : "Link your Twitter or GitHub using the Bags API to show your avatar and username next to your pastes."}
            </p>
            
            {profile?.username ? (
              <div style={{ display: "flex", alignItems: "center", gap: 16, background: "var(--bg-elevated)", padding: "12px 16px", borderRadius: 3, border: "1px solid var(--border)", width: "fit-content" }}>
                {profile.avatar_url && (
                  <img src={profile.avatar_url} alt="Avatar" width={48} height={48} style={{ borderRadius: "50%" }} />
                )}
                <div>
                  <p style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{profile.display_name || profile.username}</p>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, fontFamily: "JetBrains Mono, monospace" }}>@{profile.username}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLinkSocial} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <select 
                    value={socialProvider}
                    onChange={(e) => setSocialProvider(e.target.value as "twitter"|"github")}
                    style={{ padding: "0 12px", borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", color: "var(--text-primary)", fontWeight: 600, height: 40 }}
                  >
                    <option value="twitter">Twitter</option>
                    <option value="github">GitHub</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Username/Handle"
                    value={socialUsername}
                    onChange={(e) => setSocialUsername(e.target.value)}
                    style={{ flex: 1, padding: "0 12px", borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", color: "var(--text-primary)", height: 40 }}
                    required
                  />
                </div>
                {socialError && <p style={{ color: "var(--negative)", fontSize: 13, margin: 0 }}>{socialError}</p>}
                <button type="submit" disabled={linkingSocial || !socialUsername.trim()} className="btn-primary" style={{ height: 40 }}>
                  {linkingSocial ? "Verifying with Bags API..." : "Verify Ownership"}
                </button>
                <a href="https://bags.fm/settings" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center", textDecoration: "underline" }}>
                  Ensure your account is linked to this wallet on bags.fm first
                </a>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Pastes list */}
      <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "24px 16px", boxShadow: "var(--shadow-elevated)" }}>
        <h2 style={{ fontSize: 18, marginBottom: 20, paddingBottom: 12, borderBottom: "1px solid var(--border)", letterSpacing: "-0.01em" }}>
          Your Pastes
        </h2>

        {pastesLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2].map((i) => (
              <div key={i} className="card pulse" style={{ height: 100, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
            ))}
          </div>
        ) : pastes.length === 0 ? (
          <div style={{
            padding: "48px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            alignItems: "center",
            background: "var(--bg-elevated)",
            borderRadius: 3,
            border: "1px solid var(--border)"
          }}>
            <span style={{
              fontSize: 48,
              width: 80, height: 80,
              background: "var(--bg-surface)",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%",
              marginBottom: 8
            }}><ClipboardList size={40} color="var(--text-muted)" /></span>
            <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>It&apos;s quiet here</p>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0 }}>You haven&apos;t created any pastes yet.</p>
            <Link href="/new" className="btn-primary" style={{ marginTop: 12, height: 40 }}>
              Create your first paste
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pastes.map((paste) => (
              <PasteCard key={paste.id} paste={paste} showActions onDelete={handleDelete} />
            ))}
          </div>
        )}

        {pastes.length > 0 && (
          <p style={{ fontSize: 14, color: "var(--text-muted)", textAlign: "center", marginTop: 32, fontWeight: 500 }}>
            {pastes.length} item{pastes.length !== 1 ? "s" : ""} securely stored
          </p>
        )}
      </div>
    </div>
  );
}
