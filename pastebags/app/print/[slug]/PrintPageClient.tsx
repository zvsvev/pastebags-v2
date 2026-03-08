"use client";

import { useEffect } from "react";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import type { Paste } from "@/lib/supabase";

interface Props {
  paste: Paste;
  creatorWallet: string;
  shortenedCreator: string;
}

export default function PrintPageClient({ paste, creatorWallet, shortenedCreator }: Props) {
  useEffect(() => {
    window.print();
  }, []);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; }
          .print-footer { display: block !important; }
        }
        .print-footer { display: none; }
        body { font-family: Georgia, serif; }
      `}</style>

      {/* Print controls — hidden when printing */}
      <div className="no-print" style={{ padding: "16px 24px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
        <button
          className="btn-primary"
          onClick={() => window.print()}
          style={{ fontSize: 13 }}
        >
          🖨 Print
        </button>
        <button
          className="btn-ghost"
          onClick={() => window.history.back()}
          style={{ fontSize: 13 }}
        >
          ← Back
        </button>
      </div>

      {/* Printable content */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 32px" }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8, letterSpacing: "-0.5px" }}>
          {paste.title}
        </h1>

        <div style={{ fontSize: 13, color: "#666", marginBottom: 32, display: "flex", gap: 16 }}>
          {creatorWallet && <span>{shortenedCreator}</span>}
          <span>{formatDate(paste.created_at)}</span>
          <span style={{ fontFamily: "monospace" }}>pastebags.vercel.app/{paste.slug}</span>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #ddd", marginBottom: 32 }} />

        <MarkdownRenderer content={paste.content} />

        <div className="print-footer" style={{ marginTop: 48, paddingTop: 16, borderTop: "1px solid #ddd", fontSize: 12, color: "#999" }}>
          pastebags.vercel.app/{paste.slug}
        </div>
      </div>
    </>
  );
}
