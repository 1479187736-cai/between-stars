"use client";

import { useState } from "react";

export function CopyLinkButton({
  url, label = "Copy link", copiedLabel = "Copied",
}: { url: string; label?: string; copiedLabel?: string }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setManual(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setManual(true);
      setCopied(false);
    }
  }

  if (manual) {
    return <input readOnly autoFocus aria-label={label} value={url} onFocus={event => event.target.select()}
      onClick={event => event.currentTarget.select()} className="w-full min-w-0 border border-ink/20 p-2 text-sm" />;
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-full border border-ink/20 px-5 py-2.5 text-micro uppercase tracking-[0.18em] text-ink transition-colors hover:border-wine hover:text-wine"
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
