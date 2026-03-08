import { notFound } from "next/navigation";
import { getPasteBySlug, isPasteExpired, getExpiryLabel } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteViewClient from "./PasteViewClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default async function PastePage({ params }: Props) {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) notFound();

  const expired = isPasteExpired(paste);
  const expiryLabel = getExpiryLabel(paste.expires_at);
  const creatorWallet = paste.users?.wallet_address ?? "";

  return (
    <PasteViewClient
      paste={paste}
      expired={expired}
      expiryLabel={expiryLabel}
      creatorWallet={creatorWallet}
      shortenedCreator={creatorWallet ? shortenAddress(creatorWallet) : "Unknown"}
    />
  );
}
