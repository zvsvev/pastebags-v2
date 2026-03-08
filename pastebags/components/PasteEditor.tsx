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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <label className="label" style={{ marginBottom: 0 }}>Content *</label>
          <button
            type="button"
            className="btn-ghost"
            style={{ fontSize: 12, padding: "4px 10px" }}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "✏ Edit" : "👁 Preview"}
          </button>
        </div>
        {preview ? (
          <div
            className="card"
            style={{ padding: "16px 20px", minHeight: 300 }}
          >
            {content ? <MarkdownRenderer content={content} /> : (
              <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Nothing to preview yet.</p>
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
          />
        )}
      </div>

      {/* Row: Expiry + Visibility */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <label className="label">Expiry</label>
          <select className="select" value={expiry} onChange={(e) => onExpiryChange(e.target.value)}>
            <option value="never">Never</option>
            <option value="1h">1 hour</option>
            <option value="24h">24 hours</option>
            <option value="7d">7 days</option>
          </select>
        </div>
        <div>
          <label className="label">Visibility</label>
          <div style={{ display: "flex", gap: 8, height: 42, alignItems: "center" }}>
            <button
              type="button"
              className={isPublic ? "btn-primary" : "btn-ghost"}
              style={{ flex: 1, fontSize: 13 }}
              onClick={() => onPublicChange(true)}
            >
              Public
            </button>
            <button
              type="button"
              className={!isPublic ? "btn-primary" : "btn-ghost"}
              style={{ flex: 1, fontSize: 13 }}
              onClick={() => onPublicChange(false)}
            >
              Private
            </button>
          </div>
        </div>
      </div>

      {/* Custom Slug */}
      <div>
        <label className="label">
          Custom Slug
          {!isHolder && (
            <span style={{ marginLeft: 6, fontSize: 11, color: "var(--accent)" }}>$PASTE holders only</span>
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
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
          Leave blank to auto-generate a short slug. Lowercase, alphanumeric, hyphens only.
        </p>
      </div>

      {/* Submit */}
      <button className="btn-primary" type="submit" disabled={isLoading} style={{ alignSelf: "flex-start", fontSize: 15, padding: "10px 24px" }}>
        {isLoading ? (
          <>
            <svg className="spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
