type Action = "tool_search" | "tool_search_success" | "tool_search_failed" | "history_click"
  | "avatar_preview" | "download_avatar" | "copy_user_id" | "copy_username"
  | "copy_profile_link" | "view_roblox_profile" | "related_tool_click";

export function track(action: Action, fields: {
  search_type?: string; target_tool?: string; avatar_type?: string;
  response_time_ms?: number; error_type?: string;
} = {}) {
  if (process.env.NODE_ENV !== "production" || !process.env.NEXT_PUBLIC_GA_ID) return;
  try {
    const ga = window as Window & { gtag?: (...args: unknown[]) => void };
    ga.gtag?.("event", action, {
      tool_name: location.pathname.split("/").pop()?.replaceAll("-", "_"), ...fields,
    });
  } catch { /* Analytics must not affect a lookup. */ }
}

export async function playerRequest<T extends { user: { id: number } }>(
  endpoint: "roblox-user" | "roblox-user-groups", mode: "username" | "userId",
  value: string, signal: AbortSignal, source: string = mode,
): Promise<T> {
  const start = performance.now();
  const timed = AbortSignal.any([signal, AbortSignal.timeout(20000)]);
  track("tool_search", { search_type: source });
  let failure = "network";
  try {
    const response = await fetch("/api/" + endpoint + "?" + mode + "=" + encodeURIComponent(value), { signal: timed });
    if (!response.ok) {
      failure = "http_" + response.status;
      throw new Error();
    }
    failure = "invalid_response";
    const data: T = await response.json();
    if (!data?.user?.id) throw new Error();
    timed.throwIfAborted();
    track("tool_search_success", { search_type: source, response_time_ms: Math.round(performance.now() - start) });
    return data;
  } catch {
    if (signal.aborted) throw signal.reason;
    if (timed.aborted) failure = "timeout";
    track("tool_search_failed", { search_type: source, error_type: failure });
    throw new Error(failure === "http_404" ? "Player not found. Check the username or ID." :
      failure === "http_429" ? "Too many requests. Please wait a moment." :
      failure === "timeout" ? "Lookup timed out. Please try again." : "Could not load Roblox data. Please try again.");
  }
}
