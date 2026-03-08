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
