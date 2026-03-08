"use client";

import { useState } from "react";

interface LockedFeatureProps {
  children: React.ReactNode;
  tooltip?: string;
}

export default function LockedFeature({
  children,
  tooltip = "Hold 5M $PASTE to unlock custom slugs",
}: LockedFeatureProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8, width: "100%" }}>
      <div style={{ flex: 1, opacity: 0.4, pointerEvents: "none" }}>{children}</div>
      <button
        type="button"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--text-muted)",
          padding: 4,
          flexShrink: 0,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </button>
      {showTooltip && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 6px)",
            right: 0,
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "6px 10px",
            fontSize: 12,
            color: "var(--text-secondary)",
            whiteSpace: "nowrap",
            zIndex: 10,
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          {tooltip}
        </div>
      )}
    </div>
  );
}
