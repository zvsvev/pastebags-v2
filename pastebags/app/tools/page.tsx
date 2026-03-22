export default function ToolsIndexPage() {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          <div>
              <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Welcome to PasteBags Tools</h2>
              <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  A collection of zero-cost, purely local utilities engineered for Crypto Degens, X Creators, and Vibecoders. All data processing occurs directly in your browser.
              </p>
          </div>
  
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 16 }}>
              <div className="card" style={{ padding: 24, border: "1px dashed var(--border-subtle)" }}>
                  <div style={{ fontSize: 24, marginBottom: 12 }}>⚡</div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Zero API Limits</h3>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>These tools run locally using browser Javascript and free dedicated Solana RPCs.</p>
              </div>
  
              <div className="card" style={{ padding: 24, border: "1px dashed var(--border-subtle)" }}>
                  <div style={{ fontSize: 24, marginBottom: 12 }}>📋</div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Copy & Paste Ready</h3>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>Everything generated here is formatted to be copied in one click to X, Discord, or your IDE.</p>
              </div>
  
              <div className="card" style={{ padding: 24, border: "1px dashed var(--border-subtle)" }}>
                  <div style={{ fontSize: 24, marginBottom: 12 }}>🔒</div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Privacy First</h3>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>We do not log your wallet generations or transaction queries to any database.</p>
              </div>
          </div>
  
          <div style={{ marginTop: 24, padding: "24px", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "var(--text-muted)", fontSize: 14 }}>
                  Select a tool from the sidebar to get started. 👈
              </p>
          </div>
  
      </div>
    );
  }
  
