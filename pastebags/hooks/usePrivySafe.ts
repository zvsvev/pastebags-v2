"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Connection } from "@solana/web3.js";

// Drop-in replacement for Privy hook — same interface shape used across the app
export function usePrivySafe() {
  const { publicKey, connected, connecting, disconnect, sendTransaction } = useWallet();
  const { setVisible } = useWalletModal();

  const walletAddress = publicKey?.toString() ?? null;

  return {
    ready: !connecting,
    authenticated: connected,
    user: walletAddress
      ? { linkedAccounts: [{ type: "wallet" as const, address: walletAddress }] }
      : null,
    login: () => setVisible(true),
    logout: disconnect,
    sendTransaction: (tx: Parameters<typeof sendTransaction>[0], connection: Connection) =>
      sendTransaction(tx, connection),
  };
}
