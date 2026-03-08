# Getting Started

This guide walks you through setting up PasteBags for local development.

## Prerequisites

- **Node.js** 18+ and **npm**
- A **Solana wallet** (Phantom, Backpack, or Solflare recommended)
- A **Supabase** project with the required database tables
- A **Privy** account for authentication
- A **Helius** RPC endpoint for Solana interactions

## Installation

```bash
# Clone the repository
git clone https://github.com/zvsvev/pastebags.git
cd pastebags

# Install dependencies
npm install
```

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id
NEXT_PUBLIC_HELIUS_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY
NEXT_PUBLIC_PASTE_TOKEN_MINT=your_paste_token_mint_address
NEXT_PUBLIC_PLATFORM_TREASURY_WALLET=your_treasury_wallet_address
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Setup

PasteBags uses Supabase with the following tables:

### Users Table

```sql
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Pastes Table

```sql
CREATE TABLE pastes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  is_public BOOLEAN DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

## Running Locally

```bash
# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## Building for Production

```bash
npm run build
```

## Deployment

PasteBags is deployed on **Vercel**. Push to the `main` branch to trigger an automatic deployment.
