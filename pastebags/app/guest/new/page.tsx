"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import Link from "next/link";

export default function GuestNewPastePage() {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [preview, setPreview] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const res = await fetch("/api/paste/guest", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title.trim(), content }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Failed to create paste");
                setSubmitting(false);
                return;
            }

            router.push(`/${data.slug}`);
        } catch {
            setError("Network error. Please try again.");
            setSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>Guest Paste</h1>
                    <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>
                        No wallet needed — paste instantly. Always public.
                    </p>
                </div>
                <Link href="/guest" className="btn-ghost" style={{ fontSize: 15, padding: "0 20px", height: 48 }}>
                    ← Guest Feed
                </Link>
            </div>

            <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "32px 24px", boxShadow: "var(--shadow-elevated)" }}>
                {/* Info banner */}
                <div
                    style={{
                        padding: "16px 20px",
                        marginBottom: 32,
                        background: "var(--accent-muted)",
                        border: "1px solid rgba(97, 186, 101, 0.3)",
                        borderRadius: 3,
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        fontSize: 14,
                        color: "var(--text-primary)",
                        fontWeight: 500
                    }}
                >
                    <span style={{ fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, background: "var(--bg-surface)", borderRadius: "50%", flexShrink: 0 }}>👤</span>
                    <span>
                        Guest pastes are <strong>always public</strong> and cannot be edited or deleted.{" "}
                        <Link href="/" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 700 }}>
                            Connect a wallet
                        </Link>{" "}
                        for full features.
                    </span>
                </div>

                {error && (
                    <div
                        style={{
                            marginBottom: 24,
                            padding: "12px 16px",
                            background: "var(--negative-muted)",
                            border: "1px solid var(--negative)",
                            borderRadius: 3,
                            color: "var(--negative)",
                            fontSize: 14,
                            fontWeight: 600
                        }}
                    >
                        {error}
                    </div>
                )}
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {/* Title */}
                    <div>
                        <label className="label">Title *</label>
                        <input
                            className="input"
                            type="text"
                            placeholder="My awesome paste"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            maxLength={200}
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                            <label className="label" style={{ marginBottom: 0 }}>Content *</label>
                            <button
                                type="button"
                                className="btn-ghost"
                                style={{ fontSize: 14, padding: "0 16px", height: 36 }}
                                onClick={() => setPreview(!preview)}
                            >
                                {preview ? "✏ Edit" : "👁 Preview"}
                            </button>
                        </div>
                        {preview ? (
                            <div
                                style={{
                                    padding: "24px",
                                    minHeight: 400,
                                    background: "var(--bg-surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 3
                                }}>
                                {content ? <MarkdownRenderer content={content} /> : (
                                    <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: 14 }}>Nothing to preview yet.</p>
                                )}
                            </div>
                        ) : (
                            <textarea
                                className="textarea"
                                placeholder={"# Hello World\n\nPaste your content here. Markdown is supported."}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                                rows={16}
                            />
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        className="btn-primary"
                        type="submit"
                        disabled={submitting}
                        style={{ alignSelf: "flex-start", fontSize: 14, padding: "0 24px", height: 40, marginTop: 12 }}
                    >
                        {submitting ? (
                            <>
                                <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                                    <path d="M12 2a10 10 0 0 1 10 10" />
                                </svg>
                                Creating...
                            </>
                        ) : "Create Guest Paste"}
                    </button>
                </form>
            </div>
        </div>
    );
}
