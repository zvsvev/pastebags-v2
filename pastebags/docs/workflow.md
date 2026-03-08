# User Workflow

This page describes the end-to-end user workflow for PasteBags.

## 1. Landing Page

Users arrive at `pastebags.com` and are presented with three options:

1. **Connect Wallet** | Sign in with a Solana wallet to access full features
2. **Guest Mode** | Create pastes instantly without a wallet (always public)
3. **Browse Public Feed** | View all public pastes from the community

## 2. Authentication

PasteBags uses **Privy** for wallet-based authentication:

- Click **Connect Wallet** on the landing page or navbar
- Select your wallet provider (Phantom, Backpack, Solflare, etc.)
- Sign the authentication message
- You're redirected to your **Dashboard**

## 3. Creating a Paste

### Authenticated Users

1. Click **Create Paste** from the Dashboard or **PasteBags** in the navbar
2. Fill in the paste details:
   - **Title** | Required
   - **Content** | Markdown-supported text editor
   - **Custom Slug** | Optional, available for $PASTE holders only
   - **Visibility** | Public or Private
   - **Expiry** | Never, 1 hour, 24 hours, or 7 days
3. Click **Create Paste**
4. You're redirected to the live paste URL

### Guest Users

1. Navigate to `/guest` or click **Guest Mode** on the landing page
2. Write your paste content (always public, no custom slug)
3. Submit to get your shareable link

## 4. Viewing a Paste

Each paste has a dedicated URL at `pastebags.com/{slug}` with:

- **Title and metadata** | Creator address, creation date, expiry status
- **Rendered content** | Full GFM markdown rendering
- **Action toolbar** with:
  - **Raw** | View raw markdown in a new tab
  - **Print** | Print-friendly view
  - **Copy** | Copy paste content to clipboard
  - **Download** | Export as `.md` or `.txt`
  - **Share** | Share on X/Twitter
  - **Permalink** | Copy the paste URL with one click
- **Copy Creator Address** | Copy the creator's wallet address for donations

## 5. Managing Pastes

From the **Dashboard**, authenticated users can:

- View all their pastes
- **Edit** any paste's content
- **Delete** pastes permanently
- See their **$PASTE holder** status

## 6. Donating to Creators

Since PasteBags is built on Solana, users can support creators by:

1. Viewing any paste
2. Clicking the **Copy Address** button next to the creator's wallet
3. Sending SOL or tokens directly to that address using any Solana wallet

## 7. Public Feed

The `/feed` page displays all public, non-expired pastes from the community:

- Browse recent pastes
- Click through to view full content
- See creator wallet addresses
- Visit creator profiles

## 8. $PASTE Token Benefits

Holding **5 million $PASTE** tokens unlocks premium features:

- **Custom slugs** | Set memorable URLs like `pastebags.com/my-project`
- **$PASTE Holder badge** | Displayed on your dashboard
- **No feature locks** | Full access to all future premium features
