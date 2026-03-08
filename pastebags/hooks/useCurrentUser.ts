"use client";

import { usePrivySafe as usePrivy } from "@/hooks/usePrivySafe";
import { useEffect, useState } from "react";
import { getOrCreateUser, type User } from "@/lib/supabase";

export function useCurrentUser() {
  const { ready, authenticated, user } = usePrivy();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const walletAddress =
    user?.linkedAccounts?.find((a) => a.type === "wallet")?.address ?? null;

  useEffect(() => {
    if (!ready) return;

    if (!authenticated || !walletAddress) {
      setDbUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getOrCreateUser(walletAddress)
      .then(setDbUser)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [ready, authenticated, walletAddress]);

  return {
    user: dbUser,
    walletAddress,
    isAuthenticated: authenticated && ready,
    loading: !ready || loading,
  };
}
