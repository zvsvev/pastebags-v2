"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Wrench, Terminal, Image as ImageIcon, MessageSquare, Key, Code2, Search } from "lucide-react";

const SIDEBAR_LINKS = [
  {
    category: "Crypto & Degens",
    items: [
      { name: "Vanity Address", path: "/vanity", icon: <Key size={18} /> },
      { name: "Tx Decoder", path: "/tx-decoder", icon: <Search size={18} /> },
      { name: "Raid Message", path: "/raid", icon: <MessageSquare size={18} /> },
    ]
  },
  {
    category: "Creators & Farmers",
    items: [
      { name: "Copypasta Gen", path: "/copypasta", icon: <ImageIcon size={18} /> },
      { name: "Meme Font", path: "/meme-font", icon: <Terminal size={18} /> },
    ]
  },
  {
    category: "Vibecoders",
    items: [
      { name: "RPC Payload", path: "/rpc", icon: <Code2 size={18} /> },
    ]
  }
];

export default function ToolsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="tools-sidebar" style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 32 }}>
        
        <div style={{ marginBottom: 8 }}>
            <a href="https://pastebags.com" style={{ textDecoration: "none" }}>
                <h1 style={{ fontSize: 24, fontWeight: 900, display: "flex", alignItems: "center", gap: 12, color: "var(--text-primary)" }}>
                    <Wrench size={24} color="var(--accent)" />
                    PasteBags <span style={{ color: "var(--accent)" }}>Tools</span>
                </h1>
            </a>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8, fontWeight: 500 }}>
                Tools for everything, just copy and paste.
            </p>
        </div>

        {SIDEBAR_LINKS.map((group) => (
          <div key={group.category}>
            <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: 700, marginBottom: 12, paddingLeft: 12 }}>
              {group.category}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {group.items.map((item) => {
                const isActive = pathname === `/tools${item.path}` || (pathname === "/tools" && item.path === "/");
                return (
                  <Link
                    key={item.path}
                    href={`/tools${item.path}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      borderRadius: 8,
                      textDecoration: "none",
                      color: isActive ? "var(--accent)" : "var(--text-secondary)",
                      background: isActive ? "var(--accent-muted)" : "transparent",
                      fontWeight: isActive ? 700 : 500,
                      transition: "all 0.2s"
                    }}
                  >
                    <span style={{ opacity: isActive ? 1 : 0.7 }}>{item.icon}</span>
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </aside>
  );
}
