"use client";

import { useActionState } from "react";
import { syncSocialAction } from "@/app/admin/actions";
import type { SocialPlatform } from "@/lib/social";

export function SyncSocialButton({ platform, label }: { platform: SocialPlatform; label: string }) {
  const [message, action, pending] = useActionState(syncSocialAction, "");

  return (
    <form action={action} className="min-w-0">
      <input type="hidden" name="platform" value={platform} />
      <button type="submit" disabled={pending} aria-label={pending ? `正在采集 ${label}` : `立即采集 ${label}`}
        className="whitespace-nowrap rounded-full bg-wine px-4 py-2 text-xs font-medium text-white hover:bg-ink disabled:cursor-wait disabled:opacity-60">
        {pending ? "采集中…" : "立即采集"}
      </button>
      <p role="status" className="mt-1 text-xs leading-5 text-muted empty:hidden">{pending ? "" : message}</p>
    </form>
  );
}
