"use client";

import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { type Paste } from "@/lib/supabase";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import TipButton from "@/components/TipButton";
import Link from "next/link";
import { saveAs } from "file-saver";

interface Props {
  paste: Paste;
  expired: boolean;
  expiryLabel: string;
  creatorWallet: string;
  shortenedCreator: string;
}

export default function PasteViewClient({ paste, expired, expiryLabel, creatorWallet, shortenedCreator }: Props) {
  const { authenticated } = usePrivy();
  const { walletAddress } = useCurrentUser();
  const router = useRouter();

  const isOwner = authenticated && walletAddress && creatorWallet === walletAddress;

  const handleDelete = async () => {
    if (!confirm("Delete this paste? This cannot be undone.")) return;
    const res = await fetch("/api/paste/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pasteId: paste.id, walletAddress }),
    });
    if (res.ok) {
      router.push("/dashboard");
    } else {
      alert("Failed to delete paste. Please try again.");
    }
  };

  const downloadAs = (ext: "md" | "txt") => {
    const fname = paste.title.replace(/[^a-z0-9]/gi, "-").toLowerCase();
    const blob = new Blob([paste.content], { type: "text/plain;charset=utf-8" });
    saveAs(blob, `${fname}.${ext}`);
  };

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${paste.slug}`
    : `https://pastebags.vercel.app/${paste.slug}`;

  const xShareHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(paste.title)}`;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "64px 32px" }}>
      {/* Header - Pivy Minimalist Style */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, marginBottom: 16, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.03em", flex: 1, minWidth: 0, margin: 0, lineHeight: 1.1 }}>
            {paste.title}
          </h1>

          <div style={{ display: "flex", gap: 12, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
            {!isOwner && creatorWallet && (
              <TipButton pasteId={paste.id} creatorWallet={creatorWallet} isOwner={!!isOwner} />
            )}
            {isOwner && (
              <>
                <Link href={`/edit/${paste.id}`} className="btn-ghost" style={{ padding: "0 20px", height: 44 }}>
                  Edit
                </Link>
                <button className="btn-danger" onClick={handleDelete} style={{ padding: "0 20px", height: 44 }}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Meta metadata pill-bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {creatorWallet && (
            <Link
              href={`/profile/${creatorWallet}`}
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 14,
                fontWeight: 600,
                color: "var(--accent)",
                textDecoration: "none",
                background: "var(--accent-muted)",
                padding: "6px 16px",
                borderRadius: 9999,
              }}
            >
              {shortenedCreator}
            </Link>
          )}
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>·</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>{formatDate(paste.created_at)}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>·</span>
          <span
            style={{
              fontSize: 14,
              color: expired ? "var(--negative)" : paste.expires_at ? "var(--text-muted)" : "var(--positive)",
              fontWeight: 700,
            }}
          >
            {expiryLabel}
          </span>
          {!paste.is_public && (
            <>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>·</span>
              <span className="pill" style={{ background: "var(--bg-elevated)", color: "var(--text-muted)", fontSize: 13, padding: "4px 12px" }}>
                🔒 Private
              </span>
            </>
          )}
        </div>
      </div>

      {/* Content Area */}
      {expired ? (
        <div
          style={{
            padding: "64px 32px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            alignItems: "center",
            background: "var(--negative-muted)",
            borderRadius: 8,
            border: "1px solid var(--negative)",
          }}
        >
          <span style={{ fontSize: 48 }}>⏱</span>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "var(--negative)" }}>This paste has expired</h2>
          <p style={{ fontSize: 16, fontWeight: 500, color: "var(--text-secondary)" }}>
            The content is no longer available to the public.
          </p>
          {isOwner && (
            <button className="btn-danger" onClick={handleDelete} style={{ marginTop: 12, borderRadius: 4 }}>
              Delete Paste
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            background: "var(--bg-surface)",
            padding: "32px",
            minHeight: 200,
            borderRadius: 4, /* Utilitarian Sharp Pastebin Style */
            border: "1px solid var(--border)",
            borderTop: "4px solid var(--accent)", /* Nice top colorful accent */
            boxShadow: "none" /* Remove elevating shadow */
          }}
        >
          <MarkdownRenderer content={paste.content} />
        </div>
      )}

      {/* Floating Toolbar (actions) */}
      {!expired && (
        <div style={{
          marginTop: 32,
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          background: "var(--bg-elevated)",
          padding: "16px 24px",
          borderRadius: 9999, /* Pill toolbar */
        }}>
          <Link href={`/raw/${paste.slug}`} target="_blank" className="btn-ghost" style={{ fontSize: 14, padding: "0 16px", height: 40, background: "transparent" }}>
            Raw
          </Link>
          <Link href={`/print/${paste.slug}`} target="_blank" className="btn-ghost" style={{ fontSize: 14, padding: "0 16px", height: 40, background: "transparent" }}>
            Print
          </Link>
          <button className="btn-ghost" onClick={() => downloadAs("md")} style={{ fontSize: 14, padding: "0 16px", height: 40, background: "transparent" }}>
            ↓ MD
          </button>
          <button className="btn-ghost" onClick={() => downloadAs("txt")} style={{ fontSize: 14, padding: "0 16px", height: 40, background: "transparent" }}>
            ↓ TXT
          </button>
          <a href={xShareHref} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: 14, padding: "0 16px", height: 40, background: "transparent" }}>
            𝕏 Share
          </a>

          <div style={{ flex: 1 }} />

          <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 14, color: "var(--text-muted)", fontWeight: 500 }}>
            pastebags.vercel.app/{paste.slug}
          </span>
        </div>
      )}
    </div>
  );
}
