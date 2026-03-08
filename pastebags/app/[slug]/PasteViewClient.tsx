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
  const { authenticated, ready } = usePrivy();
  const { walletAddress, loading: userLoading } = useCurrentUser();
  const router = useRouter();

  const isOwner = authenticated && walletAddress && creatorWallet === walletAddress;
  const authLoading = !ready || userLoading;

  const handleDelete = async () => {
    if (!confirm("Delete this paste? This cannot be undone.")) return;
    const res = await fetch("/api/paste/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pasteId: paste.id, walletAddress }),
    });
    if (res.ok) router.push("/dashboard");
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

  // Private paste: wait for auth to resolve, then gate
  if (!paste.is_public) {
    if (authLoading) {
      return (
        <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px" }}>
          <div className="card pulse" style={{ height: 200 }} />
        </div>
      );
    }
    if (!isOwner) {
      return (
        <div style={{ maxWidth: 800, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
          <div className="card" style={{ padding: "48px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 40 }}>🔒</span>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>Private Paste</h1>
            <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
              This paste is private. Only the creator can view it.
            </p>
          </div>
        </div>
      );
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", flex: 1, minWidth: 0 }}>
            {paste.title}
          </h1>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
            {!isOwner && creatorWallet && (
              <TipButton pasteId={paste.id} creatorWallet={creatorWallet} isOwner={!!isOwner} />
            )}
            {isOwner && (
              <>
                <Link href={`/edit/${paste.id}`} className="btn-ghost" style={{ fontSize: 13 }}>
                  Edit
                </Link>
                <button className="btn-danger" onClick={handleDelete} style={{ fontSize: 13 }}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Meta */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {creatorWallet && (
            <Link
              href={`/profile/${creatorWallet}`}
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 12,
                color: "var(--accent)",
                textDecoration: "none",
                background: "var(--accent-muted)",
                padding: "2px 8px",
                borderRadius: 999,
              }}
            >
              {shortenedCreator}
            </Link>
          )}
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{formatDate(paste.created_at)}</span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
          <span
            style={{
              fontSize: 12,
              color: expired ? "var(--negative)" : paste.expires_at ? "var(--text-muted)" : "var(--positive)",
              fontWeight: expired ? 600 : 400,
            }}
          >
            {expiryLabel}
          </span>
          {!paste.is_public && (
            <>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
              <span className="pill" style={{ background: "var(--bg-elevated)", color: "var(--text-muted)", fontSize: 11 }}>
                Private
              </span>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      {expired ? (
        <div
          className="card"
          style={{
            padding: "48px 32px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            alignItems: "center",
            background: "var(--negative-muted)",
            border: "1px solid var(--negative)",
          }}
        >
          <span style={{ fontSize: 36 }}>⏱</span>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--negative)" }}>This paste has expired</h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            The content is no longer available.
          </p>
          {isOwner && (
            <button className="btn-danger" onClick={handleDelete} style={{ marginTop: 8 }}>
              Delete
            </button>
          )}
        </div>
      ) : (
        <div
          className="card"
          style={{ padding: "28px 32px", minHeight: 200 }}
        >
          <MarkdownRenderer content={paste.content} />
        </div>
      )}

      {/* Toolbar */}
      {!expired && (
        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <Link
            href={`/raw/${paste.slug}`}
            target="_blank"
            className="btn-ghost"
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            Raw
          </Link>
          <Link
            href={`/print/${paste.slug}`}
            target="_blank"
            className="btn-ghost"
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            Print
          </Link>
          <button
            className="btn-ghost"
            onClick={() => downloadAs("md")}
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            ↓ .md
          </button>
          <button
            className="btn-ghost"
            onClick={() => downloadAs("txt")}
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            ↓ .txt
          </button>
          <a
            href={xShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            𝕏 Share
          </a>

          <div style={{ flex: 1 }} />

          <span
            style={{
              fontFamily: "JetBrains Mono, monospace",
              fontSize: 12,
              color: "var(--text-muted)",
            }}
          >
            pastebags.vercel.app/{paste.slug}
          </span>
        </div>
      )}
    </div>
  );
}
