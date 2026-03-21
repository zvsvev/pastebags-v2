"use client";

import { useState } from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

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

      const degenDomain = `degen.${baseDomain}`;
      const scheme = isLocalhost ? "http" : "https";

      window.location.href = `${scheme}://${degenDomain}/${data.slug}`;

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "120px 24px 80px" }}>
      {/* Hero */}
      <section style={{ textAlign: "center", marginBottom: 64 }}>
        <h1
          className="reveal-up"
          style={{
            fontSize: "clamp(3rem, 7vw, 5rem)",
            fontFamily: "Nunito, sans-serif",
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
            marginBottom: 24,
            color: "var(--text-primary)",
          }}
        >
          Shill Your{" "}
          <span style={{ color: "var(--accent)" }}>Bags.</span>
        </h1>

        <p
          className="reveal-up delay-100"
          style={{
            fontSize: "clamp(1.1rem, 2vw, 1.3rem)",
            fontFamily: "Nunito, sans-serif",
            fontWeight: 600,
            color: "var(--text-secondary)",
            maxWidth: 600,
            margin: "0 auto 48px",
            lineHeight: 1.5,
          }}
        >
          Paste any Solana Token CA and create a dedicated, upvotable dashboard
          to share with the community. Let the best bags win.
        </p>
      </section>

      {/* CA Input */}
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <form onSubmit={handleSubmit}>
          <div
            className="card"
            style={{
              padding: 8,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <input
              type="text"
              placeholder="Paste Token Contract Address..."
              value={ca}
              onChange={(e) => setCa(e.target.value)}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                fontSize: 16,
                padding: "12px 16px",
                outline: "none",
                color: "var(--text-primary)",
                fontFamily: "inherit",
              }}
              autoFocus
            />
            <button
              type="submit"
              disabled={loading || !ca.trim()}
              className="btn-primary"
              style={{
                height: 48,
                padding: "0 20px",
                fontSize: 16,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <ArrowRight size={20} />
              )}
            </button>
          </div>

          {error && (
            <p
              style={{
                color: "var(--negative)",
                marginTop: 16,
                textAlign: "center",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {error}
            </p>
          )}
        </form>

        <div
          style={{
            marginTop: 32,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
            fontSize: 14,
            fontWeight: 600,
            color: "var(--text-muted)",
          }}
        >
          <Sparkles size={16} color="var(--accent)" />
          <span>Premium vanity URL feature unlocks by burning $PASTE</span>
        </div>
      </div>
    </div>
  );
}
