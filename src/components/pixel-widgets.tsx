"use client";

import {Collect} from "./pixel-collection";
import Image from "next/image";
import {useState} from "react";
import Link from "next/link";
import {profiles, frames, codes, estimate, heroes, pulls} from "@/lib/anime-pixel";

const field="mt-2 w-full rounded-xl border border-line bg-white p-3 text-base text-foreground";
const fmt=(n:number)=>n.toLocaleString("en-US");

export function Calculator(){
  const [p,setP]=useState("0");
  const [g,setG]=useState("0");
  const valid=/^\d{1,4}$/.test(p)&&+p<=5000&&/^\d{1,12}$/.test(g);
  return <>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="font-semibold">Current pity · out of 5,000<input className={field} inputMode="numeric" value={p} onChange={e=>setP(e.target.value)}/></label>
      <label className="font-semibold">Gems on hand<input className={field} inputMode="numeric" value={g} onChange={e=>setG(e.target.value)}/></label>
    </div>
    {!valid ? <p role="alert">Enter whole numbers. Pity must be between 0 and 5,000.</p> :
    <div aria-live="polite">
      <div className="my-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand" style={{width:+p/50+"%"}}/></div>
      <div className="grid gap-4 md:grid-cols-3">{pulls.map(([name,points])=>{
        const {count,cost,short}=estimate(+p,+g,points);
        return <article key={name} className="rounded-2xl border border-line bg-slate-50 p-5">
          <h2 className="font-bold">{name} · +{points} pity</h2>
          <p className="text-sm text-muted">{fmt(points*100)} gems per pull</p>
          <p className="my-4 text-2xl font-bold">{fmt(count)} {count===1?"pull":"pulls"}</p>
          <p>{fmt(cost)} gems total</p>
          <p className="mt-2 font-semibold text-brand">{short?fmt(short)+" more gems needed":"Covered by your balance"}</p>
        </article>;
      })}</div>
    </div>}
    <h2 className="mt-7 text-lg font-bold">Why the totals differ</h2>
    <p>Each point costs 100 gems, but a summon uses a whole pull. At 4,980 pity, Normal needs 20 pulls (2,000 gems), Gold needs 2 (3,000) and Diamond needs 1 (7,500). Switch to Normal near the end to avoid overshooting.</p>
    <p className="mt-3 text-sm text-muted">This estimates the cost to reach the shared Mythic threshold without an early reset. An earlier Mythic resets pity. No specific hero, Secret or Divine is guaranteed. Paid summons and temporary bonuses are excluded.</p>
  </>;
}

export function Rewards(){
  const [level,setLevel]=useState("");
  const [copied,setCopied]=useState("");
  return <>
    <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">Community reports · December 18, 2026. These six codes have not been independently redeemed by UsefulKit. Check the developer’s social links for changes.</p>
    <label className="mt-5 block max-w-xs font-semibold">Your level (optional)<input type="number" min="0" className={field} placeholder="Show all levels" value={level} onChange={e=>setLevel(e.target.value)}/></label>
    {codes.map(([code,min,gems,ore,tokens])=><article key={code} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
      <div><h2 className="font-mono text-lg font-bold">{code}</h2>
      <p className="text-sm text-muted">Level {min}+ · {fmt(gems)} gems{ore?", "+fmt(ore)+" ore":""}, {fmt(tokens)} crest tokens</p></div>
      {level && +level<min?<span className="text-sm">Requires level {min}</span>:<button className="cursor-pointer rounded-xl bg-brand px-4 py-2 font-semibold text-white" onClick={async()=>{try{await navigator.clipboard.writeText(code); setCopied(code);}catch{setCopied("error");}}}>{copied===code?"Copied ✓":"Copy code"}</button>}
    </article>)}
    {copied==="error"&&<p role="alert">Select and copy the code manually.</p>}
    <h2 className="mt-6 text-lg font-bold">How to redeem</h2>
    <p>Open More on the left in the game, choose Codes in Rewards, paste the code and claim. If it fails, check your level, spelling and whether you already claimed it.</p>
  </>;
}

const modes=["Balanced","Front line","Legendary Story"];
type Hero = typeof heroes[number];

export function Roster({ranked,gallery}:{ranked:boolean;gallery:boolean}){
  const [filter,setFilter]=useState(ranked?modes[0]:"All");
  const [rarity,setRarity]=useState("");
  const [query,setQuery]=useState("");
  const options=ranked?modes:["All",...new Set(heroes.map(h=>h.role))];
  const selected=heroes.filter(h=>ranked? h.note && (filter!==modes[2]||h.rarity==="Legendary"):
    (!rarity||h.rarity===rarity)&&(filter==="All"||filter===h.role)&&
    [h.name,h.rarity,h.element,h.form].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  function tier(h:Hero){
    if(filter===modes[1]) return h.role==="Tank"?"S":h.role==="Fighter"?"A":"B";
    if(filter===modes[2]) return h.role==="Healer"?"S":"A";
    return ["Soul King","Phantom Knight","Silver Princess"].includes(h.name)?"S":
      ["Pure-White Devil","Golden Gangstar","Stone World Scientist","Number One Hero","Wind Spirit Mage"].includes(h.name)?"A":"B";
  }
  return <>
    {!ranked&&<>
      <input type="search" aria-label="Find a hero" placeholder="Hero, awakened form or element" className={field+" mb-4"} value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="mb-3 flex flex-wrap gap-2">{Object.entries(frames).map(([label,color])=>
        <button key={label} aria-pressed={rarity===label} onClick={()=>setRarity(rarity===label?"":label)}
          style={{borderColor:color}} className="rounded-lg border-2 px-3 py-1 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white">{label}</button>)}</div>
    </>}
    <div className="flex flex-wrap gap-2">{options.map(o=><button key={o} aria-pressed={filter===o} className="rounded-full border border-line px-4 py-2 text-sm font-semibold aria-pressed:bg-brand aria-pressed:text-white" onClick={()=>setFilter(o)}>{o}</button>)}</div>
    {ranked?<p className="mt-4 text-sm text-muted">Ranks reflect slot priority for these picks. Balanced favors protection, energy and healing. Front line prioritizes tanks, while Legendary Story focuses on back-line support.</p>:
      <p className="mt-4 text-sm" role="status">{selected.length} of {heroes.length} heroes
        <button className="ml-4 underline" onClick={()=>{setFilter("All");setQuery("");setRarity("")}}>Reset filters</button></p>}
    {(ranked?["S","A","B"]:[""]).map(t=>{
      const rows=selected.filter(h=>!ranked||tier(h)===t);
      return rows.length?<section key={t} className="mt-6">
        {t&&<h2 className="mb-3 font-bold text-brand">{t} tier</h2>}
        <div className={gallery?"grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5":"grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
          {rows.map(({name,id,rarity,role,element,note,hp,atk})=>
            <article key={id} id={id} style={{borderColor:frames[rarity]}}
              className="group flex flex-col scroll-mt-24 rounded-2xl border-[3px] bg-slate-50 p-3 hover:shadow-lg target:ring-2 target:ring-brand">
              <Link className="mb-3 block grow" href={profiles+id} prefetch={false}>
              <Image unoptimized src={"/roblox/anime-pixel-legends/"+id+".webp"} alt={name+" pixel art"} width={180} height={190}
                className={gallery?"mx-auto mb-3 rounded-lg":"float-right mb-2 ml-2 w-16 rounded-lg"}/>
              <span className="block text-xs font-bold uppercase tracking-wide text-brand">{rarity}</span>
              <strong className="my-1 block group-hover:underline">{name}</strong>
              <span className="block text-sm text-muted">{element} · {role}</span>
              {!gallery&&<p className="mt-3 text-sm">{note||("HP "+hp+" · ATK "+atk)}</p>}
              </Link>
              <Collect id={id}/>
            </article>)}
        </div>
      </section>:null;
    })}
  </>;
}
