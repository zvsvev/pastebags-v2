"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsPasteHolder } from "@/hooks/useIsPasteHolder";
import { supabase, type Paste, getUserByWallet } from "@/lib/supabase";
import PasteEditor from "@/components/PasteEditor";

function timestampToExpiry(expiresAt: string | null): string {
  if (!expiresAt) return "never";
  const expiry = new Date(expiresAt);
  const now = new Date();
  const diffMs = expiry.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  if (diffHours <= 1.5) return "1h";
  if (diffHours <= 25) return "24h";
  return "7d";
}

function expiryToTimestamp(expiry: string): string | null {
  if (expiry === "never") return null;
  const now = new Date();
  if (expiry === "1h") now.setHours(now.getHours() + 1);
  else if (expiry === "24h") now.setHours(now.getHours() + 24);
  else if (expiry === "7d") now.setDate(now.getDate() + 7);
  return now.toISOString();
}

export default function EditPastePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { ready, authenticated } = usePrivy();
  const { walletAddress, loading: userLoading } = useCurrentUser();
  const { isHolder } = useIsPasteHolder(walletAddress);

  const [paste, setPaste] = useState<Paste | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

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

  useEffect(() => {
    if (!params.id || !walletAddress) return;

    async function load() {
      const { data } = await supabase.from("pastes").select("*").eq("id", params.id).single();
      if (!data) { setPageLoading(false); return; }

      // Check ownership
      const dbUser = await getUserByWallet(walletAddress!);
      if (!dbUser || data.user_id !== dbUser.id) {
        setUnauthorized(true);
        setPageLoading(false);
        return;
      }

      setPaste(data);
      setTitle(data.title);
      setContent(data.content);
      setSlug(data.slug);
      setIsPublic(data.is_public);
      setExpiry(timestampToExpiry(data.expires_at));
      setPageLoading(false);
    }

    load();
  }, [params.id, walletAddress]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paste || !walletAddress) return;

    setSubmitting(true);
    setError(null);

    const finalSlug = isHolder && slug.trim() ? slug.trim() : paste.slug;
    const expiresAt = expiryToTimestamp(expiry);

    try {
      const res = await fetch("/api/paste/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pasteId: paste.id,
          walletAddress,
          title: title.trim(),
          content,
          slug: finalSlug,
          isPublic,
          expiresAt,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update paste");
        setSubmitting(false);
        return;
      }

      router.push(`/${data.slug}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  if (!ready || userLoading || pageLoading) {
    return (
      <div style={{ maxWidth: 860, margin: "60px auto", padding: "0 32px" }}>
        <div className="pulse card" style={{ height: 600, border: "none", background: "var(--bg-elevated)", borderRadius: 32 }} />
      </div>
    );
  }

  if (unauthorized || !paste) {
    return (
      <div style={{ maxWidth: 860, margin: "60px auto", padding: "0 16px", textAlign: "center" }}>
        <div style={{ background: "var(--bg-surface)", padding: "40px 24px", borderRadius: 3, border: "1px solid var(--border)" }}>
          <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 12, fontFamily: "Nunito, sans-serif" }}>Not Authorized</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 16 }}>You do not have permission to edit this paste.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      <div style={{ background: "var(--bg-surface)", borderRadius: 3, padding: "32px 24px", border: "1px solid var(--border)", boxShadow: "var(--shadow-elevated)" }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.02em", margin: 0 }}>Edit Paste</h1>
          <p style={{ fontSize: 16, color: "var(--text-secondary)", fontWeight: 500, marginTop: 8 }}>Update your snippet details.</p>
        </div>

        {error && (
          <div style={{ marginBottom: 24, padding: "12px 16px", background: "var(--negative-muted)", border: "1px solid var(--negative)", borderRadius: 3, color: "var(--negative)", fontSize: 14, fontWeight: 600 }}>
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
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
}
