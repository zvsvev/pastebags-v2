"use client";

import { useState } from "react";
import TipModal from "./TipModal";

interface TipButtonProps {
  pasteId: string;
  creatorWallet: string;
  isOwner: boolean;
}

export default function TipButton({ pasteId, creatorWallet, isOwner }: TipButtonProps) {
  const [open, setOpen] = useState(false);

  if (isOwner) return null;

  return (
    <>
      <button
        className="btn-ghost"
        onClick={() => setOpen(true)}
        style={{ gap: 6, fontSize: 14 }}
      >
        <span>💰</span> Tip Creator
      </button>
      {open && (
        <TipModal
          pasteId={pasteId}
          creatorWallet={creatorWallet}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
