"use client";

import useSWR from "swr";

interface PastePriceData {
  price: number;
  price_24h_change: number;
  volume_24h: number;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function usePastePrice() {
  const { data, error, isLoading } = useSWR<PastePriceData>(
    "/api/paste-pool",
    fetcher,
    { refreshInterval: 60_000 }
  );

  return {
    price: data?.price ?? null,
    change24h: data?.price_24h_change ?? null,
    volume24h: data?.volume_24h ?? null,
    isLoading,
    error,
  };
}
