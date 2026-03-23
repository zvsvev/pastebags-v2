import type { Metadata } from "next";
export const metadata: Metadata = { title: "Guest Mode" };

import { createClient } from "@supabase/supabase-js";
import { type Paste } from "@/lib/supabase";
import PasteCard from "@/components/PasteCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

const GUEST_WALLET = "guest";

async function getGuestPastes(): Promise<Paste[]> {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Find the guest user
    const { data: guestUser } = await supabase
        .from("users")
        .select("id")
        .eq("wallet_address", GUEST_WALLET)
        .single();

    if (!guestUser) return [];

    const { data } = await supabase
        .from("pastes")
        .select("*")
        .eq("user_id", guestUser.id)
        .eq("is_public", true)
        .order("created_at", { ascending: false })
        .limit(50);

    return data ?? [];
}

export default async function GuestFeedPage() {
    const pastes = await getGuestPastes();

    return (
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "64px 32px" }}>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 48,
                    flexWrap: "wrap",
                    gap: 16,
                }}
            >
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <h1 style={{ fontSize: 32, letterSpacing: "-0.02em", margin: 0 }}>Guest Feed</h1>
                        <span
                            className="pill"
                            style={{
                                background: "var(--accent-muted)",
                                color: "var(--accent)",
                                fontSize: 13,
                            }}
                        >
                            Public
                        </span>
                    </div>
                    <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, margin: 0 }}>
                        Pastes created by guests | no wallet needed.
                    </p>
                </div>
                <Link
                    href="/guest/new"
                    className="btn-primary"
                    style={{ height: 40, padding: "0 20px", fontSize: 14 }}
                >
                    + Create Guest Paste
                </Link>
            </div>

            {/* Feed */}
            <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "24px 16px", boxShadow: "var(--shadow-elevated)" }}>
                {pastes.length === 0 ? (
                    <div
                        style={{
                            padding: "48px 24px",
                            textAlign: "center",
                            display: "flex",
                            flexDirection: "column",
                            gap: 16,
                            alignItems: "center",
                            background: "var(--bg-elevated)",
                            borderRadius: 3,
                            border: "1px solid var(--border)"
                        }}
                    >
                        <span style={{ fontSize: 48, width: 80, height: 80, background: "var(--bg-surface)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", marginBottom: 8 }}>👤</span>
                        <p style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>No guest pastes yet</p>
                        <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0 }}>
                            Be the first to create one!
                        </p>
                        <Link
                            href="/guest/new"
                            className="btn-primary"
                            style={{ marginTop: 12, height: 40 }}
                        >
                            Create Guest Paste
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {pastes.map((paste) => (
                            <PasteCard key={paste.id} paste={paste} />
                        ))}
                    </div>
                )}

                {pastes.length > 0 && (
                    <p
                        style={{
                            fontSize: 14,
                            color: "var(--text-muted)",
                            textAlign: "center",
                            marginTop: 32,
                            fontWeight: 500
                        }}
                    >
                        {pastes.length} guest paste{pastes.length !== 1 ? "s" : ""}
                    </p>
                )}
            </div>
        </div>
    );
}
