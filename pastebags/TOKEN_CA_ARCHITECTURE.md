# Token CA Feature (degen.pastebags.com) Architecture

**Created:** March 2026

This document describes the "Token CA Dashboard & Upvoting" feature to help future developers (or AI agents) understand the architecture, database schema, and routing logic before making modifications.

## 1. Subdomain Routing (`middleware.ts`)
The application intercepts requests to `degen.pastebags.com` (and `degen.localhost:3000` for local testing).
- By default, Next.js handles all routes from the root domain `pastebags.com`.
- If a request is made to `degen.pastebags.com/[slug]`, the Next.js `middleware.ts` rewrites the request internally to `/token/[slug]`.
- Note: Static assets (`/_next/`, `favicon.ico`) and API routes (`/api/*`) are ignored by the middleware to preserve functionality.

## 2. Token Creation (`/ca` and `/api/tokens/create`)
- Users submit a Solana Token Contract Address (CA) via the frontend interface at `app/ca/page.tsx`.
- The API route `app/api/tokens/create/route.ts`:
  1. Checks if the CA already exists in the `tokens` table.
  2. If new, fetches basic token metadata (Name, Price USD) using the free **DexScreener API** (`https://api.dexscreener.com/latest/dex/tokens/[ca]`).
  3. Generates a unique 6-character random string (`slug`).
  4. Saves it to Supabase and returns the slug.
  5. The frontend redirects the user to `degen.pastebags.com/[slug]`.

## 3. Token Dashboard (`/token/[slug]`)
- **Server Component (`app/token/[slug]/page.tsx`)**: Fetches token data and the exact upvote count from Supabase securely. Note that the query looks up the token by matching either the generated `slug` OR the token's `name` if `ticker_slug_unlocked` is true.
- **Client Component (`app/token/[slug]/TokenClient.tsx`)**: Displays the UI, handles the Solana wallet connection via `@solana/wallet-adapter-react`, and triggers API routes for Upvoting and Burning `PASTE`.

## 4. Upvoting Mechanism
- **API `app/api/tokens/[slug]/upvote/route.ts`**: Toggles a wallet's upvote. 
- It checks the `token_upvotes` table in Supabase. If an entry matching the token ID and the user's wallet exists, it deletes it (removes the upvote). If not, it inserts a new row (adds the upvote).
- The client component optimistically or reactively updates the upvote count displayed to the user.

## 5. Premium Features ($PASTE Burn)
Users can burn 1,000,000 `$PASTE` tokens (via standard SPL Token transfer to the Solana Incinerator address `1nc1nerator11111111111111111111111111111111`) to unlock premium features for a specific token CA.
- **API `app/api/tokens/[slug]/burn/route.ts`**:
  - Verifies the provided transaction signature via Helius RPC (`getConnection().getParsedTransaction`).
  - Depending on the `featureType` requested:
    1. **`ticker`**: Unlocks the vanity URL. Modifies `ticker_slug_unlocked` to true, enabling the token to be accessed via `degen.pastebags.com/[TICKER]` instead of just the 6-character slug.
    2. **`featured`**: Grants or extends the `featured_until` timestamp by 24 hours, flagging the token as "Featured" on the dashboard.

## 6. Supabase Schemas (Migrations)
The SQL schema is located at `supabase/migrations/001_token_ca.sql`.

### Table: `tokens`
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary Key |
| `ca` | TEXT | Token Contract Address (Unique) |
| `slug` | TEXT | 6-char random generated routing slug (Unique) |
| `name` | TEXT | Token Name (from DexScreener) |
| `price` | TEXT | Token Price USD (from DexScreener) |
| `description` | TEXT | Optional token description |
| `is_featured` | BOOLEAN | Whether the token has been boosted |
| `featured_until` | TIMESTAMPTZ | The timestamp until the boost expires |
| `ticker_slug_unlocked` | BOOLEAN | If true, token can be accessed via `degen.something.com/[name]` |
| `created_at` | TIMESTAMPTZ | Creation time |

### Table: `token_upvotes`
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary Key |
| `token_id` | UUID | References `tokens.id` (ON DELETE CASCADE) |
| `user_wallet` | TEXT | Solana public key string of the upvoter |
| `created_at` | TIMESTAMPTZ | Upvote time |
*Note: A UNIQUE constraint exists on `(token_id, user_wallet)` to prevent double upvotes.*
