"use client";

import {useState,useSyncExternalStore} from "react";
import Image from "next/image";
import Link from "next/link";
import {cashText,detail,income,mutations,orchard,pets,ranking,thumbnail} from "@/lib/orchard";

const storageKey="usefulkit.orchard.pets.v1";
type Build={active:string[];size:number;count:number};
type Bag=Record<string,Build>;
const empty:Bag={};
let previous:string|null=null;
let cached=empty;
function read(){
  try{
    const text=localStorage.getItem(storageKey);
    if(text===previous)return cached;
    const parsed=JSON.parse(text||"{}");
    const clean:Bag={};
    for(const pet of pets){
      const row=parsed?.[pet.name];
      if(row&&Array.isArray(row.active)&&Number.isInteger(row.count)&&row.count>0&&row.count<=9999&&
        Number.isFinite(row.size)&&row.size>=1&&row.size<=1e9){
        clean[pet.name]={active:Object.keys(mutations).filter(k=>row.active.includes(k)),count:row.count,size:row.size};
      }
    }
    previous=text;
    cached=clean;
    return clean;
  }catch{return empty}
}
function watch(refresh:()=>void){
  window.addEventListener("storage",refresh);
  window.addEventListener(storageKey,refresh);
  return ()=>{
    window.removeEventListener("storage",refresh);
    window.removeEventListener(storageKey,refresh);
  };
}
function useBag(){return useSyncExternalStore(watch,read,()=>empty)}
function save(name:string,row?:Build){
  const bag={...read()};
  if(row)bag[name]=row;
  else delete bag[name];
  try{
    localStorage.setItem(storageKey,JSON.stringify(bag));
    window.dispatchEvent(new Event(storageKey));
  }catch{alert("Could not save. Check available browser storage.")}
}
const action="rounded-lg border border-emerald-800 bg-white px-3 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-50";
export function AddPet({name}:{name:string}){
  const owned=useBag()[name];
  return owned?<Link className={action} href={orchard+"/my-pets"}>✓ My Pets</Link>:
    <button className={action} onClick={()=>save(name,{size:1,count:1,active:[]})}>+ Add to My Pets</button>;
}
function Editor({name,row}:{name:string;row:Build}){
  return <div className="mt-4 space-y-3">
    <div className="flex flex-wrap gap-3">
      {(["count","size"] as const).map(k=><label key={k} className="text-sm">
        {k==="count"?"Copies":"Size ×"} <input className="w-24 rounded-lg border border-line p-2" key={row[k]} defaultValue={row[k]}
          min={1} max={k==="count"?9999:1e9} step={k==="count"?1:"any"} type="number"
          onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur()}}
          onBlur={e=>{
            const input=e.currentTarget;
            if(!input.value||!input.checkValidity())input.value=String(row[k]);
            else save(name,{...row,[k]:input.valueAsNumber});
          }}/>
      </label>)}
    </div>
    <div className="flex flex-wrap gap-2">{Object.keys(mutations).map(k=>
      <button key={k} aria-pressed={row.active.includes(k)} className="rounded-lg border border-line px-2 py-1 text-sm aria-pressed:bg-emerald-800 aria-pressed:text-white"
        onClick={()=>save(name,{...read()[name],active:row.active.includes(k)?row.active.filter(v=>v!==k):[...row.active,k]})}>{k}</button>)}</div>
    <button className="text-sm text-red-800 underline" onClick={()=>{if(confirm("Remove all copies of "+name+"?"))save(name)}}>Remove from My Pets</button>
  </div>;
}

export function Collection(){
  const bag=useBag();
  const [filter,setFilter]=useState("All");
  const [query,search]=useState("");
  const owned=Object.keys(bag).length;
  const total=pets.reduce((sum,p)=>{
    const row=bag[p.name];
    return sum+(row?income(p.cash,row.active,row.size)*row.count:0);
  },0);
  const rows=ranking.filter(p=>(filter==="All"||(filter==="Owned"?bag[p.name]:!bag[p.name]))&&
    (p.name+" "+p.tier).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <section className="rounded-2xl bg-emerald-950 p-5 text-white">
      <h2 className="font-bold text-lime-200">{owned} / {pets.length} species collected</h2>
      <progress aria-label="Species collected" className="my-3 h-2 w-full accent-lime-300" value={owned} max={pets.length}/>
      <div className="grid gap-3 sm:grid-cols-3" aria-live="polite">{[1,60,3600].map((n,i)=>
        <div key={n} className="min-w-0 text-sm">{["Per second","Per minute","Per hour"][i]}
          <strong className="block break-all text-xl">{cashText(total*n)}</strong></div>)}</div>
      <p className="mt-3 text-sm">All saved copies combined, before slot limits and passes. Copies share one build per species. Stored in this browser only.</p>
    </section>
    <div className="my-4 flex flex-wrap gap-2">
      {["All","Owned","Missing"].map(f=><button key={f} className={action+" aria-pressed:bg-emerald-800 aria-pressed:text-white"} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}
      <input type="search" aria-label="Find pets" className="min-w-0 rounded-lg border border-line bg-white p-2" placeholder="Pet or rarity" value={query} onChange={e=>search(e.target.value)}/>
    </div>
    {!rows.length&&<p>No matching pets. Try All or clear the search.</p>}
    <div className="grid items-start gap-3 lg:grid-cols-2">{rows.map(p=>{
      const row=bag[p.name];
      return <article key={p.name} className="rounded-2xl border border-line bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Image unoptimized alt="" width={56} height={56} className="rounded-xl" src={thumbnail(p.name)}/>
          <div className="min-w-0 grow"><Link prefetch={false} className="font-bold hover:underline" href={detail(p)}>{p.name}</Link>
            <p className="break-all text-sm">{cashText(row?income(p.cash,row.active,row.size)*row.count:p.cash)}/s {row?"combined":"base"}</p></div>
          {!row&&<AddPet name={p.name}/>}
        </div>
        {row&&<Editor name={p.name} row={row}/>}
      </article>;
    })}</div>
  </>;
}
