"use client";

import { PlayerHistory, rememberPlayer } from "./player-history";
import { playerRequest, track } from "@/lib/player-events";
import { parsePlayerQuery } from "@/lib/player-query";
import { AvatarPreview } from "./avatar-preview";
import { PlayerLink } from "./player-transfer";
import Image from "next/image";
import { useRef, useState } from "react";
import type { LookupResponse } from "./roblox-player-lookup-tool";

function accountAge(start: Date, today: Date) {
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth();
  const d = start.getUTCDate();
  const anniversary = (months: number) => {
    const last = new Date(Date.UTC(y, m + months + 1, 0)).getUTCDate();
    return Date.UTC(y, m + months, Math.min(d, last));
  };
  let months = (today.getUTCFullYear() - y) * 12 + today.getUTCMonth() - m;
  if (anniversary(months) > today.getTime()) months--;
  const days = Math.floor((today.getTime() - anniversary(months)) / 86400000);
  return [Math.floor(months / 12), months % 12, days]
    .map((n, i) => n + " " + ["year", "month", "day"][i] + (n === 1 ? "" : "s"))
    .join(" · ");
}

type Goal = "profile" | "userId" | "username";

const searchOptions = {
  profile: { placeholder: "Username, user ID or profile link", action: "Look up player", example: "@builderman" },
  userId: { placeholder: "Username or profile link", action: "Find user ID", example: "@builderman" },
  username: { placeholder: "User ID or profile link", action: "Find username", example: "156" },
};

function CopyButton({ label, value }: { label: string; value: string }) {
  const [notice, setNotice] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      track(label === "User ID" ? "copy_user_id" : label === "Username" ? "copy_username" : "copy_profile_link");
      setNotice(label + " copied");
    } catch {
      setNotice("Copy manually: " + value);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={copy}
        className="cursor-pointer rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold hover:border-brand hover:text-brand">
        Copy {label}
      </button>
      {notice && <span role="status" className="break-all text-sm text-brand">{notice}</span>}
    </div>
  );
}

function Profile({ user, stats, goal }: LookupResponse & { goal: Goal }) {
  const [failedImage, setFailedImage] = useState(false);
  const created = new Date(user.created);
  return (
    <article className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-5 bg-gradient-to-r from-teal-50 via-white to-sky-50 p-5 sm:p-8">
        <div className="grid size-24 place-items-center overflow-hidden rounded-3xl bg-teal-100 text-4xl font-bold text-brand ring-4 ring-white sm:size-32">
          {user.avatarUrl && !failedImage ? (
            <Image src={user.avatarUrl} width={128} height={128} alt={user.username + " avatar"}
              unoptimized onError={() => setFailedImage(true)} />
          ) : user.username.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 basis-36 break-words">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {user.displayName}
            {user.hasVerifiedBadge && <span aria-label="Verified" role="img" className="ml-2 inline-grid size-5 place-items-center rounded-full bg-blue-600 align-middle text-xs text-white">✓</span>}
          </h2>
          <p className="mt-1 text-muted">@{user.username}</p>
          <p className="mt-2 text-sm font-medium">User ID · {user.id}</p>
          {user.isBanned && <p className="text-sm text-red-700">Account banned</p>}
        </div>
        <a onClick={() => track("view_roblox_profile")} href={user.profileUrl} target="_blank" rel="noopener noreferrer"
          className="rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-brand hover:border-brand">
          Roblox profile ↗
        </a>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line border-y border-line bg-slate-50 py-5 text-center">
        {([["Friends", stats.friendsCount], ["Followers", stats.followersCount], ["Following", stats.followingsCount]] as const).map(([label, n]) => (
          <div key={label} className="px-1">
            <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
            <dd className="mt-1 text-sm font-bold tabular-nums sm:text-2xl">{n?.toLocaleString("en-US") ?? "—"}</dd>
          </div>
        ))}
      </dl>
      <div className="p-5 sm:p-8">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-sm text-muted">Joined</dt>
            <dd className="font-semibold">{created.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</dd>
          </div>
          <div><dt className="text-sm text-muted">Account age</dt>
            <dd className="font-semibold">{accountAge(created, new Date())}</dd>
          </div>
        </dl>
        {user.description && <p className="mt-5 whitespace-pre-wrap break-words text-sm text-muted">{user.description}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
          <AvatarPreview user={user} />
          <PlayerLink id={user.id} target="roblox-outfit-viewer">View outfit →</PlayerLink>
          <PlayerLink id={user.id} target="roblox-user-groups-lookup">View groups →</PlayerLink>
          {goal !== "userId" && <CopyButton label="User ID" value={String(user.id)} />}
          {goal !== "username" && <CopyButton label="Username" value={user.username} />}
          <CopyButton label="Profile link" value={user.profileUrl} />
        </div>
      </div>
    </article>
  );
}

export function PlayerSearch({ goal = "profile" }: { goal?: Goal }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  const { placeholder, example } = searchOptions[goal];
  const parsed = parsePlayerQuery(query);
  const linkId = parsed?.source === "profile_link" ? parsed.value : undefined;
  const output = goal === "username" && parsed?.mode === "username" ? "userId" : goal;
  const action = output === "userId" && linkId ? "Check profile" : searchOptions[output].action;
  const answer = output === "userId" ? (result ? String(result.user.id) : linkId)
    : output === "username" ? result?.user.username : undefined;

  function reset(value: string) {
    request.current?.abort();
    request.current = null;
    setLoading(false);
    setQuery(value);
    setResult(null);
    setError("");
  }

  async function lookup(input: string) {
    reset(input);
    const search = parsePlayerQuery(input);
    if (!search) {
      setError("Enter a username, a positive user ID or a Roblox profile link.");
      return;
    }
    const current = new AbortController();
    request.current = current;
    setLoading(true);
    try {
      const data = await playerRequest<LookupResponse>("roblox-user", search.mode,
        search.value, current.signal, search.source);
      if (!current.signal.aborted) {
        setResult(data);
        rememberPlayer(data.user);
      }
    } catch (e) {
      if (!current.signal.aborted) setError(e instanceof Error ? e.message : "Lookup failed.");
    } finally {
      if (!current.signal.aborted) setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <form onSubmit={event => { event.preventDefault(); void lookup(query); }}
        className="flex flex-col gap-3 sm:flex-row">
        <input type="search" aria-label={placeholder} autoCapitalize="none" spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border border-line px-4 py-3 focus:outline-brand"
          value={query} onChange={event => reset(event.target.value)}
          placeholder={placeholder} />
        <button disabled={loading} className="cursor-pointer rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
          {loading ? "Looking up…" : action}
        </button>
        {query && <button type="button" className="cursor-pointer px-3 text-sm text-muted" onClick={() => reset("")}>Reset</button>}
      </form>
      {!query && <p className="mt-3 text-sm text-muted">Try a public profile: <button type="button" onClick={() => lookup(example)} className="cursor-pointer font-semibold text-brand underline">{example}</button></p>}
      {goal === "userId" && parsed?.source === "userId" && (
        <p className="mt-3 text-sm text-muted">This number will be treated as a user ID. For an all-digit username, add @ at the start.</p>
      )}
      {answer && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4">
          <div role="status" className="min-w-0">
            <p className="text-sm font-semibold text-brand">
              {output === "username" ? "Roblox username" : result ? "Roblox user ID" : "User ID from the profile link"}
            </p>
            <p className="select-all break-all text-2xl font-bold tabular-nums">{answer}</p>
          </div>
          <CopyButton key={answer} label={output === "userId" ? "User ID" : "Username"} value={answer} />
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {loading && <div role="status" className="mt-5 h-40 animate-pulse rounded-2xl bg-slate-100 p-6 text-muted">Loading public profile…</div>}
      {result && <Profile {...result} goal={output} />}
      <PlayerHistory lookup={lookup} />
    </div>
  );
}
