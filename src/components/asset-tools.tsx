"use client";

import Image from "next/image";

import { useRef, useState } from "react";
import { calculate, extractId } from "@/lib/asset-tools";
import { PlayerLink, usePlayerTransfer } from "./player-transfer";
import { track } from "@/lib/player-events";

const input = "min-w-0 w-full rounded-xl border border-line bg-white px-4 py-3 text-base focus:outline-brand";
const button = "cursor-pointer rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-strong disabled:opacity-60";
const panel = "mt-6 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8";

function Copy({ text, label }: {text:string; label:string}) {
  const [feedback,set] = useState("");
  return <button type="button" className="cursor-pointer rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-brand hover:border-brand"
    onClick={async () => {
      try { await navigator.clipboard.writeText(text); set("Copied ✓"); }
      catch { set("Select the value to copy"); }
      setTimeout(() => set(""),1800);
    }}>{feedback || label}</button>;
}

function Tax() {
  const [amount,setAmount] = useState("1000");
  const [rate,setRate] = useState("30");
  const [reverse,setReverse] = useState(false);
  const result = calculate(amount,rate,reverse);
  return <section className={panel + " grid gap-6 md:grid-cols-2"}>
    <div>
      <div className="mb-5 flex gap-1 rounded-xl bg-slate-100 p-1">
        {["Sale price","Target payout"].map((label,i) => <button key={label} aria-pressed={reverse === !!i}
          onClick={() => setReverse(!!i)} className="flex-1 cursor-pointer rounded-lg py-2 font-semibold aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm">{label}</button>)}
      </div>
      <label className="grid gap-2 text-sm font-semibold">{reverse ? "Robux you want to receive" : "Price in Robux"}
        <input inputMode="numeric" className={input} value={amount} onChange={e=>setAmount(e.target.value)} /></label>
      <label className="mt-4 grid gap-2 text-sm font-semibold">Fee (%)
        <input inputMode="decimal" className={input} value={rate} onChange={e=>setRate(e.target.value)} /></label>
      <p className="mt-3 text-sm text-muted">30% assumes you sell your own pass in your own experience. <a href="https://create.roblox.com/docs/monetize-experiences" className="text-brand underline">Roblox payout rules ↗</a></p>
    </div>
    <div aria-live="polite" className="rounded-2xl bg-teal-50 p-6">
      {result ? <>
        <h2 className="font-semibold text-teal-800">{reverse ? "Minimum sale price" : "Estimated payout"}</h2>
        <p className="my-4 break-words text-3xl font-bold tabular-nums">R$ {(reverse ? result.gross : result.net).toLocaleString("en-US")}</p>
        {[["Sale price",result.gross],["Fee",result.fee],["You receive",result.net]].map(([k,v])=>
          <p key={k} className="flex justify-between gap-2 border-t border-teal-100 py-2 text-sm">{k}<b>{v.toLocaleString("en-US")}</b></p>)}
        <Copy key={JSON.stringify(result)} text={String(reverse ? result.gross : result.net)} label="Copy result" />
      </> : "Use a positive whole amount (up to 10 digits) and a fee from 0 to 99.99%."}
    </div>
  </section>;
}

type Asset = {id:number;name:string;image?:string;description?:string;creator?:string;price?:number;kind?:string;decal?:boolean};

export function AssetTools({mode}:{mode:"tax"|"item"|"outfit"|"decal"}) {
  const [value,setValue] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [items,setItems] = useState<Asset[]>();
  const [owner,setOwner] = useState("");
  const active = useRef<AbortController | null>(null);
  const outfit = mode === "outfit";
  const id = extractId(value,outfit);
  const label = outfit ? "Username, user ID or profile URL" : mode === "item" ? "Asset ID or Roblox catalog URL" : "Keyword, decal ID or Creator Store URL";

  function reset(text:string) {
    active.current?.abort();
    setBusy(false); setError(""); setValue(text); setItems(undefined); setOwner("");
  }

  async function lookup(raw:string) {
    const q = raw.trim();
    reset(q);
    let key = extractId(q,outfit);
    const search = mode === "decal" && !key && !/[:/]/.test(q);
    if (!q || (key && (!Number.isSafeInteger(+key) || +key < 1)) ||
      (!key && !search && !(outfit && /^@?[\w]{1,20}$/.test(q)))) {
      setError("Check the input. Expected: " + label); return;
    }
    const request = new AbortController();
    active.current = request;
    const signal = AbortSignal.any([request.signal,AbortSignal.timeout(35000)]);
    setBusy(true);
    track("tool_search");
    const start = performance.now();
    try {
      if (outfit) {
        const user = await fetch("/api/roblox-user?" + (key ? "userId=" + key : "username=" + encodeURIComponent(q.replace(/^@/,""))),{signal});
        if (!user.ok) throw new Error(user.status === 404 ? "Player not found." : "Player details unavailable. Please retry.");
        const profile = (await user.json()).user;
        key = String(profile.id);
        if (!signal.aborted) setOwner("@" + profile.username);
      }
      const response = await fetch("/api/roblox-assets?" + new URLSearchParams({mode:search?"search":mode,q:key || q}),{signal});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (signal.aborted) return;
      setItems(data.items);
      track("tool_search_success",{response_time_ms:Math.round(performance.now()-start)});
    } catch(e) {
      if (request.signal.aborted) return;
      setError(signal.aborted ? "Lookup timed out. Please retry." : e instanceof Error ? e.message : "Lookup failed.");
      track("tool_search_failed",{error_type: signal.aborted?"timeout":"lookup_failed"});
    } finally { if (!request.signal.aborted) setBusy(false); }
  }

  usePlayerTransfer(key => { void lookup(key); });
  if (mode === "tax") return <Tax />;
  return <section className={panel}>
    <form onSubmit={e=>{e.preventDefault();void lookup(value);}} className="flex flex-col items-end gap-3 sm:flex-row">
      <label className="grid w-full min-w-0 gap-2 text-sm font-semibold">{label}
        <input className={input} value={value} maxLength={512} placeholder={outfit?"builderman":mode==="item"?"1029025":"e.g. clouds"} onChange={e=>reset(e.target.value)}/></label>
      <button disabled={busy} className={button}>{busy?"Loading…":"Search"}</button>
    </form>
    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
      <button className="cursor-pointer font-semibold text-brand underline" onClick={()=>lookup(outfit?"builderman":mode==="item"?"1029025":"clouds")}>Try {outfit?"builderman":mode==="item"?"1029025":"clouds"}</button>
      {value && <button className="cursor-pointer text-muted" onClick={()=>reset("")}>Reset</button>}
      {id && !outfit && +id > 0 && Number.isSafeInteger(+id) && <><span>Asset ID · {id}</span><Copy key={id} text={id} label="Copy ID"/></>}
    </div>
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {items && <h2 aria-live="polite" className="mt-6 text-xl font-bold">{owner} {items.length ? (outfit?"Wearing": "Results") + " · " + items.length : "No public items found"}</h2>}
    <div className={mode==="item"?"":"grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
      {items?.map(row=><article key={row.id} className="mt-4 rounded-2xl border border-line p-4">
        {row.image && <Image unoptimized width={420} height={420} src={row.image} alt={row.name} className="mx-auto aspect-square w-full max-w-56 rounded-xl bg-slate-50 object-contain"/>}
        <p className="mt-3 text-xs font-semibold uppercase text-brand">{row.kind}</p>
        <h3 className="break-words text-lg font-bold">{row.name}</h3>
        {row.creator && <p className="text-sm">By {row.creator}</p>}
        {mode==="item" && <p className="my-2 font-semibold">{row.price == null ? "No public sale price" : row.price === 0 ? "Free" : "R$ "+row.price}</p>}
        {row.description && <p className="mb-3 whitespace-pre-wrap break-words text-sm text-muted">{row.description}</p>}
        <div className="my-3 flex flex-wrap items-center gap-2 text-sm">{row.id} <Copy text={String(row.id)} label="Copy ID"/></div>
        {mode==="decal" && <Copy text={"rbxassetid://"+row.id} label="Copy asset URI"/>}
        {mode!=="item" && <div className="mt-4"><PlayerLink id={row.id} target="roblox-item-lookup">Item details →</PlayerLink></div>}
        <a className="mt-3 block text-sm text-brand underline" target="_blank" rel="noreferrer" href={(row.decal?"https://create.roblox.com/store/asset/":"https://www.roblox.com/catalog/")+row.id}>View on Roblox ↗</a>
      </article>)}
    </div>
  </section>;
}
