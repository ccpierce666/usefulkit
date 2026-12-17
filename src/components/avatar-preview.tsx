"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/player-events";
import { PlayerLink } from "./player-transfer";

const views = { headshot: "Headshot", bust: "Bust", body: "Full body" };
type View = keyof typeof views;
type Player = { id: number; username: string; avatarUrl: string | null };

function Preview({ user, view }: { user: Player; view: View }) {
  const [image, setImage] = useState<{ src: string; url: string }>();
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);
  const path = "/api/roblox-avatar?id=" + user.id + "&view=" + view;
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setImage({ src: objectUrl, url: response.headers.get("X-Avatar-URL") || location.origin + path });
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, attempt]);
  const src = image?.src || (view === "headshot" && user.avatarUrl);
  return <>
    <div className="relative mt-4 grid aspect-square max-h-[48dvh] place-items-center mx-auto overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50 to-slate-100">
      {src && <Image unoptimized fill className="object-contain" src={src} alt={user.username + " " + views[view]} />}
      {!image && !error && <span role="status" className="absolute bottom-3 rounded-full bg-white/90 px-3 py-1 text-sm">Loading full resolution…</span>}
    </div>
    {error && <p role="alert" className="mt-3 text-sm">Full resolution unavailable. <button className="font-bold text-brand underline" onClick={() => { setError(false); setAttempt(n => n + 1); }}>Retry</button></p>}
    {image && <div className="mt-4 flex justify-center gap-3 text-sm font-semibold">
      <a className="rounded-xl bg-brand px-4 py-3 text-white" href={image.src} download={user.username + "-" + view + ".png"}
        onClick={() => track("download_avatar", { avatar_type: view })}>Download PNG</a>
      <button className="cursor-pointer rounded-xl border border-line px-4 py-3" onClick={async () => {
        try { await navigator.clipboard.writeText(image.url); setNotice("Image URL copied"); }
        catch { setNotice(image.url); }
      }}>Copy URL</button>
    </div>}
    <span role="status" className="block break-all text-sm text-brand">{notice}</span>
  </>;
}

export function AvatarPreview({ user, standalone = false }: { user: Player; standalone?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View>("headshot");
  const [open, setOpen] = useState(false);
  function select(next: View) {
    setView(next);
    track("avatar_preview", { avatar_type: next });
  }
  return <>
    <button type="button" className="cursor-pointer rounded-xl border border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-teal-50"
      onClick={() => { select("headshot"); setOpen(true); dialog.current?.showModal(); }}>View HD avatar</button>
    <dialog ref={dialog} onClose={() => setOpen(false)} aria-label="Avatar preview"
      className="fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,32rem)] rounded-3xl p-5 text-center text-foreground shadow-xl backdrop:bg-slate-950/50">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold">@{user.username}</h3>
        <button className="size-9 cursor-pointer rounded-full bg-slate-100 text-xl" aria-label="Close preview" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {(Object.keys(views) as View[]).map(key => <button key={key} aria-pressed={key === view}
          onClick={() => select(key)} className="cursor-pointer rounded-lg py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm">{views[key]}</button>)}
      </div>
      {open && <Preview key={view} view={view} user={user} />}
      {!standalone && <div className="mt-5 mb-2"><PlayerLink target="roblox-avatar-lookup" id={user.id}>Open avatar tool →</PlayerLink></div>}
    </dialog>
  </>;
}
