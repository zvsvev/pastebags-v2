"use client";

import Link from "next/link";
import { type Paste, getExpiryLabel, isPasteExpired } from "@/lib/supabase";
import { Lock } from "lucide-react";

interface PasteCardProps {
  paste: Paste;
  showActions?: boolean;
  onDelete?: (id: string) => void;
}

export default function PasteCard({ paste, showActions = false, onDelete }: PasteCardProps) {
  const expired = isPasteExpired(paste);
  const expiryLabel = getExpiryLabel(paste.expires_at);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div
      className="card fade-in"
      style={{
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: expired ? 0.6 : 1,
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: 3,
        boxShadow: "none"
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link
            href={`/${paste.slug}`}
            style={{
              fontSize: 20,
              fontWeight: 800,
              fontFamily: "Nunito, sans-serif",
              letterSpacing: "-0.01em",
              color: "var(--text-primary)",
              textDecoration: "none",
              display: "block",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              marginBottom: 8
            }}
          >
            {paste.title}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontWeight: 600 }}>
            <span
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                fontFamily: "JetBrains Mono, monospace",
                background: "var(--bg-elevated)",
                padding: "2px 8px",
                border: "1px solid var(--border)",
                borderRadius: 2
              }}
            >
              /{paste.slug}
            </span>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
            <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{formatDate(paste.created_at)}</span>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>·</span>
            {!paste.is_public && (
              <span
                className="pill"
                style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", fontSize: 12, padding: "2px 8px" }}
              >
                <Lock size={12} /> Private
              </span>
            )}
            {expired ? (
              <span
                className="pill"
                style={{ background: "var(--negative-muted)", color: "var(--negative)", fontSize: 12, padding: "2px 8px" }}
              >
                Expired
              </span>
            ) : (
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{expiryLabel}</span>
            )}
          </div>
        </div>

        {showActions && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <Link href={`/${paste.slug}`} className="btn-ghost" style={{ fontSize: 13, padding: "0 14px", height: 32, background: "var(--bg-elevated)" }}>
              View
            </Link>
            <Link href={`/edit/${paste.id}`} className="btn-ghost" style={{ fontSize: 13, padding: "0 14px", height: 32, background: "var(--bg-elevated)" }}>
              Edit
            </Link>
            {onDelete && (
              <button
                className="btn-danger"
                style={{ fontSize: 13, padding: "0 14px", height: 36 }}
                onClick={() => onDelete(paste.id)}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>

      {paste.content && (
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            lineHeight: 1.6,
            fontFamily: "JetBrains Mono, monospace",
            margin: 0
          }}
        >
          {paste.content.slice(0, 200)}
        </p>
      )}
    </div>
  );
}
