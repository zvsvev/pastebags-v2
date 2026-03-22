"use client";

import { useState } from "react";
import { Search, Copy, Check, Info, Loader2 } from "lucide-react";

export default function TxDecoderPage() {
    const [txId, setTxId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{description: string; type: string; source: string; fee: number; timestamp: number} | null>(null);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    const handleDecode = async () => {
        if (!txId) return;
        setIsLoading(true);
        setError("");
        setResult(null);

        try {
            const res = await fetch("/api/tools/tx", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ signature: txId.trim() })
            });
            const data = await res.json();
            
            if (res.ok) {
                setResult(data);
            } else {
                setError(data.error || "Failed to decode transaction.");
            }
        } catch {
            setError("Network error occurred.");
        }
        setIsLoading(false);
    };

    const copyToClipboard = () => {
        if (!result) return;
        
        const output = 
`🔍 Transaction Decoder
====================
${result.description}

Type: ${result.type}
Platform: ${result.source}
Fee: ${result.fee / 1e9} SOL
Time: ${new Date(result.timestamp * 1000).toLocaleString()}`;

        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <Search size={32} color="var(--accent)" />
                    Tx Plain-English Decoder
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Paste an illegible Solana Transaction Signature. Instantly translate it into a simple, human-readable sentence you can copy into any Telegram or Discord group.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        Transaction Signature
                    </label>
                    <div style={{ display: "flex", gap: 12 }}>
                        <input
                            type="text"
                            value={txId}
                            onChange={(e) => setTxId(e.target.value)}
                            placeholder="e.g., 5PASTE..."
                            className="input-field"
                            style={{ fontFamily: "monospace", fontSize: 15 }}
                        />
                        <button 
                            className="btn-primary" 
                            onClick={handleDecode}
                            disabled={!txId || isLoading}
                            style={{ height: "auto", padding: "0 24px", flexShrink: 0 }}
                        >
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Decode Tx"}
                        </button>
                    </div>
                </div>
                
                {error && (
                    <div style={{ padding: 16, background: "var(--negative)", color: "white", borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
                        {error}
                    </div>
                )}
            </div>

            {/* Result */}
            {result && (
                <div style={{ animation: "fadeIn 0.5s ease" }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Decoded Synopsis</h3>
                    <div style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                        <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                                <Info size={16} color="var(--accent)" />
                                {result.source} — {result.type}
                            </span>
                            <button 
                                onClick={copyToClipboard} 
                                className="btn-ghost" 
                                style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6 }}
                            >
                                {copied ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy</>}
                            </button>
                        </div>
                        <div style={{ padding: 24, fontSize: 18, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.6 }}>
                            {result.description}
                        </div>
                        <div style={{ padding: "16px 24px", background: "var(--bg-elevated)", borderTop: "1px dashed var(--border-subtle)", display: "flex", gap: 24, fontSize: 13, color: "var(--text-muted)", fontFamily: "monospace" }}>
                            <span>Fee: {result.fee / 1e9} SOL</span>
                            <span>Time: {new Date(result.timestamp * 1000).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    );
}
