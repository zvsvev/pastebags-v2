"use client";

import { useState } from "react";
import { Image as ImageIcon, Copy, Check } from "lucide-react";

const TEMPLATES = [
  {
    name: "Gigachad Dialogue",
    render: (text: string) => 
`⠀⠀⠘⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡜⠀⠀⠀
⠀⠀⠀⠑⡄⠀⠀${text.padEnd(40, " ")}⠀⡔⠁⠀⠀⠀
⠀⠀⠀⠀⠈⠢⢄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⠴⠊⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⢀⣀⣀⣀⣀⣀⡀⠤⠄⠒⠈⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠘⣀⠄⠊⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀
⣿⣿⣿⣿⣿⣿⣿⣿⡿⠿⠛⠛⠛⠋⠉⠈⠉⠉⠉⠉⠛⠻⢿⣿⣿⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣿⡿⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠛⢿⣿⣿⣿⣿
⣿⣿⣿⣿⡏⣀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣤⣤⣄⡀⠀⠀⠀⠀⠀⠀⠀⠙⢿⣿⣿
⣿⣿⣿⢏⣴⣿⣷⠀⠀⠀⠀⠀⢾⣿⣿⣿⣿⣿⣿⡆⠀⠀⠀⠀⠀⠀⠀⠈⣿⣿
⣿⣿⣟⣾⣿⡟⠁⠀⠀⠀⠀⠀⢀⣾⣿⣿⣿⣿⣿⣷⢢⠀⠀⠀⠀⠀⠀⠀⢸⣿
⣿⣿⣿⣿⣟⠀⡴⠄⠀⠀⠀⠀⠀⠀⠙⠻⣿⣿⣿⣿⣷⣄⠀⠀⠀⠀⠀⠀⠀⣿
⣿⣿⣿⠟⠻⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠶⢴⣿⣿⣿⣿⣿⣧⠀⠀⠀⠀⠀⠀⣿
⣿⣁⡀⠀⠀⢰⢠⣦⠀⠀⠀⠀⠀⠀⠀⠀⢀⣼⣿⣿⣿⣿⣿⡄⠀⣴⣶⣿⡄⣿
⣿⡋⠀⠀⠀⠎⢸⣿⡆⠀⠀⠀⠀⠀⠀⣴⣿⣿⣿⣿⣿⣿⣿⠗⢘⣿⣟⠛⠿⣼
⣿⣿⠋⢀⡌⢰⣿⡿⢿⡀⠀⠀⠀⠀⠀⠙⠿⣿⣿⣿⣿⣿⡇⠀⢸⣿⣿⣧⢀⣼
⣿⣿⣷⢻⠄⠘⠛⠋⠛⠃⠀⠀⠀⠀⠀⢿⣧⠈⠉⠙⠛⠋⠀⠀⠀⣿⣿⣿⣿⣿
⣿⣿⣧⠀⠈⢸⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠟⠀⠀⠀⠀⢀⢃⠀⠀⢸⣿⣿⣿⣿
⣿⣿⡿⠀⠴⢗⣠⣤⣴⡶⠶⠖⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⡸⠀⣿⣿⣿⣿
⣿⣿⣿⡀⢠⣾⣿⠏⠀⠠⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠛⠉⠀⣿⣿⣿⣿
⣿⣿⣿⣧⠈⢹⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣰⣿⣿⣿⣿
⣿⣿⣿⣿⡄⠈⠃⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣠⣴⣾⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣧⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣠⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣷⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣿⣦⣄⣀⣀⣀⣀⠀⠀⠀⠀⠘⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⡄⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿`
  },
  {
    name: "Brain Expanding",
    render: (text: string) => 
`[ Tiny Brain ]
  ├─ Sell for 10% profit
  └─ Fade ${text}
  
[ Galaxy Brain ]
  ├─ Diamond hand ${text}
  └─ Never sell
  
[ Universe Brain ]
  ├─ Buy the dip
  ├─ Raid every post
  └─ Reinvest into ${text}`
  },
  {
    name: "Classic Box",
    render: (text: string) => 
`┌─────────────────────────────────┐
│                                 │
│    ${text.substring(0, 25).padEnd(25, " ")}    │
│                                 │
└─────────────────────────────────┘`
  },
  {
    name: "Sign Guy",
    render: (text: string) => 
` ______________________
|                      |
| ${text.substring(0, 20).padEnd(20, " ")} |
|______________________|
    \\ (•-•) / 
     \\     /`
  },
  {
    name: "Cat Typing",
    render: (text: string) => 
`  \\    /\\ 
   )  ( ')   Me researching
  (  /  )    ${text}
   \\(__)|`
  },
  {
    name: "Sword of Truth",
    render: (text: string) => 
`       /| ________________
O|===|* > ________________>
       \\|  Protect ${text}`
  },
  {
    name: "Chad Yes",
    render: (text: string) => 
`- You're still holding ${text}?
  
      Yes.
     _ 
   /   \\
  |     |
   \\___/`
  },
  {
    name: "Spider-Man Pointing",
    render: (text: string) => 
`You should buy ${text}
        --> <--
No, YOU should buy ${text}`
  },
  {
    name: "Is this a pigeon",
    render: (text: string) => 
`    /\\ 
    
    [?]  Is this ${text}?`
  },
  {
    name: "Drake Reaction",
    render: (text: string) => 
`[X] Selling for peanuts
[V] Holding ${text} to Valhalla`
  }
];

export default function CopypastaPage() {
    const [text, setText] = useState("PEPE");
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const copyToClipboard = (output: string, index: number) => {
        navigator.clipboard.writeText(output);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <ImageIcon size={32} color="var(--accent)" />
                    Copypasta & ASCII Meme Generator
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Instantly generate perfect ASCII art templates. Guaranteed not to break formatting on the X mobile app.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        Text to inject (Short answers work best)
                    </label>
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="e.g., $PASTE"
                        className="input"
                        style={{ fontSize: 16 }}
                        maxLength={40}
                    />
                </div>
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Generated Memes</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {TEMPLATES.map((tpl, index) => {
                    const finalOutput = tpl.render(text || "YOUR TEXT HERE");
                    return (
                        <div key={index} style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                            <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>
                                    {tpl.name}
                                </span>
                                <button 
                                    onClick={() => copyToClipboard(finalOutput, index)} 
                                    className="btn-ghost" 
                                    style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === index ? 1 : 0.8 }}
                                >
                                    {copiedIndex === index ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy ASCII</>}
                                </button>
                            </div>
                            <pre style={{ padding: 24, margin: 0, fontSize: 14, fontFamily: "monospace", overflowX: "auto", whiteSpace: "pre-wrap", color: "var(--text-secondary)", lineHeight: 1.2 }}>
                                {finalOutput}
                            </pre>
                        </div>
                    );
                })}
            </div>
            
        </div>
    );
}
