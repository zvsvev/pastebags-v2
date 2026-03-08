"use client";

import { usePrivy } from "@privy-io/react-auth";

const NOOP = () => {};

const FALLBACK = {
  ready: true,
  authenticated: false,
  user: null,
  login: NOOP,
  logout: NOOP,
  sendTransaction: async () => ({ hash: "" as `0x${string}` }),
  linkWallet: NOOP,
};

// Returns real Privy hook values if inside PrivyProvider, otherwise safe no-ops
export function usePrivySafe() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return usePrivy();
  } catch {
    return FALLBACK as unknown as ReturnType<typeof usePrivy>;
  }
}
