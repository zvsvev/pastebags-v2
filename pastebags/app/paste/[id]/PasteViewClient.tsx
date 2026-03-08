"use client";

import { useState } from "react";
import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { supabase, type Paste } from "@/lib/supabase";
import { Clock, Download, Wallet, Check } from "lucide-react";
import MarkdownRenderer from "@/components/MarkdownRenderer";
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
  const [copiedAddress, setCopiedAddress] = useState(false);
  const { authenticated } = usePrivy();
  const { walletAddress } = useCurrentUser();
  const router = useRouter();

  const isOwner = authenticated && walletAddress && creatorWallet === walletAddress;

  const handleDelete = async () => {
    if (!confirm("Delete this paste? This cannot be undone.")) return;
    const { error } = await supabase.from("pastes").delete().eq("id", paste.id);
    if (!error) router.push("/dashboard");
  };

  const handleExport = () => {
    const date = new Date(paste.created_at).toISOString().split("T")[0];
    const filename = `${paste.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${date}.md`;
    const blob = new Blob([paste.content], { type: "text/markdown;charset=utf-8" });
    saveAs(blob, filename);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", flex: 1, minWidth: 0 }}>
            {paste.title}
          </h1>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
            <button className="btn-ghost" onClick={handleExport} style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
              <Download size={14} /> Export .md
            </button>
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
            <>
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
              <button
                onClick={() => {
                  navigator.clipboard.writeText(creatorWallet);
                  setCopiedAddress(true);
                  setTimeout(() => setCopiedAddress(false), 2000);
                }}
                title={copiedAddress ? "Copied!" : "Copy creator address"}
                style={{
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: 3,
                  cursor: "pointer",
                  padding: "2px 8px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: copiedAddress ? "var(--positive)" : "var(--text-secondary)",
                  fontSize: 11,
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
              >
                {copiedAddress ? <><Check size={11} /> Copied</> : <><Wallet size={11} /> Copy Address</>}
              </button>
            </>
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
          <Clock size={48} color="var(--negative)" />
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
          style={{
            padding: "28px 32px",
            minHeight: 200,
          }}
        >
          <MarkdownRenderer content={paste.content} />
        </div>
      )}

      {/* Slug display */}
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Permalink:</span>
        <span
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 12,
            color: "var(--text-muted)",
          }}
        >
          /paste/{paste.slug}
        </span>
      </div>
    </div>
  );
}
