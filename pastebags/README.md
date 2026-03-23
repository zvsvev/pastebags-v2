<div align="center">
  <img src="https://pastebags.com/icon.png" alt="PasteBags Logo" width="120" />
  <h1>PasteBags</h1>
  <p><strong>The ultimate zero-cost, serverless toolkit for Solana degens. Built for the Bags.fm Hackathon.</strong></p>

  [![Website](https://img.shields.io/badge/Website-pastebags.com-blue?style=for-the-badge)](https://pastebags.com)
  [![Tools](https://img.shields.io/badge/Tools-tools.pastebags.com-purple?style=for-the-badge)](https://tools.pastebags.com)
  [![Event](https://img.shields.io/badge/Event-win.pastebags.com-green?style=for-the-badge)](https://win.pastebags.com)
</div>

<br />

## 🎒 What is PasteBags?

Crypto utility sites are fragmented, slow, and frequently charge hidden fees. **PasteBags** solves this by offering a unified hub of zero-cost, locally executing tools explicitly configured for Solana builders, degens, and community managers.

Just copy, and paste.

## 🛠️ The Arsenal (Tools)

Our `tools.pastebags.com` suite operates almost entirely in the browser via Service Workers, mapping logic, and direct Helius RPCs to guarantee lightning-fast, zero-cost execution.

- 🔑 **Solana Vanity Address Generator:** Uses an asynchronous Web Worker to brute-force custom Solana keypairs (`@solana/web3.js`) directly in your browser CPU at ~5,000 hashes per second.
- 📖 **Helius Tx Decoder:** Paste any scary Solana transaction signature, and we use the Helius Enhanced API to translate the raw swap data into a highly-readable, plain-English summary.
- 𝔐 **Meme Font Stylizer:** Instantly convert standard text into Zalgo, Vaporwave, and SpOnGeBOb unicode fonts for social media.
- 🔥 **Raid Message Generator:** Input a CA and a target X Link. Generates 3 unique hype messages instantly.
- 🧠 **ASCII Meme Injector:** Injects your ticker automatically into classic ASCII mobile-safe memes (Gigachad, Expanding Brain).
- 💻 **RPC Payload Builder:** Generates pure JSON, cURL, and Javascript `fetch()` blocks for developers testing Solana RPC endpoints.

## 🏆 The "Win Together" Growth Engine

To prove **Real Traction** for the Hackathon, we launched the **WIN TOGETHER** event platform (`win.pastebags.com`). It serves as an on-chain verification ledger and engagement multiplier:
- **Daily $PASTE Snapshots:** The platform securely hooks into the user's wallet via RPC to read their live `$PASTE` balance, automatically estimating points.
- **Social Quests:** Users complete raids and provide feedback in exchange for points verified against our Supabase ledger.
- **Fair Play Constraints:** Built with anti-sybil measures. Artificial growth is zero-tolerated, aligning perfectly with the Bags Hackathon verification standards.

## 🚀 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Blockchain:** `@solana/web3.js` & `@solana/wallet-adapter-react`
- **Infrastructure:** Helius Enhanced API
- **Styling:** Vanilla CSS & CSS Variables (Zero bloat)
- **Database / Auth:** Supabase & Privy

## 💻 Local Setup

We've removed all confidential API keys from this public repository. To run this locally, you will need to provide your own `.env.local` variables.

1. Clone the repository:
   ```bash
   git clone https://github.com/zvsvev/pastebags-v2.git
   cd pastebags-v2
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup environment variables by copying `.env.example` to `.env.local` and filling in your RPC and Supabase URLs:
   ```bash
   touch .env.local
   # Add NEXT_PUBLIC_HELIUS_RPC_URL, NEXT_PUBLIC_SUPABASE_URL, etc.
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
