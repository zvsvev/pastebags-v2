import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
);

// ─── Types ────────────────────────────────────────────────────────
export interface User {
  id: string;
  wallet_address: string;
  username: string | null;
  created_at: string;
}

export interface Paste {
  id: string;
  user_id: string;
  title: string;
  content: string;
  slug: string;
  is_public: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  users?: User;
}

export interface Token {
  id: string;
  ca: string;
  slug: string;
  name: string | null;
  price: string | null;
  description: string | null;
  is_featured: boolean;
  featured_until: string | null;
  ticker_slug_unlocked: boolean;
  created_at: string;
}

export interface TokenUpvote {
  id: string;
  token_id: string;
  user_wallet: string;
  created_at: string;
}

export interface EventParticipant {
  id: string;
  wallet_address: string;
  x_username: string | null;
  referral_code: string;
  referred_by: string | null;
  created_at: string;
}

export interface EventPoint {
  id: string;
  participant_id: string;
  task_type: string;
  points: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface EventSnapshot {
  id: string;
  participant_id: string;
  balance_millions: number;
  points_awarded: number;
  snapshot_date: string;
  created_at: string;
}

export interface EventTaskSubmission {
  id: string;
  participant_id: string;
  task_type: string;
  proof_link: string;
  has_blue_check: boolean;
  status: "pending" | "approved" | "rejected";
  reviewed_at: string | null;
  created_at: string;
}

export interface EventReferral {
  id: string;
  referrer_id: string;
  invitee_id: string;
  base_points_awarded: boolean;
  holder_bonus_awarded: boolean;
  created_at: string;
}



// ─── User helpers ─────────────────────────────────────────────────
export async function getOrCreateUser(walletAddress: string): Promise<User> {
  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("wallet_address", walletAddress)
    .single();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("users")
    .insert({ wallet_address: walletAddress })
    .select()
    .single();

  if (error) throw error;
  return created;
}

export async function getUserByWallet(walletAddress: string): Promise<User | null> {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("wallet_address", walletAddress)
    .single();
  return data;
}

// ─── Paste helpers ────────────────────────────────────────────────
export async function getPasteBySlug(slug: string): Promise<Paste | null> {
  const { data } = await supabase
    .from("pastes")
    .select("*, users(wallet_address, username)")
    .eq("slug", slug)
    .single();
  return data;
}

export async function getPastesByWallet(walletAddress: string): Promise<Paste[]> {
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("wallet_address", walletAddress)
    .single();

  if (!user) return [];

  const { data } = await supabase
    .from("pastes")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getAllPublicPastes(limit = 50): Promise<Paste[]> {
  const { data } = await supabase
    .from("pastes")
    .select("*, users(wallet_address)")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

export async function getPublicPastesByWallet(walletAddress: string): Promise<Paste[]> {
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("wallet_address", walletAddress)
    .single();

  if (!user) return [];

  const { data } = await supabase
    .from("pastes")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export function isPasteExpired(paste: Paste): boolean {
  if (!paste.expires_at) return false;
  return new Date(paste.expires_at) < new Date();
}

export function getExpiryLabel(expiresAt: string | null): string {
  if (!expiresAt) return "Never expires";
  const expiry = new Date(expiresAt);
  const now = new Date();
  const diffMs = expiry.getTime() - now.getTime();
  if (diffMs <= 0) return "Expired";
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays > 0) return `Expires in ${diffDays} day${diffDays > 1 ? "s" : ""}`;
  if (diffHours > 0) return `Expires in ${diffHours} hour${diffHours > 1 ? "s" : ""}`;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  return `Expires in ${diffMins} minute${diffMins > 1 ? "s" : ""}`;
}
