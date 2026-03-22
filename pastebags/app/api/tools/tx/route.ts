import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { signature } = await req.json();
        if (!signature || typeof signature !== "string") {
            return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
        }

        const rpcUrl = process.env.NEXT_PUBLIC_HELIUS_RPC_URL || "";
        let apiKey = "";
        try {
            const parsed = new URL(rpcUrl);
            apiKey = parsed.searchParams.get("api-key") || "";
        } catch {
            // fallback if it's not a URL
        }

        if (!apiKey) {
            return NextResponse.json({ error: "Helius API key not configured" }, { status: 500 });
        }

        const heliusUrl = `https://api.helius.xyz/v0/transactions/?api-key=${apiKey}`;
        
        const response = await fetch(heliusUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ transactions: [signature] })
        });

        if (!response.ok) {
            return NextResponse.json({ error: "Failed to fetch transaction data from Helius" }, { status: response.status });
        }

        const data = await response.json();
        
        if (!data || data.length === 0) {
            return NextResponse.json({ error: "Transaction not found or not tracked by Helius yet" }, { status: 404 });
        }

        const tx = data[0];
        
        return NextResponse.json({
            description: tx.description || "Complex transaction without human readable description.",
            type: tx.type,
            source: tx.source,
            fee: tx.fee,
            timestamp: tx.timestamp
        });

    } catch {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
