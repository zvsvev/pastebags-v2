"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsPasteHolder } from "@/hooks/useIsPasteHolder";
import { supabase } from "@/lib/supabase";
import PasteEditor from "@/components/PasteEditor";
import { nanoid } from "nanoid";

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
  const { user, walletAddress, loading } = useCurrentUser();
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
    if (!user) return;

    setSubmitting(true);
    setError(null);

    const finalSlug = isHolder && slug.trim() ? slug.trim() : nanoid(5);
    const expiresAt = expiryToTimestamp(expiry);

    const { data, error: dbError } = await supabase
      .from("pastes")
      .insert({
        user_id: user.id,
        title: title.trim(),
        content,
        slug: finalSlug,
        is_public: isPublic,
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (dbError) {
      // Slug collision: retry with a new one
      if (dbError.code === "23505") {
        setError("That slug is already taken. Try a different one.");
      } else {
        setError(dbError.message);
      }
      setSubmitting(false);
      return;
    }

    router.push(`/paste/${data.slug}`);
  };

  if (!ready || loading) {
    return (
      <div style={{ maxWidth: 720, margin: "60px auto", padding: "0 24px" }}>
        <div className="pulse card" style={{ height: 400 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 28 }}>New Paste</h1>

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
  );
}
