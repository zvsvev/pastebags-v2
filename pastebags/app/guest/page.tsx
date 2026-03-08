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
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    marginBottom: 32,
                    flexWrap: "wrap",
                    gap: 12,
                }}
            >
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Guest Feed</h1>
                        <span
                            className="pill"
                            style={{
                                background: "var(--accent-muted)",
                                color: "var(--accent)",
                                border: "1px solid var(--accent)",
                                fontSize: 11,
                            }}
                        >
                            Public
                        </span>
                    </div>
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        Pastes created by guests — no wallet needed. All pastes here are public.
                    </p>
                </div>
                <Link
                    href="/guest/new"
                    className="btn-primary"
                    style={{ fontSize: 14, padding: "9px 20px" }}
                >
                    + Guest Paste
                </Link>
            </div>

            {/* Feed */}
            {pastes.length === 0 ? (
                <div
                    className="card"
                    style={{
                        padding: "48px 24px",
                        textAlign: "center",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        alignItems: "center",
                    }}
                >
                    <span style={{ fontSize: 40 }}>👤</span>
                    <p style={{ fontSize: 16, fontWeight: 500 }}>No guest pastes yet</p>
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                        Be the first to create a guest paste!
                    </p>
                    <Link
                        href="/guest/new"
                        className="btn-primary"
                        style={{ marginTop: 8 }}
                    >
                        Create Guest Paste
                    </Link>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {pastes.map((paste) => (
                        <PasteCard key={paste.id} paste={paste} />
                    ))}
                </div>
            )}

            {pastes.length > 0 && (
                <p
                    style={{
                        fontSize: 13,
                        color: "var(--text-muted)",
                        textAlign: "center",
                        marginTop: 24,
                    }}
                >
                    {pastes.length} guest paste{pastes.length !== 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}
