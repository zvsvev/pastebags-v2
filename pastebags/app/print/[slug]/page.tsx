import { notFound } from "next/navigation";
import { getPasteBySlug, isPasteExpired } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PrintPageClient from "./PrintPageClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default async function PrintPage({ params }: Props) {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) notFound();
  if (isPasteExpired(paste)) notFound();

  const creatorWallet = paste.users?.wallet_address ?? "";

  return (
    <PrintPageClient
      paste={paste}
      creatorWallet={creatorWallet}
      shortenedCreator={creatorWallet ? shortenAddress(creatorWallet) : "Unknown"}
    />
  );
}
