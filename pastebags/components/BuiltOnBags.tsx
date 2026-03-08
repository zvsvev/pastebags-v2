"use client";

interface BuiltOnBagsProps {
  size?: "sm" | "md";
}

export default function BuiltOnBags({ size = "md" }: BuiltOnBagsProps) {
  return (
    <a
      href="https://bags.fm"
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: size === "sm" ? "4px 10px" : "6px 14px",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: 999,
        textDecoration: "none",
        color: "var(--text-secondary)",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 500,
        transition: "border-color 0.15s, color 0.15s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--accent)";
        (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-primary)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)";
        (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-secondary)";
      }}
    >
      <img
        src="https://bags.fm/favicon.ico"
        alt="Bags"
        width={size === "sm" ? 14 : 16}
        height={size === "sm" ? 14 : 16}
        style={{ borderRadius: 3 }}
        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
      />
      Built on Bags
    </a>
  );
}
