import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Copypasta & ASCII Maker",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
