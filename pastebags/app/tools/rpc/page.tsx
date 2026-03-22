"use client";

import { useState } from "react";
import { Code2, Copy, Check } from "lucide-react";

type RpcMethod = "getBalance" | "getAccountInfo" | "getTokenAccountsByOwner" | "getSignatureStatuses";

const METHODS: Record<RpcMethod, {
    description: string;
    inputs: { name: string; placeholder: string; default: string }[];
    buildPayload: (inputs: string[]) => unknown;
}> = {
    getBalance: {
        description: "Returns the SOL balance of the account of provided Pubkey",
        inputs: [{ name: "Wallet Address", placeholder: "e.g., 5PASTE...", default: "" }],
        buildPayload: ([address]) => [address]
    },
    getAccountInfo: {
        description: "Returns all information associated with the account of provided Pubkey",
        inputs: [{ name: "Account Address", placeholder: "e.g., 5PASTE...", default: "" }],
        buildPayload: ([address]) => [address, { encoding: "base64" }]
    },
    getTokenAccountsByOwner: {
        description: "Returns all SPL Token accounts by token owner",
        inputs: [{ name: "Owner Address", placeholder: "e.g., 5PASTE...", default: "" }],
        buildPayload: ([owner]) => [owner, { programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" }, { encoding: "jsonParsed" }]
    },
    getSignatureStatuses: {
        description: "Returns the statuses of a list of signatures",
        inputs: [{ name: "Transaction Signature", placeholder: "e.g., 4x...", default: "" }],
        buildPayload: ([signature]) => [[signature], { searchTransactionHistory: true }]
    }
};

export default function RpcPayloadPage() {
    const [method, setMethod] = useState<RpcMethod>("getBalance");
    const [inputs, setInputs] = useState<string[]>([""]);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const handleMethodChange = (newMethod: RpcMethod) => {
        setMethod(newMethod);
        setInputs(METHODS[newMethod].inputs.map(i => i.default));
    };

    const handleInputChange = (index: number, val: string) => {
        const newInputs = [...inputs];
        newInputs[index] = val;
        setInputs(newInputs);
    };

    const payloadObj = {
        jsonrpc: "2.0",
        id: 1,
        method: method,
        params: METHODS[method].buildPayload(inputs)
    };

    const jsonString = JSON.stringify(payloadObj, null, 2);

    const curlString = `curl https://api.mainnet-beta.solana.com/ \\
  -X POST \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(payloadObj)}'`;

    const fetchString = `const response = await fetch("https://api.mainnet-beta.solana.com/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(${jsonString.split('\n').join('\n  ')})
});
const data = await response.json();`;

    const copyToClipboard = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <Code2 size={32} color="var(--accent)" />
                    Solana RPC Payload Builder
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Instantly construct perfectly formatted JSON-RPC payloads for querying Solana nodes. No massive documentation required.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        RPC Method
                    </label>
                    <select
                        value={method}
                        onChange={(e) => handleMethodChange(e.target.value as RpcMethod)}
                        className="input-field"
                        style={{ fontSize: 16, cursor: "pointer", appearance: "auto" }}
                    >
                        {Object.keys(METHODS).map((m) => (
                            <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                    <p style={{ marginTop: 8, fontSize: 14, color: "var(--text-secondary)", fontWeight: 500 }}>
                        {METHODS[method].description}
                    </p>
                </div>

                {METHODS[method].inputs.map((inputSchema, idx) => (
                    <div key={idx}>
                        <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                            {inputSchema.name}
                        </label>
                        <input
                            type="text"
                            value={inputs[idx] || ""}
                            onChange={(e) => handleInputChange(idx, e.target.value)}
                            placeholder={inputSchema.placeholder}
                            className="input-field"
                            style={{ fontFamily: "monospace", fontSize: 15 }}
                        />
                    </div>
                ))}
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Generated Snippets</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                
                {/* JSON Body */}
                <div style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                    <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>Raw JSON Body</span>
                        <button onClick={() => copyToClipboard(jsonString, 1)} className="btn-ghost" style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === 1 ? 1 : 0.8 }}>
                            {copiedIndex === 1 ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy</>}
                        </button>
                    </div>
                    <pre style={{ padding: 24, margin: 0, fontSize: 14, fontFamily: "monospace", overflowX: "auto", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        {jsonString}
                    </pre>
                </div>

                {/* cURL */}
                <div style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                    <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>Terminal (cURL)</span>
                        <button onClick={() => copyToClipboard(curlString, 2)} className="btn-ghost" style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === 2 ? 1 : 0.8 }}>
                            {copiedIndex === 2 ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy</>}
                        </button>
                    </div>
                    <pre style={{ padding: 24, margin: 0, fontSize: 14, fontFamily: "monospace", overflowX: "auto", color: "var(--accent)", lineHeight: 1.4 }}>
                        {curlString}
                    </pre>
                </div>

                {/* Fetch */}
                <div style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                    <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>Javascript Fetch</span>
                        <button onClick={() => copyToClipboard(fetchString, 3)} className="btn-ghost" style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === 3 ? 1 : 0.8 }}>
                            {copiedIndex === 3 ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy</>}
                        </button>
                    </div>
                    <pre style={{ padding: 24, margin: 0, fontSize: 14, fontFamily: "monospace", overflowX: "auto", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        {fetchString}
                    </pre>
                </div>

            </div>
            
        </div>
    );
}
