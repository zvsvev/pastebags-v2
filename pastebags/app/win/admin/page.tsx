"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { Loader2, ExternalLink, Check, X, ShieldAlert } from "lucide-react";
import { shortenAddress } from "@/lib/solana";

export default function WinAdminPage() {
    const { publicKey } = useWallet();
    const [submissions, setSubmissions] = useState<(Record<string, unknown> & { id: string, task_type: string, created_at: string, proof_link: string })[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    const isAdmin = publicKey?.toString() === process.env.NEXT_PUBLIC_ADMIN_WALLET;

    useEffect(() => {
        if (isAdmin) {
            fetchSubmissions();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAdmin, publicKey]);

    const fetchSubmissions = async () => {
        if (!publicKey) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/event/admin/review?wallet=${publicKey.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setSubmissions(data);
            }
        } catch {}
        setLoading(false);
    };

    const handleReview = async (submissionId: string, action: "approve" | "reject", hasBlueCheck = false) => {
        if (!publicKey) return;
        setProcessingId(submissionId);
        
        try {
            const res = await fetch("/api/event/admin/review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    wallet: publicKey.toString(),
                    submissionId,
                    action,
                    hasBlueCheck
                })
            });
            
            if (res.ok) {
                setSubmissions(prev => prev.filter(s => s.id !== submissionId));
            } else {
                const data = await res.json();
                alert(data.error || "Failed to process");
            }
        } catch {
            alert("An error occurred");
        }
        setProcessingId(null);
    };

    if (!publicKey) {
        return (
            <div style={{ padding: 120, textAlign: "center" }}>
                <ShieldAlert size={48} color="var(--negative)" style={{ margin: "0 auto 24px" }} />
                <h1 style={{ fontSize: 24, fontWeight: 800 }}>Admin Access Required</h1>
                <p style={{ color: "var(--text-secondary)", marginTop: 12 }}>Please connect the authorized admin wallet.</p>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div style={{ padding: 120, textAlign: "center" }}>
                <ShieldAlert size={48} color="var(--negative)" style={{ margin: "0 auto 24px" }} />
                <h1 style={{ fontSize: 24, fontWeight: 800 }}>Unauthorized</h1>
                <p style={{ color: "var(--text-secondary)", marginTop: 12 }}>Wallet {shortenAddress(publicKey.toString())} is not an admin.</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "60px 24px 80px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 48 }}>
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>Admin Review Panel</h1>
                    <p style={{ color: "var(--text-secondary)", fontWeight: 600 }}>WIN TOGETHER Event Manual Task Verification</p>
                </div>
                <button onClick={fetchSubmissions} className="btn-ghost" style={{ padding: "0 16px", height: 40 }}>
                    Refresh List
                </button>
            </div>

            {loading ? (
                <div style={{ padding: 64, display: "flex", justifyContent: "center" }}>
                    <Loader2 size={32} className="animate-spin" color="var(--text-muted)" />
                </div>
            ) : submissions.length === 0 ? (
                <div className="card" style={{ padding: 64, textAlign: "center", color: "var(--text-muted)", fontWeight: 600 }}>
                    No pending submissions to review. You&apos;re all caught up!
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {submissions.map(sub => (
                        <div key={sub.id} className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <div>
                                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Task: {sub.task_type}</h3>
                                    <div style={{ fontSize: 14, color: "var(--text-secondary)", display: "flex", gap: 8, alignItems: "center" }}>
                                        <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>@{(sub.event_participants as Record<string, unknown>).x_username as string}</span>
                                        <span style={{ color: "var(--border-subtle)" }}>|</span>
                                        <span style={{ fontFamily: "monospace" }}>{shortenAddress((sub.event_participants as Record<string, unknown>).wallet_address as string)}</span>
                                    </div>
                                </div>
                                <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>
                                    {new Date(sub.created_at).toLocaleString()}
                                </div>
                            </div>

                            <div style={{ padding: 16, background: "var(--bg-primary)", borderRadius: 8, border: "1px dashed var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                                <div style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 14, fontFamily: "monospace", color: sub.proof_link === "self-verify" ? "var(--text-muted)" : "var(--accent)" }}>
                                    {sub.proof_link}
                                </div>
                                {sub.proof_link !== "self-verify" && (
                                    <a href={sub.proof_link} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 32, padding: "0 12px", fontSize: 13, gap: 6 }}>
                                        Open Link <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>

                            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
                                <button 
                                    onClick={() => handleReview(sub.id, "reject")}
                                    disabled={processingId === sub.id}
                                    style={{ height: 40, padding: "0 20px", display: "flex", alignItems: "center", gap: 8, borderRadius: 8, background: "var(--negative)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", opacity: processingId === sub.id ? 0.5 : 1 }}
                                >
                                    {processingId === sub.id ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />} Reject
                                </button>
                                
                                {sub.task_type === "creative_post" ? (
                                    <>
                                        <button 
                                            onClick={() => handleReview(sub.id, "approve", false)}
                                            disabled={processingId === sub.id}
                                            style={{ height: 40, padding: "0 20px", display: "flex", alignItems: "center", gap: 8, borderRadius: 8, background: "var(--positive)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", opacity: processingId === sub.id ? 0.5 : 1 }}
                                        >
                                            <Check size={16} /> Approve (Normal 1K)
                                        </button>
                                        <button 
                                            onClick={() => handleReview(sub.id, "approve", true)}
                                            disabled={processingId === sub.id}
                                            style={{ height: 40, padding: "0 20px", display: "flex", alignItems: "center", gap: 8, borderRadius: 8, background: "var(--accent)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", opacity: processingId === sub.id ? 0.5 : 1 }}
                                        >
                                            <ShieldAlert size={16} /> Approve (Premium 2K)
                                        </button>
                                    </>
                                ) : (
                                    <button 
                                        onClick={() => handleReview(sub.id, "approve")}
                                        disabled={processingId === sub.id}
                                        style={{ height: 40, padding: "0 20px", display: "flex", alignItems: "center", gap: 8, borderRadius: 8, background: "var(--positive)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", opacity: processingId === sub.id ? 0.5 : 1 }}
                                    >
                                        {processingId === sub.id ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Approve & Award Points
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
