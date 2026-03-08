import { Connection, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { getAssociatedTokenAddress, getAccount } from "@solana/spl-token";

const RPC_URL = process.env.NEXT_PUBLIC_HELIUS_RPC_URL!;
const PASTE_TOKEN_MINT = process.env.NEXT_PUBLIC_PASTE_TOKEN_MINT!;

export function getConnection(): Connection {
  return new Connection(RPC_URL, "confirmed");
}

export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export async function checkPasteTokenBalance(walletAddress: string): Promise<bigint> {
  try {
    const connection = getConnection();
    const wallet = new PublicKey(walletAddress);
    const mint = new PublicKey(PASTE_TOKEN_MINT);
    const ata = await getAssociatedTokenAddress(mint, wallet);
    const account = await getAccount(connection, ata);
    return account.amount;
  } catch {
    return BigInt(0);
  }
}

export async function verifyTipTransaction(
  signature: string,
  fromWallet: string,
  toWallet: string,
  treasuryWallet: string,
  totalSol: number
): Promise<{ valid: boolean; reason?: string }> {
  try {
    const connection = getConnection();
    const tx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });

    if (!tx) return { valid: false, reason: "Transaction not found on-chain" };
    if (tx.meta?.err) return { valid: false, reason: "Transaction failed on-chain" };

    const accountKeys = tx.transaction.message.accountKeys.map((k) => k.pubkey.toString());
    const fromIndex = accountKeys.indexOf(fromWallet);
    const toIndex = accountKeys.indexOf(toWallet);
    const treasuryIndex = accountKeys.indexOf(treasuryWallet);

    if (fromIndex === -1) return { valid: false, reason: "Sender wallet not found in transaction" };
    if (toIndex === -1) return { valid: false, reason: "Creator wallet not found in transaction" };
    if (treasuryIndex === -1) return { valid: false, reason: "Treasury wallet not found in transaction" };

    const preBalances = tx.meta!.preBalances;
    const postBalances = tx.meta!.postBalances;

    const totalLamports = Math.round(totalSol * LAMPORTS_PER_SOL);
    const platformFee = Math.round(totalLamports * 0.1);
    const creatorAmount = totalLamports - platformFee;
    const tolerance = Math.round(totalLamports * 0.01); // 1% tolerance for rounding

    const creatorReceived = postBalances[toIndex] - preBalances[toIndex];
    const treasuryReceived = postBalances[treasuryIndex] - preBalances[treasuryIndex];

    if (creatorReceived < creatorAmount - tolerance) {
      return { valid: false, reason: "Creator received less SOL than expected" };
    }
    if (treasuryReceived < platformFee - tolerance) {
      return { valid: false, reason: "Treasury received less SOL than expected" };
    }

    return { valid: true };
  } catch {
    return { valid: false, reason: "Failed to fetch transaction from chain" };
  }
}

export async function buildTipTransaction(
  fromWallet: string,
  toWallet: string,
  treasuryWallet: string,
  totalSol: number
): Promise<Transaction> {
  const connection = getConnection();
  const from = new PublicKey(fromWallet);
  const to = new PublicKey(toWallet);
  const treasury = new PublicKey(treasuryWallet);

  const totalLamports = Math.round(totalSol * LAMPORTS_PER_SOL);
  const platformFee = Math.round(totalLamports * 0.1);
  const creatorAmount = totalLamports - platformFee;

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

  const tx = new Transaction({
    blockhash,
    lastValidBlockHeight,
    feePayer: from,
  });

  tx.add(
    SystemProgram.transfer({ fromPubkey: from, toPubkey: to, lamports: creatorAmount }),
    SystemProgram.transfer({ fromPubkey: from, toPubkey: treasury, lamports: platformFee })
  );

  return tx;
}
