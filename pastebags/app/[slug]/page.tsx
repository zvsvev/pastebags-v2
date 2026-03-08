import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPasteBySlug, isPasteExpired, getExpiryLabel } from "@/lib/supabase";
import { shortenAddress } from "@/lib/solana";
import PasteViewClient from "./PasteViewClient";
import PrivatePasteClient from "./PrivatePasteClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) {
    return { title: `Not Found | PasteBags` };
  }

  return {
    title: `${paste.title} | PasteBags`,
    description: `View ${paste.title} on PasteBags - the decentralized clipboard.`,
  };
}

export default async function PastePage({ params }: Props) {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) notFound();

  // Private pastes: no content in server HTML — client fetches after auth
  if (!paste.is_public) {
    return <PrivatePasteClient slug={params.slug} />;
  }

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
