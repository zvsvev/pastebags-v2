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
          // 5M $PASTE required (9 decimals = 5_000_000 * 10^9)
          setIsHolder(amount >= BigInt(5_000_000) * BigInt(1_000_000_000));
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
