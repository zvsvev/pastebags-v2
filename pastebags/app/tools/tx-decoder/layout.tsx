import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tx Decoder",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
