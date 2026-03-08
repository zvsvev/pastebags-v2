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
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 700 }}>Guest Paste</h1>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
                        No wallet needed — paste instantly. Always public.
                    </p>
                </div>
                <Link href="/guest" className="btn-ghost" style={{ fontSize: 13 }}>
                    ← Guest Feed
                </Link>
            </div>

            {/* Info banner */}
            <div
                className="card"
                style={{
                    padding: "12px 16px",
                    marginBottom: 20,
                    background: "var(--accent-muted)",
                    border: "1px solid var(--accent)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 13,
                    color: "var(--text-secondary)",
                }}
            >
                <span style={{ fontSize: 18 }}>👤</span>
                <span>
                    Guest pastes are <strong>always public</strong> and cannot be edited or deleted.{" "}
                    <Link href="/" style={{ color: "var(--accent)", textDecoration: "underline" }}>
                        Connect a wallet
                    </Link>{" "}
                    for full features.
                </span>
            </div>

            {error && (
                <div
                    style={{
                        marginBottom: 20,
                        padding: "10px 14px",
                        background: "var(--negative-muted)",
                        border: "1px solid var(--negative)",
                        borderRadius: 8,
                        color: "var(--negative)",
                        fontSize: 14,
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
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <label className="label" style={{ marginBottom: 0 }}>Content *</label>
                        <button
                            type="button"
                            className="btn-ghost"
                            style={{ fontSize: 12, padding: "4px 10px" }}
                            onClick={() => setPreview(!preview)}
                        >
                            {preview ? "✏ Edit" : "👁 Preview"}
                        </button>
                    </div>
                    {preview ? (
                        <div className="card" style={{ padding: "16px 20px", minHeight: 300 }}>
                            {content ? <MarkdownRenderer content={content} /> : (
                                <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Nothing to preview yet.</p>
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
                    style={{ alignSelf: "flex-start", fontSize: 15, padding: "10px 24px" }}
                >
                    {submitting ? (
                        <>
                            <svg className="spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                                <path d="M12 2a10 10 0 0 1 10 10" />
                            </svg>
                            Creating...
                        </>
                    ) : "Create Guest Paste"}
                </button>
            </form>
        </div>
    );
}
