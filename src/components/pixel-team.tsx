"use client";

import {useSearchParams} from "next/navigation";
import {useCollection} from "./pixel-collection";
import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
import {base,frames,heroes,profiles} from "@/lib/anime-pixel";

const teams = [
  {name:"Starter Story", ids:["shield-hero","orange-ninja","white-wolf","silver-princess"],
    tip:"An all-Legendary lineup. Shield Hero takes a defensive slot, leaving two attackers and a healer. If the front collapses, try a second tank in the next preset."},
  {name:"Wave push", ids:["phantom-knight","pure-white-devil","wind-spirit-mage","golden-gangstar"],
    tip:"Two tanks buy time for your ranged attacker. If both tanks finish healthy but waves time out, switch to the more aggressive boss setup."},
  {name:"Boss & raid", ids:["pure-white-devil","crimson-lioness","soul-king","stone-world-scientist"],
    tip:"A damage-focused lineup with support instead of a healer. Try it when the timer is your main obstacle. For longer fights with heavy incoming damage, use Sustain."},
  {name:"Sustain", ids:["phantom-knight","number-one-hero","soul-king","silver-princess"],
    tip:"A healer and a tank cover longer fights while the fighter and ranged attacker keep pressure on enemies. Test one change at a time with gear held constant."},
];
const slots=["Front left","Front right","Back left","Back right"];
const roster=new Map(heroes.map(h=>[h.id,h]));

export function BestTeam(){
  const [index,setIndex]=useState(0);
  const [ids,setIds]=useState(teams[0].ids);
  const team=teams[index];
  function choose(next:number){
    setIndex(next);
    setIds(teams[next].ids);
  }
  return <>
    <div className="flex flex-wrap gap-2">{teams.map((t,i)=>
      <button key={t.name} aria-pressed={index===i} onClick={()=>choose(i)}
        className="rounded-xl border border-line px-4 py-2 text-sm font-semibold aria-pressed:bg-brand aria-pressed:text-white">{t.name}</button>)}</div>
    <div className="my-5 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">{team.name} lineup</h2>
      <button className="text-sm font-semibold text-brand underline" onClick={()=>choose(index)}>Reset lineup</button>
    </div>
    <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#17152e] p-2 text-white sm:gap-4 sm:p-5">
      {ids.map((id,i)=>{
        const hero=roster.get(id)!;
        return <div key={i} className="min-w-0 rounded-xl bg-white/5 p-2 text-center sm:p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-teal-200">{slots[i]}</p>
          <Link href={profiles+id} className="text-sm font-bold hover:underline sm:text-base">
            <Image unoptimized src={"/roblox/anime-pixel-legends/"+id+".webp"} width={108} height={114} alt=""
              className="mx-auto mb-2 rounded-xl border-4" style={{borderColor:frames[hero.rarity]}}/>
            {hero.name} →
          </Link>
          <p className="my-2 text-xs text-violet-200">{hero.role} · {hero.element}</p>
          <select aria-label={slots[i]+" "+hero.role} value={id}
            onChange={e=>setIds(ids.map((v,j)=>i===j?e.target.value:v))}
            className="w-full max-w-64 rounded-lg bg-white p-2 text-sm text-slate-900">
            {heroes.filter(h=>h.role===hero.role).map(h=>
              <option key={h.id} value={h.id} disabled={h.id!==id&&ids.includes(h.id)}>{h.name}</option>)}
          </select>
          {id!==team.ids[i]&&<Link className="mt-2 block text-xs text-teal-200 underline" href={base+"/compare?left="+team.ids[i]+"&right="+id}>Compare with original</Link>}
        </div>;
      })}
    </div>
    <Link className="mt-4 inline-block rounded-lg bg-brand px-4 py-3 font-bold text-white" href={base+"/team-builder?team="+ids.join(",")}>Customize in Team Builder →</Link>
    <h3 className="mt-5 font-bold">Why we picked the original four</h3>
    <p className="mt-2 leading-7">{team.tip}</p>
    <p className="mt-3 text-sm text-muted">UsefulKit recommendations. Swap heroes within their class using the menus. Changing presets resets your substitutions.</p>
  </>;
}

const empty = ["","","",""];
const storageKey = "usefulkit.apl.team.v1";
const control = "rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:border-brand";

function parseTeam(value:string|null){
  const ids=value?.split(",");
  if(ids?.length!==4 || ids.some(id=>id&&!roster.has(id))) return null;
  const filled=ids.filter(Boolean);
  return new Set(filled).size===filled.length ? ids : null;
}

export function TeamBuilder(){
  const params=useSearchParams();
  const initial=params.get("team");
  return <Board key={String(initial)+params.get("owned")} mine={params.get("owned")==="1"} initial={initial}/>;
}

function Board({initial,mine}:{initial:string|null;mine:boolean}){
  const parsed=parseTeam(initial);
  const [ids,setIds]=useState(parsed??empty);
  const [slot,setSlot]=useState(Math.max(0,ids.indexOf("")));
  const {owned}=useCollection();
  const [only,setOnly]=useState(mine);
  const [query,setQuery]=useState("");
  const [role,setRole]=useState("");
  const [message,setMessage]=useState(initial&&!parsed?"Invalid lineup. Start with an empty team.":"");
  const [manual,setManual]=useState("");
  const members=ids.map(id=>roster.get(id));
  const roles=members.map(h=>h?.role);
  const count=ids.filter(Boolean).length;
  const options=heroes.filter(h=>(!only||owned[h.id])&&(!role||role===h.role)&&
    [h.name,h.element,h.rarity,h.form].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  function update(next:string[]){
    setIds(next);
    setManual("");
    setMessage("");
    const vacant=next.indexOf("");
    setSlot(vacant<0?slot:vacant);
  }
  function place(id:string){
    const next=[...ids];
    const from=id?ids.indexOf(id):-1;
    if(from===slot)return;
    if(from>=0)next[from]=ids[slot];
    next[slot]=id;
    update(next);
    if(!id||from>=0)setSlot(slot);
    if(id){setQuery("");setRole("")}
  }
  function local(save:boolean){
    try{
      if(save){
        localStorage.setItem(storageKey,ids.join(","));
        setMessage("Saved on this browser. Saving again replaces this lineup.");
      }else{
        const saved=parseTeam(localStorage.getItem(storageKey));
        if(saved)update(saved);
        setMessage(saved?"Saved lineup restored.":"No saved lineup found.");
      }
    }catch{setMessage("Browser storage unavailable. Use a share link instead.")}
  }
  async function share(){
    const url=new URL(base+"/team-builder",window.location.origin);
    url.searchParams.set("team",ids.join(","));
    try{
      await navigator.clipboard.writeText(url.href);
      setMessage("Lineup link copied.");
    }catch{setManual(url.href);setMessage("Copy the link below.")}
  }
  return <>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <h2 className="mr-auto text-xl font-bold">Your team · {count}/4</h2>
      <button className={control} onClick={()=>local(false)}>Load saved</button>
      <button className={control} onClick={()=>update(empty)}>Clear</button>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#17152e] p-3 text-white">
          {slots.map((position,i)=>{
            const h=members[i];
            return <button key={position} aria-pressed={slot===i} onClick={()=>setSlot(i)}
              className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-transparent bg-white/5 p-2 text-sm aria-pressed:border-teal-300 aria-pressed:bg-teal-300/10">
              <span className="text-xs font-bold uppercase tracking-wide text-teal-200">{position}</span>
              {h?<><Image unoptimized width={76} height={80} alt="" style={{borderColor:frames[h.rarity]}} className="rounded-xl border-[3px]" src={"/roblox/anime-pixel-legends/"+h.id+".webp"}/>
                <strong>{h.name}</strong><span className="text-xs text-violet-200">{h.role} · {h.element}</span></>:
                <span className="rounded-xl border border-dashed border-white/40 p-4 text-xl">+</span>}
            </button>
          })}
        </div>
        <div className="my-3 flex flex-wrap gap-2">
          <button className={control+" disabled:opacity-40"} disabled={!ids[slot]} onClick={()=>place("")}>Remove selected</button>
          <button className={control+" disabled:opacity-40"} disabled={!count} onClick={()=>local(true)}>Save team</button>
          <button className="rounded-lg bg-brand px-3 py-2 text-sm font-bold text-white disabled:opacity-40" disabled={!count} onClick={share}>Copy link</button>
        </div>
        <p role="status" className="text-sm text-brand">{message}</p>
        {manual&&<input aria-label="Share link" className="w-full border p-2" readOnly value={manual} onFocus={e=>e.target.select()}/>}
        <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
          <h3 className="font-bold">Lineup tips</h3>
          {!count&&<p>Select a position, then pick a hero. Pick a hero already on the board to swap positions.</p>}
          {count>0&&!roles.slice(0,2).some(r=>r==="Tank"||r==="Fighter")&&<p>Try a Tank or Fighter in the front row.</p>}
          {count>0&&!roles.includes("Healer")&&<p>No healer yet. Consider one if longer fights wear your team down.</p>}
          {count>0&&!roles.includes("Ranged")&&!roles.includes("Fighter")&&<p>Add a damage dealer if waves time out.</p>}
          {count>0&&<p>{new Set(roles.filter(Boolean)).size} classes · {new Set(members.map(h=>h?.element).filter(Boolean)).size} elements</p>}
        </div>
      </div>
      <div className="min-w-0">
        <h3 className="font-bold">Choose for {slots[slot].toLowerCase()}</h3>
        <div className="my-3 flex gap-2">
          <input type="search" aria-label="Find hero" placeholder="Name, rarity or element" value={query} onChange={e=>setQuery(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line p-2"/>
          <select className={control} aria-label="Class" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="">All classes</option>
            {[...new Set(heroes.map(h=>h.role))].map(r=><option key={r}>{r}</option>)}
          </select>
        </div>
        <label className="mb-3 block text-sm"><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> Only show owned heroes · {Object.keys(owned).length}</label>
        <div key={role+":"+query} className="grid max-h-[460px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
          {options.map(h=><button key={h.id} onClick={()=>place(h.id)} disabled={ids[slot]===h.id}
            className="rounded-xl border border-line p-1 text-xs hover:bg-teal-50 disabled:bg-teal-100">
            <Image unoptimized width={72} height={76} alt="" style={{borderColor:frames[h.rarity]}} className="mx-auto mb-1 rounded-lg border-[3px]" src={"/roblox/anime-pixel-legends/"+h.id+".webp"}/>
            <strong>{h.name}</strong>
            <span className="block text-brand">{ids.includes(h.id)?(ids[slot]===h.id?"Selected":"Swap"):h.role}</span>
          </button>)}
          {!options.length&&<p className="col-span-full">No matches. Check filters or <Link className="underline" href={base+"/my-roster"}>add heroes</Link>.</p>}
        </div>
      </div>
    </div>
    <h3 className="mb-2 mt-6 font-bold">Start from a recommended team</h3>
    <div className="flex flex-wrap gap-2">{teams.map(t=><button key={t.name} className={control} onClick={()=>update(t.ids)}>{t.name}</button>)}</div>
    <p className="mt-3 text-sm text-muted">Presets replace the current board. Save one lineup per browser or copy a link for each version you want to keep.</p>
  </>;
}
