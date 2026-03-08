import { notFound } from "next/navigation";
import { getPasteBySlug, isPasteExpired } from "@/lib/supabase";
import DownloadPageClient from "./DownloadPageClient";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default async function DownloadPage({ params }: Props) {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) notFound();
  if (isPasteExpired(paste)) notFound();

  return <DownloadPageClient paste={paste} />;
}
