import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | WIN TOGETHER",
  description: "Official rules and terms for the PasteBags WIN TOGETHER Event.",
};

export default function WinTncPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "80px 24px", minHeight: "80vh" }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.03em", marginBottom: 16 }}>
          Terms & Conditions
        </h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)", fontWeight: 500 }}>
          Please read these rules carefully before participating in the WIN TOGETHER event.
        </p>
      </div>

      <div className="card markdown-content" style={{ padding: "40px 32px" }}>
        <h3>1. The Bags Hackathon Contingency</h3>
        <p>
            The WIN TOGETHER event is explicitly tied to the success of PasteBags in <strong>The Bags Hackathon</strong> (hosted by Bags.fm). The hackathon judges distribute grants based strictly on <em>Real Traction</em>, measuring holistic on-chain performance and verified application usage. <strong>Prize pools and point-to-token conversions will only be distributed if PasteBags secures a winning placement or grant from the hackathon&apos;s $1M distribution tranche.</strong> If the project does not win, the event points will remain on record for future utility but no immediate liquid prize pool will be distributed.
        </p>

        <h3>2. Not Financial Advice</h3>
        <p>
            The information provided throughout this event, including token holding mechanics and point multipliers, is strictly for educational, gamification, and promotional purposes. <strong>Nothing presented constitutes financial, investment, or trading advice.</strong> Cryptocurrency markets, including Solana and $PASTE, are highly volatile. You should conduct your own rigorous research (DYOR) and consult with a licensed financial advisor before making any purchasing or holding decisions. PasteBags assumes no liability for any financial losses incurred while participating.
        </p>

        <h3>3. Point Accumulation and Snapshot Mechanics</h3>
        <p>
            Points are awarded via two primary avenues: Daily Tasks and Holding $PASTE. The automatic $PASTE holding snapshot occurs daily at exactly 23:59 UTC. You must hold your tokens in the exact Solana wallet connected to your registered profile at the precise time of the snapshot to receive points. Moving tokens immediately before or after the snapshot may result in points failing to register. PasteBags is not responsible for delayed on-chain indexing resulting in missed snapshots.
        </p>

        <h3>4. Fair Play, Verification & Anti-Sybil Policy</h3>
        <p>
            The Bags Hackathon strictly mandates that all winning projects are publicly verified on-chain, and actively penalizes artificial growth. Therefore, malicious manipulation jeopardizes the entire PasteBags application. Any user found leveraging bot farms, Sybil networks, fake X (Twitter) accounts, or automated scripts to interact with the event tasks will be permanently banned and their points voided without warning. Rigorous manual reviews are enacted daily to verify the legitimacy of submitted tasks and referral networks.
        </p>

        <h3>5. Modifications</h3>
        <p>
            PasteBags reserves the right to modify, pause, or terminate the WIN TOGETHER event, including its mechanics, multipliers, and prize distribution ratios, at any time without prior notice if unforeseen technical or regulatory circumstances arise.
        </p>

        <hr style={{ margin: "40px 0 24px" }} />
        <p style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
            Last Updated: March 2026
        </p>
      </div>
    </div>
  );
}
