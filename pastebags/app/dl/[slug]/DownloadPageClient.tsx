"use client";

import { saveAs } from "file-saver";
import Link from "next/link";
import type { Paste } from "@/lib/supabase";

export default function DownloadPageClient({ paste }: { paste: Paste }) {
  const fname = paste.title.replace(/[^a-z0-9]/gi, "-").toLowerCase();

  const download = (ext: "md" | "txt") => {
    const blob = new Blob([paste.content], { type: "text/plain;charset=utf-8" });
    saveAs(blob, `${fname}.${ext}`);
  };

  return (
    <div style={{ maxWidth: 480, margin: "80px auto", padding: "0 24px" }}>
      <div className="card" style={{ padding: "32px 36px" }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Download</h1>
        <p
          style={{
            fontSize: 14,
            color: "var(--text-secondary)",
            marginBottom: 28,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {paste.title}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            className="btn-primary"
            onClick={() => download("md")}
            style={{ fontSize: 15, padding: "12px 0" }}
          >
            ↓ Download as .md
          </button>
          <button
            className="btn-ghost"
            onClick={() => download("txt")}
            style={{ fontSize: 15, padding: "12px 0" }}
          >
            ↓ Download as .txt
          </button>
        </div>

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <Link
            href={`/${paste.slug}`}
            style={{ fontSize: 13, color: "var(--text-muted)", textDecoration: "none" }}
          >
            ← Back to paste
          </Link>
        </div>
      </div>
    </div>
  );
}
