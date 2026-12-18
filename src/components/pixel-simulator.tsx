"use client";

import {useEffect,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {base,heroes,frames,profiles,pulls} from "@/lib/anime-pixel";
import {rates,tiers,pools,simulate} from "@/lib/pixel-summons";

const key="usefulkit.apl.simulator.v1";
const byId=new Map(heroes.map(h=>[h.id,h]));
const fmt=(n:number)=>n.toLocaleString("en-US");
const initial={
  mode:0,featured:"",pity:0,total:0,gems:0,counts:tiers.map(()=>0),
  last:[] as ReturnType<typeof simulate>["results"],
};
function restore(){
  try{
    const s=JSON.parse(localStorage.getItem(key)||"null");
    if(s&&typeof s.featured==="string"&&(!s.featured||pools[2].some(h=>h.id===s.featured))&&Number.isInteger(s.mode)&&pulls[s.mode]&&Number.isInteger(s.pity)&&s.pity>=0&&s.pity<5000&&
       Array.isArray(s.counts)&&s.counts.length===tiers.length&&s.counts.every(Number.isSafeInteger)&&
       Number.isSafeInteger(s.total)&&Number.isSafeInteger(s.gems)&&Array.isArray(s.last)&&s.last.length<=50&&
       s.last.every((v:{id:string})=>byId.has(v.id)))return s as typeof initial;
  }catch{}
  return initial;
}
export function Simulator(){
  const [state,setState]=useState(initial);
  const [ready,setReady]=useState(false);
  const [warning,setWarning]=useState(false);
  useEffect(()=>{
    const timer=setTimeout(()=>{setState(restore());setReady(true)},0);
    return ()=>clearTimeout(timer);
  },[]);
  function update(next:typeof initial){
    setState(next);
    try{localStorage.setItem(key,JSON.stringify(next));setWarning(false)}
    catch{setWarning(true)}
  }
  const {mode,pity,featured,total,gems,counts,last}=state;
  const step=pulls[mode][1];
  function draw(n:number){
    const batch=simulate(mode,n,pity,featured);
    const tally=[...counts];
    for(const v of batch.results)tally[tiers.indexOf(byId.get(v.id)!.rarity)]++;
    update({...state,pity:batch.pity,last:batch.results,total:total+n,gems:gems+batch.cost,counts:tally});
  }
  return <>
    <fieldset disabled={!ready} className="rounded-2xl bg-[#17152e] p-4 text-white sm:p-6">
      <div className="grid grid-cols-3 gap-2">{pulls.map(([name,value],i)=>
        <button key={name} aria-pressed={i===mode} onClick={()=>update({...state,mode:i})}
          className="rounded-xl border border-white/20 py-3 text-sm font-bold aria-pressed:border-teal-300 aria-pressed:bg-teal-300/15 aria-pressed:text-teal-200">
          {name}<small className="block">+{value} pity</small></button>)}</div>
      <div className="my-5 flex flex-wrap items-center gap-4">
        {featured&&byId.has(featured)&&<Image unoptimized width={72} height={76} className="rounded-xl border-2 border-red-400" src={"/roblox/anime-pixel-legends/"+featured+".webp"} alt=""/>}
        <label className="min-w-0 flex-1 text-sm">Mythic simulation pool
          <select className="mt-2 w-full rounded-lg bg-white p-2 text-slate-950" value={featured} onChange={e=>update({...state,featured:e.target.value})}>
            <option value="">All Mythics · equal odds</option>
            {pools[2].map(h=><option key={h.id} value={h.id}>{h.name} only</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-sm"><strong>Mythic pity · {fmt(pity)} / 5,000</strong><span>{fmt(Math.ceil((5000-pity)/step))} pulls to guarantee</span></div>
      <div className="mb-5 mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-teal-300" style={{width:pity/50+"%"}}/></div>
      <div className="grid grid-cols-3 gap-2">{[1,10,50].map(n=>
        <button key={n} onClick={()=>draw(n)} className="rounded-xl bg-amber-300 py-3 font-bold text-slate-950 hover:bg-amber-200">
          ×{n}<small className="block text-xs">{fmt(n*step*100)} gems</small></button>)}</div>
      <p className="mt-3 text-xs text-violet-200">Practice only. No real gems, rewards or changes to My Roster.</p>
    </fieldset>
    {warning&&<p role="alert">Storage unavailable. This change may be lost on reload.</p>}
    <div className="my-5 flex flex-wrap items-center justify-between gap-2">
      <p aria-live="polite" className="font-bold">{fmt(total)} pulls · {fmt(gems)} simulated gems · {counts[2]} Mythics</p>
      <button className="text-sm underline" disabled={!ready} onClick={()=>{if(!total||confirm("Reset all simulated pulls, settings and pity?"))update(initial)}}>Reset simulation</button>
    </div>
    {!!last.length&&<section>
      <h2 className="mb-3 font-bold">Last {last.length===1?"pull":last.length+" pulls"}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{last.map((v,i)=>{
        const h=byId.get(v.id)!;
        return <Link key={i} prefetch={false} href={profiles+h.id} className="rounded-xl border-[3px] bg-slate-50 p-2 text-center" style={{borderColor:frames[h.rarity]}}>
          <Image unoptimized width={90} height={95} className="mx-auto rounded-lg" src={"/roblox/anime-pixel-legends/"+h.id+".webp"} alt=""/>
          <strong className="mt-2 block text-sm">{h.name}</strong><span className="text-xs">{h.rarity}{v.guaranteed?" · Pity":""}</span>
        </Link>
      })}</div>
    </section>}
    <table className="my-5 w-full text-right text-sm">
      <thead><tr><th className="text-left">Rarity</th><th>{pulls[mode][0]} odds</th><th>All pulls</th></tr></thead>
      <tbody>{tiers.map((t,i)=><tr key={t} className="border-t border-line"><th className="py-2 text-left">{t}</th><td>{rates[mode][i]/10000}%</td><td>{fmt(counts[i])}</td></tr>)}</tbody>
    </table>
    <p className="text-sm leading-6 text-muted">Estimated base rates. Rare takes the remaining probability after rounding. Heroes within a rarity have equal odds unless you choose a single Mythic. That choice only changes which Mythic appears. At 5,000 points the simulator forces a Mythic. Any Mythic resets shared pity. Limited events and extra luck are excluded. Totals and the latest batch stay in this browser.</p>
    <Link className="mt-4 inline-block font-bold text-brand" href={base+"/pity-calculator"}>Open pity calculator →</Link>
  </>;
}
