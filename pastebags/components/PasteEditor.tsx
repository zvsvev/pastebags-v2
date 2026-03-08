"use client";

import { useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import LockedFeature from "./LockedFeature";

interface PasteEditorProps {
  title: string;
  content: string;
  slug: string;
  isPublic: boolean;
  expiry: string;
  isHolder: boolean;
  isLoading?: boolean;
  onTitleChange: (v: string) => void;
  onContentChange: (v: string) => void;
  onSlugChange: (v: string) => void;
  onPublicChange: (v: boolean) => void;
  onExpiryChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel?: string;
}

export default function PasteEditor({
  title,
  content,
  slug,
  isPublic,
  expiry,
  isHolder,
  isLoading = false,
  onTitleChange,
  onContentChange,
  onSlugChange,
  onPublicChange,
  onExpiryChange,
  onSubmit,
  submitLabel = "Create Paste",
}: PasteEditorProps) {
  const [preview, setPreview] = useState(false);

  const handleSlugInput = (v: string) => {
    // URL-safe: lowercase, alphanumeric, hyphens only
    onSlugChange(v.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Title */}
      <div>
        <label className="label">Title *</label>
        <input
          className="input"
          type="text"
          placeholder="My awesome paste"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          required
          maxLength={200}
        />
      </div>

      {/* Content */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <label className="label" style={{ marginBottom: 0 }}>Content *</label>
          <button
            type="button"
            className="btn-ghost"
            style={{ fontSize: 13, padding: "0 16px", height: 36 }}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "✏ Edit" : "👁 Preview"}
          </button>
        </div>
        {preview ? (
          <div
            style={{
              padding: "24px",
              minHeight: 400,
              background: "var(--bg-surface)",
              border: "1px solid var(--border)", /* Sharp border */
              borderRadius: 3 /* Pastebin style */
            }}
          >
            {content ? <MarkdownRenderer content={content} /> : (
              <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: 14 }}>Nothing to preview yet.</p>
            )}
          </div>
        ) : (
          <textarea
            className="textarea"
            placeholder="# Hello World&#10;&#10;Paste your content here. Markdown is supported."
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            required
            rows={16}
            style={{
              borderRadius: 3, /* Utilitarian */
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              padding: 12
            }}
          />
        )}
      </div>

      <div style={{ height: 1, background: "var(--border)", margin: "8px 0" }} />

      {/* Row: Expiry + Visibility */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <div>
          <label className="label">Expiry</label>
          <select className="select" value={expiry} onChange={(e) => onExpiryChange(e.target.value)}>
            <option value="never">Never expire</option>
            <option value="1h">1 hour</option>
            <option value="24h">24 hours</option>
            <option value="7d">7 days</option>
          </select>
        </div>
        <div>
          <label className="label">Visibility</label>
          <div style={{ display: "flex", gap: 4, height: 40, alignItems: "center", background: "var(--bg-elevated)", padding: 4, borderRadius: 3, border: "1px solid var(--border-subtle)" }}>
            <button
              type="button"
              className={isPublic ? "btn-primary" : "btn-ghost"}
              style={{ flex: 1, fontSize: 13, height: 32, padding: 0, background: isPublic ? "var(--accent)" : "transparent", color: isPublic ? "#fff" : "var(--text-secondary)", border: "none" }}
              onClick={() => onPublicChange(true)}
            >
              Public
            </button>
            <button
              type="button"
              className={!isPublic ? "btn-primary" : "btn-ghost"}
              style={{ flex: 1, fontSize: 13, height: 32, padding: 0, background: !isPublic ? "var(--accent)" : "transparent", color: !isPublic ? "#fff" : "var(--text-secondary)", border: "none" }}
              onClick={() => onPublicChange(false)}
            >
              Private
            </button>
          </div>
        </div>
      </div>

      {/* Custom Slug */}
      <div>
        <label className="label" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Custom Slug
          {!isHolder && (
            <span style={{ fontSize: 12, color: "var(--accent)", background: "var(--accent-muted)", padding: "2px 8px", borderRadius: 999 }}>$PASTE holders only</span>
          )}
        </label>
        {isHolder ? (
          <input
            className="input"
            type="text"
            placeholder="my-custom-slug"
            value={slug}
            onChange={(e) => handleSlugInput(e.target.value)}
            maxLength={60}
            style={{ fontFamily: "JetBrains Mono, monospace" }}
          />
        ) : (
          <LockedFeature>
            <input
              className="input"
              type="text"
              placeholder="my-custom-slug"
              disabled
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            />
          </LockedFeature>
        )}
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8, fontWeight: 500 }}>
          Leave blank to auto-generate a short slug. Lowercase, hyphens only.
        </p>
      </div>

      <div style={{ height: 1, background: "var(--border)", margin: "8px 0" }} />

      {/* Submit */}
      <button
        className="btn-primary"
        type="submit"
        disabled={isLoading}
        style={{ alignSelf: "flex-start", fontSize: 14, padding: "0 24px", height: 40, marginTop: 12 }}
      >
        {isLoading ? (
          <>
            <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
              <path d="M12 2a10 10 0 0 1 10 10" />
            </svg>
            Saving...
          </>
        ) : submitLabel}
      </button>
    </form>
  );
}
