import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RPC Payload Builder",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
