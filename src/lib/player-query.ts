export function parsePlayerQuery(input: string) {
  const raw = input.trim();
  const profile = raw.match(/^(?:https?:\/\/)?(?:www\.)?roblox\.com\/(?:[a-z-]+\/)?users\/(\d+)\/profile\/?(?:[?#].*)?$/i);
  if (profile || /^\d+$/.test(raw)) {
    const id = Number(profile?.[1] ?? raw);
    if (!Number.isSafeInteger(id) || id < 1) return null;
    return { mode: "userId", value: String(id), source: profile ? "profile_link" : "userId" } as const;
  }
  // An @ prefix disambiguates all-digit usernames from numeric IDs.
  const username = raw.replace(/^@/, "");
  if (!/^[a-z0-9_]+$/i.test(username)) return null;
  return { mode: "username", value: username, source: "username" } as const;
}
