"use client";

import { useState } from "react";

export default function CopyPortalLinkButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/player/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="rounded-[8px] border border-line bg-surface px-2.5 py-1 text-[12px] font-semibold text-accent-dark hover:border-accent"
    >
      {copied ? "Copied ✓" : "Copy link"}
    </button>
  );
}
