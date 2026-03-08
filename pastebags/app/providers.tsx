"use client";

import { PrivyProvider } from "@privy-io/react-auth";

// Privy app IDs are UUIDs (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
function isValidPrivyAppId(id: string | undefined): boolean {
  if (!id) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function SetupBanner() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: "#7c3aed",
        color: "#fff",
        padding: "10px 20px",
        fontSize: 13,
        display: "flex",
        alignItems: "center",
        gap: 10,
        justifyContent: "center",
      }}
    >
      <strong>⚙ Setup required:</strong>
      Set a valid <code style={{ background: "rgba(255,255,255,0.2)", padding: "1px 6px", borderRadius: 4 }}>NEXT_PUBLIC_PRIVY_APP_ID</code> in{" "}
      <code style={{ background: "rgba(255,255,255,0.2)", padding: "1px 6px", borderRadius: 4 }}>.env.local</code>
      {" "}(get one at{" "}
      <a href="https://privy.io" target="_blank" rel="noopener noreferrer" style={{ color: "#e9d5ff", fontWeight: 600 }}>
        privy.io
      </a>
      )
    </div>
  );
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  if (!isValidPrivyAppId(appId)) {
    return (
      <>
        <SetupBanner />
        <div style={{ paddingTop: 44 }}>{children}</div>
      </>
    );
  }

  return (
    <PrivyProvider
      appId={appId!}
      config={{
        loginMethods: ["wallet"],
        appearance: {
          theme: "dark",
          accentColor: "#7c5cfc",
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}
