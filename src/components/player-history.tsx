import { pruneThumbnails, thumbnail } from "@/lib/player-thumbnails";
import Image from "next/image";
import { track } from "@/lib/player-events";
import { useSyncExternalStore, useState, useEffect } from "react";

const key = "usefulkit.playerHistory.v1";
const changed = "usefulkit:player-history";
const maxAge = 30 * 86400000;
type Entry = { id: number; username: string; avatarUrl?: string | null; time: number };

function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return null;
  }
}

function write(value: Entry[] | "off") {
  try {
    if (value === "off") localStorage.setItem(key, "off");
    else if (!value.length) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    void pruneThumbnails(value === "off" ? [] : value.map(item => item.id));
    window.dispatchEvent(new Event(changed));
  } catch {
    // A blocked or full storage area must never interrupt a lookup.
  }
}

function entries(raw: string | null): Entry[] {
  try {
    const list = JSON.parse(raw ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.filter(item => Number.isSafeInteger(item?.id) && item.id > 0 &&
      typeof item.username === "string" && /^[a-zA-Z0-9_]{1,40}$/.test(item.username) &&
      Number.isFinite(item.time) && item.time > Date.now() - maxAge).slice(0, 8);
  } catch {
    return [];
  }
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(changed, update);
  };
}

export function rememberPlayer({ id, username, avatarUrl }: Omit<Entry, "time">) {
  const raw = read();
  if (raw === null || raw === "off") return;
  const avatar = avatarUrl ?? entries(raw).find(item => item.id === id)?.avatarUrl;
  write([{ id, username, avatarUrl: avatar, time: Date.now() }, ...entries(raw).filter(item => item.id !== id)].slice(0, 8));
}

function HistoryAvatar({ item }: { item: Entry }) {
  const [failed, setFailed] = useState(false);
  const [src, setSrc] = useState("");
  const { id, avatarUrl } = item;
  useEffect(() => {
    const controller = new AbortController();
    let url = "";
    const source = avatarUrl || "";
    const current = () => entries(read()).some(row => row.id === id && (row.avatarUrl || "") === source);
    thumbnail(id, source, controller.signal, current).then(blob => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setSrc(url);
    }).catch(() => {
      if (!controller.signal.aborted && source.startsWith("https://tr.rbxcdn.com/")) setSrc(source);
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, avatarUrl]);
  if (failed || !src) {
    return <span className="grid size-12 place-items-center rounded-full bg-teal-100 font-bold text-brand">{item.username[0]}</span>;
  }
  return <Image width={48} height={48} unoptimized className="rounded-full bg-teal-50" src={src} alt="" onError={() => setFailed(true)} />;
}

function since(time: number) {
  const mins = Math.floor((Date.now() - time) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + " min ago";
  if (mins < 1440) return Math.floor(mins / 60) + " hr ago";
  return Math.floor(mins / 1440) === 1 ? "Yesterday" : Math.floor(mins / 1440) + " days ago";
}

export function PlayerHistory({ lookup }: { lookup: (value: string) => void }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  useEffect(() => {
    if (raw !== null && raw !== "off") void pruneThumbnails(entries(raw).map(row => row.id));
  }, [raw]);
  if (raw === null) return null;
  const enabled = raw !== "off";
  const recent = entries(raw);
  return (
    <section aria-label="Recent searches" className="mt-5 border-t border-line pt-4 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto font-semibold">Recent searches</h2>
        {recent.length > 0 && (
          <button type="button" className="cursor-pointer text-muted hover:underline" onClick={() => write([])}>Clear all</button>
        )}
        <button type="button" className="cursor-pointer font-medium text-brand hover:underline"
          onClick={() => write(enabled ? "off" : [])}>
          {enabled ? "Turn off & clear" : "Enable history"}
        </button>
      </div>
      {recent.length > 0 && (
        <ul className="mt-3 flex gap-3 overflow-x-auto pb-2">
          {recent.map(item => (
            <li key={item.id} className="relative w-36 shrink-0 rounded-2xl border border-line bg-slate-50 hover:border-brand">
              <button type="button" onClick={() => { track("history_click"); lookup(String(item.id)); }}
                className="flex w-full cursor-pointer flex-col items-center gap-1 px-2 py-3">
                <HistoryAvatar key={item.avatarUrl || item.time} item={item} />
                <span className="max-w-full truncate font-semibold text-brand">@{item.username}</span>
                <span className="text-xs text-muted">{since(item.time)}</span>
              </button>
              <button type="button" aria-label={"Remove " + item.username}
                onClick={() => write(entries(read()).filter(row => row.id !== item.id))}
                className="absolute right-0 top-0 cursor-pointer px-3 py-1 text-lg text-muted hover:text-red-700">×</button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">{enabled
        ? "Up to 8 successful searches from the last 30 days, saved on this browser only."
        : "History is off. Searches won’t be saved."}</p>
    </section>
  );
}
