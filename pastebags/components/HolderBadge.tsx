"use client";

interface HolderBadgeProps {
  size?: "sm" | "md";
}

export default function HolderBadge({ size = "md" }: HolderBadgeProps) {
  return (
    <span
      className="pill"
      style={{
        background: "var(--positive-muted)",
        color: "var(--positive)",
        fontSize: size === "sm" ? 11 : 12,
        padding: size === "sm" ? "2px 8px" : "3px 10px",
        border: "1px solid var(--positive)",
        gap: 4,
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      $PASTE Holder
    </span>
  );
}
