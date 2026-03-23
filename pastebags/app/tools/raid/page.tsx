"use client";

import { useState } from "react";
import { MessageSquare, Copy, Check } from "lucide-react";

const TEMPLATES = [
  (ca: string, link: string, msg: string) => 
`🚨 MASSIVE MOVEMENT DETECTED 🚨
${msg ? `\n> ${msg}\n` : ""}
WE ARE TAKING OVER THE TIMELINE. 
DONT FADE THIS. SMASH THE LIKE & RT IMMEDIATELY! 👇👇

🔗 RAiD: ${link}
CA: \`${ca}\`

🚀 LFG 🚀`,

  (ca: string, link: string, msg: string) => 
`🔥 ATTENTION RAIDERS 🔥
${msg ? `\n💬 "${msg}"\n` : ""}
THE ALGORITHM IS STARTING TO PUSH US. 
WAKE UP AND ENGAGE BEFORE WE SEND IT HIGHER! 📈📈

🎯 TARGET: ${link}
⚡ CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`💎 REAL ONES ONLY 💎
${msg ? `\n=> ${msg}\n` : ""}
WE ARE BUILDING A CULT.
SHOW THEM OUR STRENGTH. 
DROP A COMMENT & REPOST NOW! 🤝👇

🐦 LINK: ${link}
📄 CONTRACT: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🫵 YOU ARE EARLY 🫵
${msg ? `\n> ${msg}\n` : ""}
WHALES ARE WATCHING. 
SHOW UP, BE SEEN, AND RAID THIS TWEET HARD! 🐋👀

🔗 TARGET: ${link}
📝 CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🧵 THE THREADOOOR HAS SPOKEN 🧵
${msg ? `\n📖 ${msg}\n` : ""}
MASSIVE ALPHA JUST DROPPED.
DON'T BE SIDELINED. GO LIKE, BOOKMARK, AND REPOST! 🧠👇

🔗 LINK: ${link}
📜 CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🐕 WIF HAT ON 🐕
${msg ? `\n> ${msg}\n` : ""}
WE ARE NOT LEAVING.
KEEP RAIDING. KEEP ENGAGING. THE TREND IS OURS! 🎩⬆️

🎯 T-LINK: ${link}
⚡ CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🟢 GREEN CANDLES FOREVER 🟢
${msg ? `\n=> ${msg}\n` : ""}
THE CHART IS PRIMED.
WE NEED EVERYONE ON THIS POST RIGHT NOW. SEND IT! 🚀📈

🔗: ${link}
CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🛡️ DEFEND THE BAG 🛡️
${msg ? `\n🛡️ "${msg}"\n` : ""}
FUDDERS ARE IN DISBELIEF.
RAID THIS PROOF, SHOW WE DON'T CAPITULATE. 💪👇

🎯 RAID: ${link}
💼 CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`🧬 WE ARE INEVITABLE 🧬
${msg ? `\n> ${msg}\n` : ""}
THE NETWORK EFFECT IS GROWING.
PLAY YOUR PART, ENGAGE BELOW. 🌐⚡

🔗 POST: ${link}
📝 CA: \`${ca}\``,

  (ca: string, link: string, msg: string) => 
`💀 GHOST NO MORE 💀
${msg ? `\n👻 ${msg}\n` : ""}
THE LURKERS NEED TO WAKE UP.
RAID REQUIRED. NO EXCUSES. 🚨👇

🎯 TARGET: ${link}
⚡ CA: \`${ca}\``
];

export default function RaidMessagePage() {
    const [ca, setCa] = useState("");
    const [link, setLink] = useState("");
    const [msg, setMsg] = useState("");
    
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const copyToClipboard = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <MessageSquare size={32} color="var(--accent)" />
                    Raid Message Generator
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Instantly generate formatted, high-energy raid messages for your Discord or Telegram community.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        Token Contract Address (CA)
                    </label>
                    <input
                        type="text"
                        value={ca}
                        onChange={(e) => setCa(e.target.value)}
                        placeholder="e.g., 5PASTE...pump"
                        className="input"
                        style={{ fontFamily: "monospace", fontSize: 15 }}
                    />
                </div>

                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        X (Twitter) Link Target
                    </label>
                    <input
                        type="text"
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        placeholder="https://x.com/PasteBags/status/..."
                        className="input"
                    />
                </div>

                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        Custom Message (Optional)
                    </label>
                    <textarea
                        value={msg}
                        onChange={(e) => setMsg(e.target.value)}
                        placeholder="e.g., Big influencers just followed us, don't ignore this raid!"
                        className="textarea"
                        style={{ minHeight: 80, resize: "vertical" }}
                    />
                </div>

            </div>

            {/* Results */}
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Generated Templates</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {TEMPLATES.map((renderTemplate, index) => {
                    const finalOutput = renderTemplate(ca || "<YOUR_CA>", link || "<X_LINK>", msg);
                    return (
                        <div key={index} style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                            <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                                    Variant {index + 1}
                                </span>
                                <button 
                                    onClick={() => copyToClipboard(finalOutput, index)} 
                                    className="btn-ghost" 
                                    style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === index ? 1 : 0.8 }}
                                >
                                    {copiedIndex === index ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy to Clipboard</>}
                                </button>
                            </div>
                            <pre style={{ padding: 24, margin: 0, fontSize: 15, fontFamily: "inherit", whiteSpace: "pre-wrap", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                                {finalOutput}
                            </pre>
                        </div>
                    );
                })}
            </div>
            
        </div>
    );
}
