import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    template: "%s | PasteBags",
    default: "PasteBags | Paste Anything, Share Anything",
  },
  description: "Create and share code snippets, notes, and markdown pastes. Connect your wallet, hold $PASTE to unlock premium features.",
  icons: { icon: "/icon.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "var(--bg-primary)" }}>
        <Providers>
          <Navbar />
          <main style={{ flex: 1, position: "relative", paddingTop: 80 }}>
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
