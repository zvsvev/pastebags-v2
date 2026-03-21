import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TokenClient from "./TokenClient";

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
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px 80px" }}>
      <TokenClient token={token} initialUpvotes={upvotes || 0} />
    </div>
  );
}
