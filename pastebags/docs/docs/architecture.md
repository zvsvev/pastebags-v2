# Architecture

This page describes the technical architecture of PasteBags.

## Project Structure

```
pastebags/
├── app/                    # Next.js App Router pages
│   ├── [slug]/             # Dynamic paste view page
│   ├── api/                # API routes
│   │   ├── paste/          # Paste CRUD operations
│   │   ├── paste-pool/     # Paste pool API
│   │   └── trade/          # Token trading API
│   ├── dashboard/          # User dashboard
│   ├── dl/[slug]/          # Download page
│   ├── edit/[id]/          # Paste editor
│   ├── feed/               # Public feed
│   ├── guest/              # Guest mode pages
│   ├── new/                # New paste (authenticated)
│   ├── paste/[id]/         # Paste view by ID
│   ├── print/[slug]/       # Print-friendly view
│   ├── profile/[wallet]/   # Creator profile
│   ├── raw/[slug]/         # Raw content view
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page
│   └── providers.tsx       # Context providers
├── components/             # Reusable React components
│   ├── BuiltOnBags.tsx     # Bags.fm branding widget
│   ├── BuyPasteWidget.tsx  # Token purchase widget
│   ├── Footer.tsx          # Site footer
│   ├── HolderBadge.tsx     # $PASTE holder badge
│   ├── LockedFeature.tsx   # Feature lock component
│   ├── MarkdownRenderer.tsx# Markdown display
│   ├── Navbar.tsx          # Navigation bar
│   ├── PasteCard.tsx       # Paste list card
│   ├── PasteEditor.tsx     # Paste editor form
│   ├── ThemeToggle.tsx     # Dark/light mode toggle
│   └── WalletButton.tsx    # Wallet connect/disconnect
├── hooks/                  # Custom React hooks
│   ├── useCurrentUser.ts   # Current user context
│   ├── useIsPasteHolder.ts # $PASTE holder check
│   └── usePrivySafe.ts     # Privy wrapper hook
├── lib/                    # Utility libraries
│   ├── bags.ts             # Bags.fm API helper
│   ├── solana.ts           # Solana blockchain utils
│   └── supabase.ts         # Supabase client & queries
├── docs/                   # Documentation (Docusaurus)
└── public/                 # Static assets
    └── logo.png            # PasteBags logo
```

## Data Flow

```
User → Privy Auth → Next.js App ← → Supabase (PostgreSQL)
                                 ← → Solana RPC (Helius)
                                 ← → Bags.fm API
```

### Authentication Flow

1. User clicks **Connect Wallet**
2. Privy handles wallet connection and signing
3. `useCurrentUser` hook extracts the embedded wallet address
4. `getOrCreateUser()` creates or retrieves the user in Supabase

### Paste Creation Flow

1. User fills in the paste form (`PasteEditor` component)
2. Form submits to `/api/paste/create` API route
3. API validates input, generates a slug, and stores in Supabase
4. User is redirected to the new paste's URL

### Token Holder Verification

1. `useIsPasteHolder` hook runs on authenticated pages
2. Queries the Solana RPC for the user's $PASTE token balance
3. If balance ≥ 5,000,000, the user is marked as a holder
4. Holder status unlocks premium features (custom slugs, badge)

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/paste/create` | POST | Create a new paste |
| `/api/paste/update` | POST | Update an existing paste |
| `/api/paste/delete` | POST | Delete a paste |
| `/api/paste/content` | GET | Fetch paste content (for private pastes) |
| `/api/paste/guest` | POST | Create a guest paste |
| `/api/paste-pool` | GET | Fetch paste pool data |
| `/api/trade/quote` | GET | Get token swap quote |
| `/api/trade/swap` | POST | Execute token swap |

## Theming

PasteBags supports **dark** and **light** themes via CSS custom properties:

- Theme state is stored in `localStorage`
- `data-theme` attribute on `<html>` controls the active theme
- All colors reference CSS variables like `var(--bg-primary)`, `var(--text-primary)`, `var(--accent)`, etc.
- The `ThemeToggle` component handles switching

## Responsive Design

- The layout adapts from desktop to mobile using CSS media queries
- The navbar collapses gracefully on small screens
- Utility classes like `.flex-hide-mobile` control visibility
- All main content containers use `maxWidth` constraints
