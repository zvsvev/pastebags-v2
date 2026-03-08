"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { getOrCreateUser, type User } from "@/lib/supabase";

export function useCurrentUser() {
  const { publicKey, connected } = useWallet();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const walletAddress = publicKey?.toString() ?? null;

  useEffect(() => {
    if (!connected || !walletAddress) {
      setDbUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getOrCreateUser(walletAddress)
      .then(setDbUser)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [connected, walletAddress]);

  return {
    user: dbUser,
    walletAddress,
    isAuthenticated: connected,
    loading,
  };
}
