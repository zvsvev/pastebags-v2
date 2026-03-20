"use client";

import { useEffect, useState } from "react";
import { getAllPublicPastes, type Paste, isPasteExpired } from "@/lib/supabase";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";

export default function FeedPage() {
    const [pastes, setPastes] = useState<Paste[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAllPublicPastes(100)
            .then(setPastes)
            .finally(() => setLoading(false));
    }, []);

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const shortenWallet = (w: string) => `${w.slice(0, 4)}...${w.slice(-4)}`;

    return (
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
            <div style={{ marginBottom: 48 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>
                    Public Feed
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>
                    Browse all public pastes created by the community.
                </p>
            </div>

            {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="card pulse" style={{ height: 100, borderRadius: 3, border: "1px solid var(--border)", background: "var(--bg-elevated)", boxShadow: "none" }} />
                    ))}
                </div>
            ) : pastes.length === 0 ? (
                <div style={{
                    padding: "48px 24px",
                    textAlign: "center",
                    background: "var(--bg-elevated)",
                    borderRadius: 3,
                    border: "1px solid var(--border)"
                }}>
                    <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>No public pastes yet</p>
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "8px 0 0" }}>Be the first to create one!</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {pastes.filter(p => !isPasteExpired(p)).map((paste) => {
                        const creatorWallet = (paste as Paste & { users?: { wallet_address: string } }).users?.wallet_address;
                        return (
                            <div
                                key={paste.id}
                                className="card fade-in"
                                style={{
                                    padding: "16px 20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 12,
                                    background: "var(--bg-surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 3,
                                    boxShadow: "none",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <Link
                                            href={`/${paste.slug}`}
                                            style={{
                                                fontSize: 20,
                                                fontWeight: 800,
                                                fontFamily: "Nunito, sans-serif",
                                                letterSpacing: "-0.01em",
                                                color: "var(--text-primary)",
                                                textDecoration: "none",
                                                display: "block",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                marginBottom: 8,
                                            }}
                                        >
                                            {paste.title}
                                        </Link>
                                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontWeight: 600 }}>
                                            <span
                                                style={{
                                                    fontSize: 13,
                                                    color: "var(--text-secondary)",
                                                    fontFamily: "JetBrains Mono, monospace",
                                                    background: "var(--bg-elevated)",
                                                    padding: "2px 8px",
                                                    border: "1px solid var(--border)",
                                                    borderRadius: 2,
                                                }}
                                            >
                                                /{paste.slug}
                                            </span>
                                            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
                                            <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                                                <Clock size={12} style={{ marginRight: 4, verticalAlign: "middle" }} />
                                                {formatDate(paste.created_at)}
                                            </span>
                                            {creatorWallet && (
                                                <>
                                                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
                                                    <Link
                                                        href={`/profile/${creatorWallet}`}
                                                        style={{
                                                            fontFamily: "JetBrains Mono, monospace",
                                                            fontSize: 12,
                                                            color: "var(--accent)",
                                                            textDecoration: "none",
                                                            background: "var(--accent-muted)",
                                                            padding: "2px 8px",
                                                            border: "1px solid rgba(97, 186, 101, 0.3)",
                                                            borderRadius: 2,
                                                        }}
                                                    >
                                                        {shortenWallet(creatorWallet)}
                                                    </Link>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <Link href={`/${paste.slug}`} className="btn-ghost" style={{ fontSize: 13, padding: "0 14px", height: 32, background: "var(--bg-elevated)", flexShrink: 0, display: "flex", alignItems: "center", gap: 6 }}>
                                        <Eye size={14} /> View
                                    </Link>
                                </div>

                                {paste.content && (
                                    <p
                                        style={{
                                            fontSize: 14,
                                            color: "var(--text-secondary)",
                                            overflow: "hidden",
                                            display: "-webkit-box",
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: "vertical",
                                            lineHeight: 1.6,
                                            fontFamily: "JetBrains Mono, monospace",
                                            margin: 0,
                                        }}
                                    >
                                        {paste.content.slice(0, 200)}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && pastes.length > 0 && (
                <p style={{ fontSize: 14, color: "var(--text-muted)", textAlign: "center", marginTop: 32, fontWeight: 500 }}>
                    Showing {pastes.filter(p => !isPasteExpired(p)).length} public pastes
                </p>
            )}
        </div>
    );
}
