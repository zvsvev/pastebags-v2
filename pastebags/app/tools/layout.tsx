import type { Metadata } from "next";
import ToolsSidebar from "@/components/ToolsSidebar";

export const metadata: Metadata = {
  title: {
    template: "%s | PasteBags Tools",
    default: "PasteBags Tools | Copy and Paste Anything",
  },
  description: "Tools for everything, just copy and paste.",
  icons: { icon: "/icon.png" },
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tools-layout" style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px", display: "flex", gap: 32, alignItems: "flex-start", minHeight: "80vh" }}>
      <ToolsSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 32, background: "var(--bg-elevated)", borderRadius: 16, border: "1px solid var(--border-subtle)", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
        {children}
      </main>
    </div>
  );
}
