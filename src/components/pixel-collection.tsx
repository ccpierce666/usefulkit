"use client";

import {useEffect,useState,useSyncExternalStore} from "react";
import Link from "next/link";
import Image from "next/image";
import {heroes,profiles,base,frames} from "@/lib/anime-pixel";

const key="usefulkit.apl.collection.v1";
type Entry={level:number;stars:number;awake:boolean};
type Rotation={hero:string;next:string;end:number;start:number};
type Data={owned:Record<string,Entry>;log:Rotation[]};
const blank:Data={owned:{},log:[]};
let cached:string|null=null;
let snapshot=blank;
function read(){
  try{
    const raw=localStorage.getItem(key);
    if(raw!==cached){
      const data=raw?JSON.parse(raw):blank;
      if(!data?.owned||!Array.isArray(data.log))return blank;
      snapshot=data;
      cached=raw;
    }
    return snapshot;
  }catch{return blank}
}
function listen(refresh:()=>void){
  window.addEventListener("storage",refresh);
  window.addEventListener(key,refresh);
  return ()=>{
    window.removeEventListener("storage",refresh);
    window.removeEventListener(key,refresh);
  };
}
export function useCollection(){
  return useSyncExternalStore(listen,read,()=>blank);
}
function save(data:Data){
  try{
    localStorage.setItem(key,JSON.stringify(data));
    window.dispatchEvent(new Event(key));
  }catch{window.alert("Storage unavailable. Changes could not be saved.")}
}
function setEntry(id:string,value?:Entry){
  const data=read();
  const owned={...data.owned};
  if(value)owned[id]=value;
  else delete owned[id];
  save({...data,owned});
}
const button="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:border-brand";
const primary="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white";
export function Collect({id}:{id:string}){
  const entry=useCollection().owned[id];
  return <button className={entry?primary:button} aria-pressed={!!entry} onClick={()=>{
    if(entry&&(entry.awake||entry.level>1||entry.stars>0)&&!confirm("Remove this hero and saved progress?"))return;
    setEntry(id,entry?undefined:{level:1,stars:0,awake:false});
  }}>{entry?"✓ Owned":"+ My Roster"}</button>;
}
function Face({id}:{id:string}){
  const h=heroes.find(h=>h.id===id);
  if(!h)return null;
  return <Link href={profiles+id} prefetch={false} className="flex items-center gap-3">
    <Image unoptimized width={64} height={68} alt="" src={"/roblox/anime-pixel-legends/"+id+".webp"} style={{borderColor:frames[h.rarity]}} className="rounded-lg border-[3px]"/>
    <span><strong>{h.name}</strong><span className="block text-xs text-muted">{h.rarity} · {h.role}</span></span>
  </Link>;
}
export function Collection(){
  const {owned}=useCollection();
  const [mode,setMode]=useState("All");
  const [search,setSearch]=useState("");
  const total=heroes.filter(h=>owned[h.id]).length;
  const rows=heroes.filter(h=>(mode==="All"||(mode==="Owned"?owned[h.id]:!owned[h.id]))&&
    [h.name,h.rarity,h.element,h.role,h.form].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">{total} / {heroes.length} collected</h2>
      <Link className={primary} href={base+"/team-builder?owned=1"}>Build with my heroes →</Link>
    </div>
    <progress aria-label="Collection progress" value={total} max={heroes.length} className="my-4 w-full accent-teal-600"/>
    <p className="text-sm text-muted">Saved only in this browser. Set your own levels and stars. Removing site data clears your progress.</p>
    <div className="my-5 flex flex-wrap gap-2">
      {["All","Owned","Missing"].map(m=><button key={m} aria-pressed={mode===m} className={mode===m?primary:button} onClick={()=>setMode(m)}>{m}</button>)}
      <input className="min-w-0 grow rounded-lg border border-line p-2" type="search" aria-label="Search roster" placeholder="Hero, rarity, element or class" value={search} onChange={e=>setSearch(e.target.value)}/>
    </div>
    {!rows.length&&<p>No matching heroes. Try All or clear your search.</p>}
    <div className="grid gap-3 md:grid-cols-2">{rows.map(h=>{
      const e=owned[h.id];
      return <article key={h.id} className="rounded-xl border border-line bg-slate-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><Face id={h.id}/><Collect id={h.id}/></div>
        {e&&<div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          {(["level","stars"] as const).map(k=><label key={k} className="capitalize">{k} <input type="number" min={k==="level"?1:0} className="w-16 rounded border border-line bg-white p-1"
            key={e[k]} defaultValue={e[k]} onBlur={event=>{
              const n=event.target.valueAsNumber;
              const current=read().owned[h.id];
              if(current&&Number.isSafeInteger(n)&&n>=(k==="level"?1:0))setEntry(h.id,{...current,[k]:n});
              else event.target.value=String(e[k]);
            }} onKeyDown={event=>{if(event.key==="Enter")event.currentTarget.blur()}}/></label>)}
          {h.form!=="-"&&<label><input type="checkbox" checked={e.awake} onChange={event=>setEntry(h.id,{...read().owned[h.id],awake:event.target.checked})}/> Awakened</label>}
        </div>}
      </article>;
    })}</div>
  </>;
}

const mythics=heroes.filter(h=>h.rarity==="Mythic").sort((a,b)=>a.name.localeCompare(b.name));
export function Banners(){
  const {owned,log}=useCollection();
  const [now,tick]=useState(0);
  const [hero,pick]=useState("");
  const [next,preview]=useState("");
  const latest=log[0];
  useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[]);
  const active=latest&&now>0&&latest.end>now;
  const seconds=active?Math.ceil((latest.end-now)/1000):0;
  return <>
    <div className="rounded-2xl bg-[#17152e] p-5 text-white">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-200">Standard · personal timer</p>
      <h2 className="my-3 text-3xl font-bold tabular-nums">{active?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):latest?(now?"Rotation ended · sync again":"Checking timer…"):"No rotation logged"}</h2>
      <p className="text-sm text-violet-200">Manual records from this browser. Check the in-game countdown before spending gems.</p>
      {active&&<div className="mt-4 grid gap-3 sm:grid-cols-2">{[latest.hero,latest.next].map((id,i)=>id&&
        <div key={id} className="rounded-xl bg-white p-4 text-slate-900">
          <p className="mb-2 text-sm font-bold text-brand">{i?"Next preview":"Featured"} · {owned[id]?"Owned":"Missing"}</p>
          <Face id={id}/><div className="mt-3"><Collect id={id}/></div>
        </div>)}</div>}
    </div>
    <form className="my-6 grid gap-4 sm:grid-cols-2" onSubmit={event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      const duration=Number(form.get("minutes"))*60+Number(form.get("seconds"));
      if(duration<1||duration>1200){alert("Enter between 00:01 and 20:00.");return}
      const start=Date.now();
      const data=read();
      save({...data,log:[{hero,next,start,end:start+duration*1000},...data.log].slice(0,30)});
      tick(start);
    }}>
      {[hero,next].map((value,i)=><label key={i} className="min-w-0 font-semibold">{i?"Next up (optional)":"Featured Mythic"}
        <select className="mt-2 w-full rounded-lg border border-line p-2" value={value} required={!i} onChange={e=>{
          if(i)preview(e.target.value);
          else{pick(e.target.value);if(next===e.target.value)preview("")}
        }}>
          <option value="">{i?"Unknown":"Choose hero"}</option>
          {mythics.map(h=><option key={h.id} value={h.id} disabled={!!i&&hero===h.id}>{h.name} / {h.form}</option>)}
        </select></label>)}
      <fieldset className="flex gap-2"><legend className="mb-2 font-semibold">Time remaining in game</legend>
        {["minutes","seconds"].map((k,i)=><label key={k}><input required type="number" name={k} min={0} max={i?59:20} defaultValue={i?0:20} className="w-16 rounded-lg border border-line p-2"/> {i?"sec":"min"}</label>)}
      </fieldset>
      <button className={primary+" self-end"}>Save rotation & start timer</button>
    </form>
    <Link className="mb-3 block font-bold text-brand" href={base+"/summon-simulator"}>Try the summon simulator →</Link>
    <Link href={base+"/pity-calculator"} className="font-semibold text-brand">Check summon costs in the pity calculator →</Link>
    <h3 className="mt-6 text-lg font-bold">Your last 30 observations</h3>
    {!log.length&&<p className="text-sm text-muted">Choose the featured hero and set the timer to start your history.</p>}
    {log.map((r,i)=><div key={r.start} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
      <Face id={r.hero}/>
      <span className="text-sm">{new Date(r.start).toLocaleString()} · {i===0&&active?"Tracking":r.end>now?"Replaced":"Ended"}</span>
    </div>)}
  </>;
}
