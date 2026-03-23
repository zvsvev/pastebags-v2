import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | PasteBags",
};

export default function AboutPage() {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "100px 24px 120px" }}>
        {/* Header */}
        <div style={{ marginBottom: 64 }}>
            <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
                What is <span style={{ color: "var(--accent)" }}>PasteBags</span>?
            </h1>
            <p style={{ fontSize: 18, color: "var(--text-secondary)", fontWeight: 600, maxWidth: 600 }}>
                Learn about the decentralized clipboard, wallet-gated pastes, our suite of viral creator tools, and ongoing hackathon events.
            </p>
        </div>
  
        <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
            
            {/* Section 1: About PasteBags */}
            <section>
                <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 8, height: 24, background: "var(--accent)", borderRadius: 4 }} />
                    What is PasteBags?
                </h2>
                <div style={{ padding: 32, background: "var(--bg-elevated)", borderRadius: 16, border: "1px solid var(--border-subtle)" }}>
                    <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 24 }}>
                        PasteBags is the ultimate decentralized clipboard for the Solana ecosystem. It allows users to create, share, and organize text, code snippets, and markdown documents directly tied to their Solana wallet addresses.
                    </p>
                    
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12, color: "var(--text-primary)" }}>Core Features</h3>
                    <ul style={{ display: "flex", flexDirection: "column", gap: 12, marginLeft: 20, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        <li><strong>Wallet Authentication</strong>: Powered by Solana Wallet Adapter. No emails or passwords required.</li>
                        <li><strong>Ownership & Editability</strong>: Modify or delete your pastes at any time since they are cryptographically linked to your wallet.</li>
                        <li><strong>Guest Mode</strong>: Anonymous quick pastes for users without wallets (read-only once created).</li>
                        <li><strong>Expiration Controls</strong>: Set pastes to expire and self-destruct after 1 hour, 1 day, or keep them forever.</li>
                        <li><strong>Dark & Light Themes</strong>: A highly polished UI tailored for both daytime debugging and nighttime shipping.</li>
                    </ul>
                </div>
            </section>
  
            {/* Section 2: PasteBags Tools (Tools Subdomain) */}
            <section>
                <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 8, height: 24, background: "var(--accent)", borderRadius: 4 }} />
                    PasteBags Tools (tools.pastebags.com)
                </h2>
                <div style={{ padding: 32, background: "var(--bg-elevated)", borderRadius: 16, border: "1px solid var(--border-subtle)" }}>
                    <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 24 }}>
                        We host a dedicated suite of zero-cost, highly viral utilities designed specifically for Crypto Degens, Creators, and Vibecoders. Tools for everything, just copy and paste.
                    </p>
                    <ul style={{ display: "flex", flexDirection: "column", gap: 12, marginLeft: 20, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        <li><strong>Discord/TG Raid Generator</strong>: Generate massive hype text blocks formatted perfectly with viral emojis and arrows for social engagement.</li>
                        <li><strong>Meme Font & Copypasta Maker</strong>: Inject your ticker seamlessly into ascii-art templates (like Galaxy Brain or Chad) or convert standard text into A E S T H E T I C or C̷o̷r̷r̷u̷p̷t̷e̷d̷ fonts.</li>
                        <li><strong>Solana Vanity Wallets</strong>: Run a completely local browser web-worker to brute-force and secure an aesthetic Solana public key prefix (e.g. <code>PST...</code>).</li>
                        <li><strong>Transaction Decoder & RPC Builder</strong>: Instantly translate raw Helius transaction IDs into clear, plain-English summaries, or build perfectly formatted JSON-RPC payloads without reading documentation.</li>
                    </ul>
                </div>
            </section>
  
            {/* Section 3: WIN TOGETHER Event */}
            <section>
                <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 8, height: 24, background: "var(--accent)", borderRadius: 4 }} />
                    WIN TOGETHER Hackathon Event
                </h2>
                <div style={{ padding: 32, background: "var(--bg-elevated)", borderRadius: 16, border: "1px solid var(--border-subtle)" }}>
                    <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 24 }}>
                        View <a href="https://win.pastebags.com" style={{ color: "var(--accent)" }}>win.pastebags.com</a> to learn more about the <strong>WIN TOGETHER</strong> point-based challenge where participants compete for a massive <strong>50% share</strong> of our hackathon prize winnings.
                    </p>
                    
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12, color: "var(--text-primary)" }}>How to Earn Points</h3>
                    <ul style={{ display: "flex", flexDirection: "column", gap: 12, marginLeft: 20, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 32 }}>
                        <li><strong>Hold $PASTE (Passive)</strong>: We will take a daily snapshot of your wallet balance at 23:59 UTC. You earn 1,000 pts for every 1 Million $PASTE held.</li>
                        <li><strong>Social Tasks (Active)</strong>: Complete social tasks on X (Follow, Like, Retweet) and securely link proof. X Premium users earn double points (2K) on creative posts.</li>
                        <li><strong>Referrals (Network)</strong>: Invite friends using your unique 6-character referral code. Earn 1K pts when they complete a task, and an extra 2K pts if they hold 1M+ $PASTE themselves.</li>
                    </ul>
  
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12, color: "var(--text-primary)" }}>Prize Distribution (50% Shared)</h3>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                        <div style={{ background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>🏆 1st Place: 15%</div>
                        <div style={{ background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>🥈 2nd Place: 7%</div>
                        <div style={{ background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>🥉 3rd Place: 4%</div>
                        <div style={{ background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>🎖 4th-10th: 2% each</div>
                        <div style={{ background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>🎲 10 Random: 1% each</div>
                    </div>
                </div>
            </section>
  
        </div>
      </div>
    );
  }
  
