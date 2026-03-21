"use client";

import { useState } from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function PasteTokenCAPage() {
  const [ca, setCa] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ca.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tokens/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ca: ca.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit CA");
      }

      // Redirect to the new degen subdomain
      const domainParts = window.location.hostname.split(".");
      const isLocalhost = domainParts[domainParts.length - 1] === "localhost";
      const baseDomain = isLocalhost ? "localhost:3000" : "pastebags.com";
      
      const dexDomain = `degen.${baseDomain}`;
      const scheme = isLocalhost ? "http" : "https";
      
      window.location.href = `${scheme}://${dexDomain}/${data.slug}`;

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative flex flex-col">
      {/* Background gradients */}
      <div className="absolute top-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full"></div>
      </div>

      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-2xl text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-500 mb-6">
            Shill Your Bags
          </h1>
          <p className="text-gray-400 text-lg md:text-xl">
            Paste any Solana Token CA and create a dedicated, upvotable dashboard to share with the community. Let the best bags win.
          </p>
        </div>

        <div className="w-full max-w-xl mx-auto">
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex items-center">
              <input
                type="text"
                placeholder="Paste Token Contract Address..."
                value={ca}
                onChange={(e) => setCa(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-white px-4 py-3 text-lg placeholder:text-gray-500"
                autoFocus
              />
              <button
                type="submit"
                disabled={loading || !ca.trim()}
                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRight className="w-6 h-6" />}
              </button>
            </div>
            
            {error && (
              <p className="text-red-400 mt-4 text-center text-sm">{error}</p>
            )}
          </form>
          
          <div className="mt-8 flex justify-center text-sm text-gray-500 items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Premium vanity URL feature unlocks by burning $PASTE</span>
          </div>
        </div>
      </main>
    </div>
  );
}
