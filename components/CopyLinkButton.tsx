"use client";

import { useState } from "react";

export function CopyLinkButton({ url, label = "Copy link" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-full border border-ink/20 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-ink transition-colors hover:border-wine hover:text-wine"
    >
      {copied ? "Copied" : label}
    </button>
  );
}
