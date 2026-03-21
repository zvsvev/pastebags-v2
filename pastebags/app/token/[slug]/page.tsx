import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TokenClient from "./TokenClient";
import Navbar from "@/components/Navbar";

export default async function TokenPage({ params }: { params: { slug: string } }) {
  // Use either the slug or the ticker_slug
  const { data: token } = await supabase
    .from("tokens")
    .select("*")
    .or(`slug.eq.${params.slug},and(ticker_slug_unlocked.eq.true,name.ilike.${params.slug})`)
    .single();

  if (!token) {
    return notFound();
  }

  // Count upvotes
  const { count: upvotes } = await supabase
    .from("token_upvotes")
    .select("id", { count: "exact" })
    .eq("token_id", token.id);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full p-6">
        <TokenClient token={token} initialUpvotes={upvotes || 0} />
      </main>
    </div>
  );
}
