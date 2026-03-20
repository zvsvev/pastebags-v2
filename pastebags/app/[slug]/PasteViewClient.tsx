"use client";

import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { type Paste } from "@/lib/supabase";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { saveAs } from "file-saver";
import { Copy, Check, Clock, Lock, Download, Share2, Link as LinkIcon, Wallet, Eye } from "lucide-react";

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
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [viewCount, setViewCount] = useState(paste.view_count ?? 0);
  const viewTracked = useRef(false);
  const router = useRouter();

  // Track view on mount (fire-and-forget, once per page load)
  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;

    fetch("/api/paste/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pasteId: paste.id, viewerWallet: walletAddress || undefined }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.counted) {
          setViewCount((prev) => prev + 1);
        }
      })
      .catch(() => { /* silent fail */ });
  }, [paste.id, walletAddress]);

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

  const handleCopy = () => {
    navigator.clipboard.writeText(paste.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${paste.slug}`
    : `https://pastebags.com/${paste.slug}`;

  const xShareHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(paste.title)}`;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const shortenWallet = (w: string) => w ? `${w.slice(0, 4)}...${w.slice(-4)}` : "Unknown";

  const ownerData = paste.users as any;
  const ownerWallet = ownerData?.wallet_address || "Unknown";

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 16px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, marginBottom: 16, letterSpacing: "-0.02em" }}>
          {paste.title}
        </h1>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 16,
          paddingBottom: 20, borderBottom: "1px solid var(--border)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 14, color: "var(--text-secondary)", fontWeight: 600 }}>
            {ownerData?.avatar_url && (
              <img src={ownerData.avatar_url} alt="" width={24} height={24} style={{ borderRadius: "50%", objectFit: "cover" }} />
            )}
            <span style={{ color: "var(--text-primary)" }}>
              {ownerData?.display_name || ownerData?.username || shortenWallet(ownerWallet)}
            </span>
            {isOwner && (
              <>
                <Link href={`/edit/${paste.id}`} className="btn-ghost" style={{ padding: "0 16px", height: 36 }}>
                  Edit
                </Link>
                <button className="btn-danger" onClick={handleDelete} style={{ padding: "0 16px", height: 36 }}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Meta metadata pill-bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {creatorWallet && creatorWallet !== "guest" ? (
            <>
              <Link
                href={`/profile/${creatorWallet}`}
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "var(--accent)",
                  textDecoration: "none",
                  background: "var(--accent-muted)",
                  padding: "4px 12px",
                  border: "1px solid rgba(97, 186, 101, 0.3)",
                  borderRadius: 3,
                }}
              >
                {shortenedCreator}
              </Link>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(creatorWallet);
                  setCopiedAddress(true);
                  setTimeout(() => setCopiedAddress(false), 2000);
                }}
                title={copiedAddress ? "Copied!" : "Copy creator address to send a donation"}
                style={{
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: 3,
                  cursor: "pointer",
                  padding: "4px 10px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: copiedAddress ? "var(--positive)" : "var(--text-secondary)",
                  fontSize: 12,
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
              >
                {copiedAddress ? <><Check size={12} /> Copied</> : <><Wallet size={12} /> Copy Address</>}
              </button>
            </>
          ) : (
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 14,
                fontWeight: 600,
                color: "var(--text-secondary)",
                background: "var(--bg-elevated)",
                padding: "4px 12px",
                border: "1px solid var(--border)",
                borderRadius: 3,
              }}
            >
              Guest
            </span>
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
              <span className="pill" style={{ background: "var(--bg-elevated)", color: "var(--text-muted)", fontSize: 13, padding: "2px 8px", borderRadius: 3, border: "1px solid var(--border)" }}>
                <Lock size={12} /> Private
              </span>
            </>
          )}
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
            <Eye size={14} /> {viewCount.toLocaleString()} view{viewCount !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Action Toolbar */}
      {!expired && (
        <div style={{
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 8,
          overflowX: "auto",
          whiteSpace: "nowrap",
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          padding: "8px 12px",
          borderRadius: 3,
          msOverflowStyle: "none",
          scrollbarWidth: "none",
        }}>
          <Link href={`/raw/${paste.slug}`} target="_blank" className="btn-ghost" style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            Raw
          </Link>
          <Link href={`/print/${paste.slug}`} target="_blank" className="btn-ghost" style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            Print
          </Link>
          <button className="btn-ghost" onClick={handleCopy} style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
          </button>
          <button className="btn-ghost" onClick={() => downloadAs("md")} style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            <Download size={14} /> MD
          </button>
          <button className="btn-ghost" onClick={() => downloadAs("txt")} style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            <Download size={14} /> TXT
          </button>
          <a href={xShareHref} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: 13, padding: "0 12px", height: 32, background: "transparent", border: "none" }}>
            <Share2 size={14} /> Share
          </a>

          <div style={{ flex: 1, minWidth: 16 }} />

          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg-surface)", padding: "4px 8px", borderRadius: 4, border: "1px solid var(--border)" }}>
            <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 14, color: "var(--text-muted)", fontWeight: 500 }}>
              pastebags.com/{paste.slug}
            </span>
            <button
              onClick={handleCopyLink}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-secondary)",
                cursor: "pointer",
                padding: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 4,
                transition: "background 0.2s"
              }}
              title="Copy Link"
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {copiedLink ? <Check size={14} /> : <LinkIcon size={14} />}
            </button>
          </div>
        </div>
      )}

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
          <Clock size={48} color="var(--negative)" />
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
            padding: "24px",
            minHeight: 200,
            borderRadius: 3, /* Utilitarian Sharp Pastebin Style */
            border: "1px solid var(--border)",
            borderTop: "3px solid var(--accent)" /* Nice top colorful accent */
          }}
        >
          <MarkdownRenderer content={paste.content} />
        </div>
      )}
    </div>
  );
}
