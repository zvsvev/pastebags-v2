add_metadata() {
  local file=$1
  local title=$2
  
  if ! grep -q "export const metadata" "$file"; then
    # Add imports and metadata correctly below 'use client' if present, or at top
    if grep -q "^\"use client\";" "$file"; then
      sed -i '' -e '/^"use client";/a\'$'\n'"import type { Metadata } from \"next\";"$'\n'"export const metadata: Metadata = { title: \"$title\" };"$'\n' "$file"
    else
      sed -i '' '1s/^/import type { Metadata } from "next";\nexport const metadata: Metadata = { title: "'"$title"'" };\n\n/' "$file"
    fi
  else
    # Replace existing metadata title
    sed -i '' 's/title: ".*"/title: "'"$title"'"/' "$file"
  fi
}

add_metadata app/dashboard/page.tsx "Dashboard"
add_metadata app/feed/page.tsx "Public Feed"
add_metadata app/guest/page.tsx "Guest Mode"
add_metadata app/new/page.tsx "Create Paste"
add_metadata app/tools/copypasta/page.tsx "Copypasta & ASCII"
add_metadata app/tools/meme-font/page.tsx "Meme Font"
add_metadata app/tools/raid/page.tsx "Raid Message"
add_metadata app/tools/rpc/page.tsx "RPC Payload"
add_metadata app/tools/tx-decoder/page.tsx "Tx Decoder"
add_metadata app/tools/vanity/page.tsx "Vanity Address"
