"use client";

import Link from "next/link";
import { type Paste, getExpiryLabel, isPasteExpired } from "@/lib/supabase";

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
        gap: 10,
        opacity: expired ? 0.6 : 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link
            href={`/paste/${paste.slug}`}
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "var(--text-primary)",
              textDecoration: "none",
              display: "block",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {paste.title}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              /{paste.slug}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>·</span>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{formatDate(paste.created_at)}</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>·</span>
            {!paste.is_public && (
              <span
                className="pill"
                style={{ background: "var(--bg-elevated)", color: "var(--text-muted)", fontSize: 11, padding: "1px 7px" }}
              >
                Private
              </span>
            )}
            {expired ? (
              <span
                className="pill"
                style={{ background: "var(--negative-muted)", color: "var(--negative)", fontSize: 11, padding: "1px 7px" }}
              >
                Expired
              </span>
            ) : (
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{expiryLabel}</span>
            )}
          </div>
        </div>

        {showActions && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <Link href={`/paste/${paste.slug}`} className="btn-ghost" style={{ fontSize: 12, padding: "5px 10px" }}>
              View
            </Link>
            <Link href={`/edit/${paste.id}`} className="btn-ghost" style={{ fontSize: 12, padding: "5px 10px" }}>
              Edit
            </Link>
            {onDelete && (
              <button
                className="btn-danger"
                style={{ fontSize: 12, padding: "5px 10px" }}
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
            fontSize: 13,
            color: "var(--text-muted)",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            lineHeight: 1.5,
            fontFamily: "JetBrains Mono, monospace",
          }}
        >
          {paste.content.slice(0, 200)}
        </p>
      )}
    </div>
  );
}
