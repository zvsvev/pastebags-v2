"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { Copy, Flame, ArrowUp, Star } from "lucide-react";
import { Token } from "@/lib/supabase";
import { createTransferInstruction, getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { PublicKey, Transaction } from "@solana/web3.js";
import { getConnection } from "@/lib/solana";

export default function TokenClient({ token, initialUpvotes }: { token: Token, initialUpvotes: number }) {
  const { publicKey, sendTransaction } = useWallet();
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [loading, setLoading] = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  
  const isFeatured = token.is_featured && token.featured_until && new Date(token.featured_until) > new Date();

  const handleUpvote = async () => {
    if (!publicKey) return alert("Please connect your wallet first!");
    setUpvoting(true);
    try {
      const res = await fetch(`/api/tokens/${token.slug}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: publicKey.toString() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      if (data.action === "added") setUpvotes(u => u + 1);
      if (data.action === "removed") setUpvotes(u => u - 1);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setUpvoting(false);
    }
  };

  const handleBurn = async (featureType: "ticker" | "featured") => {
    if (!publicKey) return alert("Please connect your wallet first!");
    setLoading(true);
    try {
      const connection = getConnection();
      const burnWallet = new PublicKey("1nc1nerator11111111111111111111111111111111"); // Standard Solana Burn Address
      const pasteMint = new PublicKey(process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!);
      
      const fromAta = await getAssociatedTokenAddress(pasteMint, publicKey);
      const toAta = await getAssociatedTokenAddress(pasteMint, burnWallet, true);
      
      // Amount: 1,000,000 $PASTE
      const amount = 1_000_000 * Math.pow(10, 6); // Assuming 6 decimals.
      
      const tx = new Transaction().add(
        createTransferInstruction(fromAta, toAta, publicKey, amount, [], TOKEN_PROGRAM_ID)
      );

      const signature = await sendTransaction(tx, connection);
      
      const sigRes = await fetch(`/api/tokens/${token.slug}/burn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signature,
          wallet: publicKey.toString(),
          featureType
        }),
      });

      if (!sigRes.ok) {
        const errData = await sigRes.json();
        throw new Error(errData.error || "Failed to verify burn");
      }

      alert("Premium feature unlocked successfully!");
      window.location.reload();
      
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {isFeatured && (
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/50 rounded-xl p-4 flex items-center gap-3">
          <Star className="text-purple-400 w-6 h-6" />
          <span className="text-purple-200 font-medium">This token is currently featured!</span>
        </div>
      )}

      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-5xl font-bold mb-2">{token.name || "Unknown Token"}</h1>
            <div className="flex items-center gap-2 text-gray-400 font-mono bg-black/40 px-3 py-1.5 rounded-lg w-fit">
              {token.ca}
              <button onClick={() => navigator.clipboard.writeText(token.ca)} className="hover:text-white transition">
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button 
            onClick={handleUpvote}
            disabled={upvoting}
            className="group relative flex flex-col items-center justify-center p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition"
          >
            <ArrowUp className="w-8 h-8 text-blue-400 group-hover:-translate-y-1 transition" />
            <span className="text-2xl font-bold mt-2">{upvotes}</span>
            <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">Upvote</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-black/40 p-4 rounded-2xl">
            <div className="text-gray-400 text-sm mb-1">Price USD</div>
            <div className="text-2xl font-semibold">${parseFloat(token.price || "0").toFixed(6)}</div>
          </div>
          {/* We can add mcap, volume, etc here if we augment with bags API later */}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="bg-orange-500/20 p-2 rounded-lg">
              <Flame className="w-6 h-6 text-orange-400" />
            </div>
            <h3 className="text-xl font-bold">Burn to Feature</h3>
          </div>
          <p className="text-gray-400 mb-6">
            Burn 1M $PASTE to pin this token to the top of the leaderboard for 24 hours. Gain massive visibility.
          </p>
          <button 
            onClick={() => handleBurn("featured")}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Approving..." : "Burn 1M $PASTE"}
          </button>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="bg-purple-500/20 p-2 rounded-lg">
              <Star className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold">Unlock Ticker Slug</h3>
          </div>
          <p className="text-gray-400 mb-6">
            Burn 1M $PASTE to unlock the token&apos;s ticker as the URL (e.g. degen.pastebags.com/PEPE) instead of the custom 6-character slug.
          </p>
          <button 
            onClick={() => handleBurn("ticker")}
            disabled={loading || token.ticker_slug_unlocked}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
          >
            {token.ticker_slug_unlocked ? "Already Unlocked" : "Burn 1M $PASTE"}
          </button>
        </div>
      </div>

    </div>
  );
}
