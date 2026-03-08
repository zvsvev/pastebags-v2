"use client";

import { useState, useEffect } from "react";
import { checkPasteTokenBalance } from "@/lib/solana";

export function useIsPasteHolder(walletAddress: string | null) {
  const [isHolder, setIsHolder] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!walletAddress) {
      setIsHolder(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    checkPasteTokenBalance(walletAddress)
      .then((amount) => {
        if (!cancelled) {
          setIsHolder(amount > BigInt(0));
        }
      })
      .catch(() => {
        if (!cancelled) setIsHolder(false);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [walletAddress]);

  return { isHolder, isLoading };
}
