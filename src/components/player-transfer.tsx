"use client";

import Link from "next/link";
import { useEffect, useEffectEvent } from "react";
import { track } from "@/lib/player-events";

const key = "usefulkit.playerTransfer";
let fallback: string | null = null;

export function PlayerLink({ id, target, children }: {
  id: number; target: "roblox-outfit-viewer" | "roblox-item-lookup" | "roblox-avatar-lookup" | "roblox-user-groups-lookup"; children: React.ReactNode;
}) {
  return <Link href={"/tools/" + target} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong"
    onNavigate={() => {
      const item = JSON.stringify({ id, target, expires: Date.now() + 60000 });
      try { sessionStorage.setItem(key, item); } catch { fallback = item; }
      track("related_tool_click", { target_tool: target });
    }}>{children}</Link>;
}

export function usePlayerTransfer(lookup: (id: string) => void) {
  const receive = useEffectEvent(lookup);
  useEffect(() => {
    let raw = fallback;
    fallback = null;
    try {
      raw ??= sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
    } catch { /* Storage may be disabled. */ }
    if (!raw) return;
    try {
      const { id, target, expires } = JSON.parse(raw);
      if (location.pathname === "/tools/" + target && Number.isSafeInteger(id) && id > 0 && expires > Date.now()) {
        receive(String(id));
      }
    } catch { /* Discard invalid or stale transfers. */ }
  }, []);
}
