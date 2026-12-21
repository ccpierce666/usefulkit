"use client";

import {AddPet} from "./orchard-collection";
import Image from "next/image";
import Link from "next/link";
import {useState,useSyncExternalStore} from "react";
import {orchard,eggs,pets,detail,mutations,chance,sample} from "@/lib/orchard";

function Icon({name}:{name:string}){
  return <Image unoptimized width={88} height={88}
    src={"/roblox/orchard/"+name.toLowerCase().replaceAll(" ","-")+".webp"}
    alt={name+" in Chop a Tree and Grow an Egg"}
    className="size-[72px] shrink-0 rounded-xl shadow-sm sm:size-[88px]" />;
}

const field="w-full rounded-xl border border-line bg-white px-3 py-3 text-base text-slate-900";
const button="rounded-xl bg-emerald-800 px-4 py-3 font-bold text-white hover:bg-emerald-700";
const link="font-semibold text-brand hover:underline";
const fmt=(n:number)=>n.toLocaleString("en-US",{maximumFractionDigits:3});
const percent=(n:number)=>n>99.99999?">99.99999%":Number(n.toPrecision(6))+"%";
const href=(slug:string,value:string)=>orchard+"/"+slug+"?pick="+encodeURIComponent(value);

export function Directory({egg}:{egg:boolean}){
  const [q,search]=useState("");
  const [best,sort]=useState(false);
  const matches=(s:string)=>s.toLowerCase().includes(q.trim().toLowerCase());
  const rows=egg?eggs.flatMap((e,i)=>matches([e.name,e.zone,e.fruit,"Zone "+(i+1)].join(" "))?
    [<article key={e.name} className="rounded-2xl border border-line bg-white p-5">
      <Link prefetch={false} href={detail(e)} className="mb-3 flex items-center gap-4 hover:text-brand">
        <Icon name={e.name}/>
        <div>
      <p className="text-xs font-bold uppercase tracking-wider text-brand">Zone {i+1} · {e.zone}</p>
      <h2 className="my-2 text-xl font-bold">{e.name} →</h2>
        </div>
      </Link>
      <p className="text-sm">{e.fruit} · {e.time} · {e.xp} XP</p>
      <details className="my-3 text-sm"><summary className="cursor-pointer">Rarity odds</summary>
        {Object.entries(e.odds).map(([t,v])=><div className="mt-1 flex justify-between" key={t}>{t}<b>{v}%</b></div>)}
      </details>
      <Link prefetch={false} className={link} href={href("hatch-calculator",e.name)}>Calculate odds →</Link>
    </article>]:[]):
    pets.filter(p=>matches(p.name+" "+p.tier)).sort((a,b)=>best?b.cash-a.cash:a.cash-b.cash).map(p=>
      <article key={p.name} className="rounded-2xl border border-line bg-white p-4 hover:border-brand">
      <Link prefetch={false} href={detail(p)} className="flex items-center gap-4 hover:text-brand">
        <Icon name={p.name}/>
        <div className="min-w-0">
        <span className="text-xs font-bold uppercase tracking-wider text-brand">{p.tier}</span>
        <h2 className="my-1 text-xl font-bold">{p.name}</h2>
        <p className="break-words text-sm">${fmt(p.cash)}/s · Details →</p>
        </div>
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><AddPet name={p.name}/><Link prefetch={false} className={link} href={href("income-calculator",p.name)}>Calculate →</Link></div></article>);
  return <>
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <input type="search" className={field+" sm:max-w-sm"} aria-label="Search directory" placeholder={egg?"Egg, zone or fruit":"Pet name or rarity"} value={q} onChange={e=>search(e.target.value)}/>
      {!egg&&<label><input type="checkbox" checked={best} onChange={e=>sort(e.target.checked)}/> Highest income first</label>}
      <span role="status">{rows.length} results</span>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows}</div>
  </>;
}

function Income({initial,mutation}:{initial:string;mutation:string}){
  const [name,pick]=useState(initial);
  const pet=pets.find(p=>p.name===name)??pets[0];
  const [size,setSize]=useState("1");
  const [active,toggle]=useState<string[]>(Object.keys(mutations).filter(k=>k===mutation));
  const multiplier=Object.entries(mutations).reduce((m,[k,v])=>active.includes(k)?m*v:m,1);
  const cash=pet.cash*multiplier*Number(size);
  return <>
    <div className="grid items-center gap-4 md:grid-cols-2">
      <div className="flex items-center gap-3"><Icon name={pet.name}/>
      <label className="min-w-0 flex-1">Base pet<select className={field} value={pet.name} onChange={e=>pick(e.target.value)}>
        {pets.map(p=><option key={p.name} value={p.name}>{p.name} · ${fmt(p.cash)}/s</option>)}
      </select></label></div>
      <label>Size multiplier (1 = base)<input className={field} type="number" min="1" step="any" value={size} onChange={e=>setSize(e.target.value)}/></label>
    </div>
    <h2 className="my-4 font-bold">Mutations · ×{fmt(multiplier)}</h2>
    <div className="flex flex-wrap gap-2">{Object.entries(mutations).map(([k,v])=>
      <button key={k} aria-pressed={active.includes(k)} className="rounded-xl border border-line px-3 py-2 text-sm font-semibold aria-pressed:bg-emerald-800 aria-pressed:text-white"
        onClick={()=>toggle(active.includes(k)?active.filter(a=>a!==k):[...active,k])}>{k} ×{v}</button>)}</div>
    {Number(size)>=1&&Number.isFinite(cash*3600)?<div className="my-5 grid gap-2 sm:grid-cols-3" aria-live="polite">
      {[1,60,3600].map((n,i)=><div key={n} className="min-w-0 rounded-xl bg-emerald-50 p-4">{["Per second","Per minute","Per hour"][i]}
        <strong className="mt-2 block break-all text-xl text-emerald-900">${fmt(cash*n)}</strong></div>)}
    </div>:<p role="alert">Enter a finite multiplier of at least 1.</p>}
    <button className={link} onClick={()=>{toggle([]);setSize("1")}}>Reset multipliers</button>
    <p className="mt-3 text-sm text-muted">Base cash × selected mutations × size. Use combinations available in your game. Assumes uninterrupted online income without passes or event boosts.</p>
  </>;
}

function Hatch({initial,sim}:{initial:string;sim:boolean}){
  const [name,pick]=useState(initial);
  const egg=eggs.find(e=>e.name===name)??eggs[0];
  const [rarity,setTier]=useState("Mythic");
  const tier=egg.odds[rarity]?rarity:Object.keys(egg.odds)[0];
  const [n,setN]=useState("10");
  const [counts,setCounts]=useState<Record<string,number>>({});
  const total=Object.values(counts).reduce((a,b)=>a+b,0);
  const odds=chance(egg.odds[tier],Number(n));
  function run(amount:number){
    const next={...counts};
    for(let i=0;i<amount;i++){
      const t=sample(egg.odds);
      next[t]=(next[t]??0)+1;
    }
    setCounts(next);
  }
  return <>
    <div className="flex items-center gap-4"><Icon name={egg.name}/>
    <label className="min-w-0 flex-1">Egg<select className={field} value={egg.name} onChange={e=>{pick(e.target.value);setCounts({})}}>
      {eggs.map((e,i)=><option key={e.name} value={e.name}>Zone {i+1} · {e.name}</option>)}
    </select></label>
    </div>
    <p className="my-3 text-sm text-muted">{egg.zone} · {egg.fruit} · {egg.time} base hatch time</p>
    {sim?<><div className="flex flex-wrap gap-2">{[1,10,100].map(v=><button className={button} key={v} onClick={()=>run(v)}>Hatch ×{v}</button>)}
      <button className={link} onClick={()=>setCounts({})}>Reset</button></div>
      <h2 className="my-4 font-bold" aria-live="polite">{fmt(total)} virtual hatches</h2>
      {Object.entries(egg.odds).map(([t,p])=><div key={t} className="flex justify-between border-t border-line py-2"><span>{t} · {p}%</span><b>{counts[t]??0}</b></div>)}
      <p className="my-3 text-sm text-muted">Practice only. We normalize rounded odds to 100%. Changing eggs clears this run.</p></>:
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Exact rarity<select className={field} value={tier} onChange={e=>setTier(e.target.value)}>
            {Object.entries(egg.odds).map(([t,p])=><option key={t} value={t}>{t} · {p}%</option>)}
          </select></label>
          <label>Hatches<input type="number" min="1" className={field} value={n} onChange={e=>setN(e.target.value)}/></label>
        </div>
        {Number.isSafeInteger(+n)&&+n>0?<div className="my-5 rounded-2xl bg-emerald-950 p-5 text-white" aria-live="polite">
          <p>At least one {tier} in {fmt(+n)} hatches</p>
          <strong className="my-2 block text-4xl text-lime-200">{percent(odds.probability)}</strong>
          <p>90% chance at {fmt(odds.target)} hatches</p>
        </div>:<p role="alert">Enter a positive whole number.</p>}
        <p className="mb-4 text-sm text-muted">Uses 1 − (1 − p)ⁿ for independent hatches with fixed base rates. Results apply to the entire selected rarity. Luck boosts are excluded.</p>
      </>}
    <Link className={link} href={href(sim?"hatch-calculator":"hatch-simulator",egg.name)}>{sim?"Calculate odds":"Simulate hatches"} for {egg.name} →</Link>
  </>;
}

function subscribe(fn:()=>void){
  window.addEventListener("popstate",fn);
  return ()=>window.removeEventListener("popstate",fn);
}
export function Planner({slug}:{slug:string}){
  const query=useSyncExternalStore(subscribe,()=>location.search,()=>"");
  const params=new URLSearchParams(query);
  const initial=params.get("pick")??"";
  return <section className="rounded-2xl border border-line bg-white p-5 sm:p-8">
    {slug==="income-calculator"?<Income key={query} initial={initial} mutation={params.get("mutation")??""}/>:<Hatch key={slug+initial} initial={initial} sim={slug==="hatch-simulator"}/>}
  </section>;
}
