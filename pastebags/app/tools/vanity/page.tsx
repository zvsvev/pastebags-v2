"use client";

import { useState, useRef, useEffect } from "react";
import { Keypair } from "@solana/web3.js";
import { Loader2, Key, ShieldCheck, Copy, Check } from "lucide-react";
import bs58 from "bs58";

export default function VanityAddressPage() {
    const [prefix, setPrefix] = useState("");
    const [suffix, setSuffix] = useState("");
    
    const [isGenerating, setIsGenerating] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [result, setResult] = useState<{ pubkey: string; secret: string } | null>(null);
    const [copiedPub, setCopiedPub] = useState(false);
    const [copiedSec, setCopiedSec] = useState(false);
    
    const stopRef = useRef(false);
    const attemptsRef = useRef(0);

    const getEstimate = () => {
        const totalChars = prefix.length + suffix.length;
        if (totalChars === 0) return null;
        
        // Base58 matches 1 in 58 chance per character
        // Expected hashes = 58^N
        const expectedHashes = Math.pow(58, totalChars);
        const hashesPerSec = 3000; // Conservative browser JS estimate
        const seconds = expectedHashes / hashesPerSec;

        if (seconds < 1) return "< 1 second";
        if (seconds < 60) return `~${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `~${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `~${Math.round(seconds / 3600)} hours`;
        if (seconds < 31536000) return `~${Math.round(seconds / 86400)} days`;
        return "> 1 year (Try a shorter string)";
    };

    const estimate = getEstimate();

    // Filter invalid Base58 characters
    const handlePrefixChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/[^1-9A-HJ-NP-Za-km-z]/g, "");
        setPrefix(val);
    };

    const handleSuffixChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/[^1-9A-HJ-NP-Za-km-z]/g, "");
        setSuffix(val);
    };

    const startGeneration = () => {
        if (!prefix && !suffix) return;
        
        setIsGenerating(true);
        setResult(null);
        setAttempts(0);
        attemptsRef.current = 0;
        stopRef.current = false;
        
        generateBatch();
    };

    const stopGeneration = () => {
        setIsGenerating(false);
        stopRef.current = true;
    };

    // Use a non-blocking timeout loop to prevent UI freezing
    // Yields to main thread every Y attempts
    const generateBatch = () => {
        if (stopRef.current) return;

        const batchSize = 100; // Small enough to maintain 60FPS UI response
        let found = null;
        
        for (let i = 0; i < batchSize; i++) {
            const keypair = Keypair.generate();
            const pubkeyStr = keypair.publicKey.toBase58();
            
            const matchPrefix = prefix ? pubkeyStr.startsWith(prefix) : true;
            const matchSuffix = suffix ? pubkeyStr.endsWith(suffix) : true;
            
            if (matchPrefix && matchSuffix) {
                found = keypair;
                break;
            }
        }
        
        attemptsRef.current += batchSize;
        setAttempts(attemptsRef.current);

        if (found) {
            setIsGenerating(false);
            setResult({
                pubkey: found.publicKey.toBase58(),
                secret: bs58.encode(found.secretKey)
            });
            return;
        }

        // Schedule next batch immediately on next tick
        setTimeout(generateBatch, 0);
    };

    useEffect(() => {
        return () => {
            stopRef.current = true;
        };
    }, []);

    const copyToClipboard = (text: string, isPub: boolean) => {
        navigator.clipboard.writeText(text);
        if (isPub) {
            setCopiedPub(true);
            setTimeout(() => setCopiedPub(false), 2000);
        } else {
            setCopiedSec(true);
            setTimeout(() => setCopiedSec(false), 2000);
        }
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <Key size={32} color="var(--accent)" />
                    Solana Vanity Builder
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Generate a custom Solana wallet address directly in your browser. All computations happen locally on your CPU device. 
                    Your Private Keys are never sent over the network.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                
                <div style={{ display: "flex", gap: 16, alignItems: "center", background: "var(--bg-primary)", padding: "16px", borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
                   <ShieldCheck size={20} color="var(--positive)" />
                   <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
                     <strong>Pro Tip:</strong> Searching for 3-4 string prefixes takes seconds. 5 string prefixes can take a few minutes. Base58 excludes `0`, `O`, `I`, and `l`.
                   </span>
                </div>

                <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                            Desired Prefix
                        </label>
                        <input
                            type="text"
                            value={prefix}
                            onChange={handlePrefixChange}
                            placeholder="e.g., PST"
                            className="input-field"
                            disabled={isGenerating}
                            style={{ fontFamily: "monospace", fontSize: 16 }}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                            Desired Suffix
                        </label>
                        <input
                            type="text"
                            value={suffix}
                            onChange={handleSuffixChange}
                            placeholder="e.g., BAG"
                            className="input-field"
                            disabled={isGenerating}
                            style={{ fontFamily: "monospace", fontSize: 16 }}
                        />
                    </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8 }}>
                    {!isGenerating ? (
                        <button 
                            className="btn-primary" 
                            onClick={startGeneration}
                            disabled={!prefix && !suffix}
                            style={{ height: 48, padding: "0 32px", fontSize: 15, width: "100%" }}
                        >
                            <Key size={18} /> Generate Wallet
                        </button>
                    ) : (
                        <button 
                            className="btn-ghost" 
                            onClick={stopGeneration}
                            style={{ height: 48, padding: "0 32px", fontSize: 15, background: "var(--negative)", color: "white", width: "100%" }}
                        >
                            Stop Generating
                        </button>
                    )}
                </div>

                {estimate && !isGenerating && (
                    <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderRadius: 8, fontSize: 14, color: "var(--text-secondary)", textAlign: "center", border: "1px dashed var(--border-subtle)", animation: "fadeIn 0.3s ease" }}>
                        Estimated generation time: <strong style={{ color: "var(--text-primary)" }}>{estimate}</strong>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Assumes a standard rate of ~3k hashes/sec in the browser</div>
                    </div>
                )}

                {isGenerating && (
                    <div style={{ textAlign: "center", padding: "16px", color: "var(--text-secondary)", fontSize: 14, display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
                        <Loader2 size={24} className="animate-spin" color="var(--accent)" />
                        <strong>Mining in progress...</strong>
                        <span style={{ fontFamily: "monospace", fontSize: 13 }}>Hashes checked: {attempts.toLocaleString()}</span>
                    </div>
                )}
            </div>

            {/* Results Output */}
            {result && !isGenerating && (
                <div style={{ animation: "fadeIn 0.5s ease" }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Generation Success 🎉</h3>
                    
                    <div className="card" style={{ padding: 24, border: "1px dashed var(--accent)" }}>
                        <div style={{ marginBottom: 24 }}>
                            <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                                Public Key (Address)
                            </label>
                            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                                <div style={{ flex: 1, background: "var(--bg-primary)", padding: "12px 16px", borderRadius: 8, fontFamily: "monospace", fontSize: 15, wordBreak: "break-all" }}>
                                    {result.pubkey}
                                </div>
                                <button onClick={() => copyToClipboard(result.pubkey, true)} className="btn-ghost" style={{ padding: 12, height: "auto" }}>
                                    {copiedPub ? <Check size={18} color="var(--positive)" /> : <Copy size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--negative)", textTransform: "uppercase", marginBottom: 8 }}>
                                Secret Key (Base58) — KEEP THIS SAFE
                            </label>
                            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                                <div style={{ flex: 1, background: "var(--bg-primary)", padding: "12px 16px", borderRadius: 8, fontFamily: "monospace", fontSize: 15, wordBreak: "break-all", color: "var(--negative)" }}>
                                    {result.secret}
                                </div>
                                <button onClick={() => copyToClipboard(result.secret, false)} className="btn-ghost" style={{ padding: 12, height: "auto" }}>
                                    {copiedSec ? <Check size={18} color="var(--positive)" /> : <Copy size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    );
}
