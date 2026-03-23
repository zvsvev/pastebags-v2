import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meme Font",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
