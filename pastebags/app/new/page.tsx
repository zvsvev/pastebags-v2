"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsPasteHolder } from "@/hooks/useIsPasteHolder";
import PasteEditor from "@/components/PasteEditor";

function expiryToTimestamp(expiry: string): string | null {
  if (expiry === "never") return null;
  const now = new Date();
  if (expiry === "1h") now.setHours(now.getHours() + 1);
  else if (expiry === "24h") now.setHours(now.getHours() + 24);
  else if (expiry === "7d") now.setDate(now.getDate() + 7);
  return now.toISOString();
}

export default function NewPastePage() {
  const router = useRouter();
  const { ready, authenticated } = usePrivy();
  const { walletAddress, loading } = useCurrentUser();
  const { isHolder } = useIsPasteHolder(walletAddress);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [slug, setSlug] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [expiry, setExpiry] = useState("never");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !authenticated) router.push("/");
  }, [ready, authenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) return;

    setSubmitting(true);
    setError(null);

    const expiresAt = expiryToTimestamp(expiry);

    try {
      const res = await fetch("/api/paste/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          title: title.trim(),
          content,
          slug: isHolder && slug.trim() ? slug.trim() : undefined,
          isPublic,
          expiresAt,
        }),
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

  if (!ready || loading) {
    return (
      <div style={{ maxWidth: 860, margin: "60px auto", padding: "0 32px" }}>
        <div className="pulse card" style={{ height: 600, border: "none", background: "var(--bg-elevated)", borderRadius: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      <div style={{ background: "var(--bg-surface)", borderRadius: 3, border: "1px solid var(--border)", padding: "32px 24px", boxShadow: "var(--shadow-elevated)" }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>Create a new paste</h1>
          <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>Write your content snippet below.</p>
        </div>

        {error && (
          <div
            style={{
              marginBottom: 24,
              padding: "16px 20px",
              background: "var(--negative-muted)",
              borderRadius: 3,
              border: "1px solid var(--negative)",
              color: "var(--negative)",
              fontSize: 14,
              fontWeight: 600
            }}
          >
            {error}
          </div>
        )}

        <PasteEditor
          title={title}
          content={content}
          slug={slug}
          isPublic={isPublic}
          expiry={expiry}
          isHolder={isHolder}
          isLoading={submitting}
          onTitleChange={setTitle}
          onContentChange={setContent}
          onSlugChange={setSlug}
          onPublicChange={setIsPublic}
          onExpiryChange={setExpiry}
          onSubmit={handleSubmit}
          submitLabel="Create Paste"
        />
      </div>
    </div>
  );
}
