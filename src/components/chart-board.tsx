"use client";

import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
import {type Chart,compareDay} from "@/lib/roblox-chart-data";

const fmt=(n:number)=>n.toLocaleString("en-US");
const compact=(n:number|null)=>n===null?"—":n.toLocaleString("en-US",{notation:"compact",maximumFractionDigits:1});

const modes=["Most playing","Fastest growing","New entries","Top rated","Newest","Most visited","With guides"];
const field="min-w-0 rounded-xl border border-line bg-white px-3 py-3 text-sm";
const signed=(n:number)=>n>0?"+"+fmt(n):fmt(n);
export function ChartBoard({icons,chart}:{icons:number[];chart:Chart}){
  const genres=[...new Set(chart.games.map(g=>g.genre))].sort();
  const [q,search]=useState("");
  const [genre,filter]=useState("");
  const [mode,sort]=useState(modes[0]);
  const [day,choose]=useState(0);
  const prior=chart.history[day];
  const all=compareDay(chart,prior);
  const matching=all.filter(g=>(!genre||genre===g.genre)&&g.name.toLowerCase().includes(q.trim().toLowerCase()));
  const rows=mode===modes[1]?matching.filter(g=>(g.growth??0)>0).sort((a,b)=>b.growth!-a.growth!):
    mode===modes[2]?matching.filter(g=>prior&&g.move===null):
    mode===modes[3]?matching.filter(g=>g.rating!==null).sort((a,b)=>b.rating!-a.rating!):
    mode===modes[4]?matching.filter(g=>g.created).sort((a,b)=>b.created!.localeCompare(a.created!)):
    mode===modes[5]?matching.filter(g=>g.visits!==null).sort((a,b)=>b.visits!-a.visits!):
    mode===modes[6]?matching.filter(g=>g.guide):matching;
  return <section aria-label="Game rankings">
    <div className="my-5 flex flex-wrap gap-2">{modes.map(m=>
      <button key={m} aria-pressed={m===mode} onClick={()=>sort(m)}
        className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:border-brand aria-pressed:bg-brand aria-pressed:text-white">{m}</button>)}</div>
    <div className="flex flex-wrap gap-2">
      <input type="search" aria-label="Search games" placeholder="Find a Roblox game" value={q} onChange={e=>search(e.target.value)} className={field+" grow"}/>
      <select aria-label="Genre" className={field} value={genre} onChange={e=>filter(e.target.value)}>
        <option value="">All genres</option>{genres.map(g=><option key={g}>{g}</option>)}
      </select>
      {prior&&<select className={field} aria-label="Compare with" value={day} onChange={e=>choose(Number(e.target.value))}>
        {chart.history.map((h,i)=><option key={h.at} value={i}>vs {h.at.slice(0,16).replace("T"," ")} UTC</option>)}
      </select>}
      <button className="px-3 text-sm font-semibold text-brand" onClick={()=>{search("");filter("");sort(modes[0]);choose(0)}}>Reset</button>
    </div>
    <p role="status" className="my-4 text-sm text-muted">{rows.length} games · # shows global playing rank.
      {mode===modes[1]&&" Sorted by additional players since the selected snapshot."}
      {mode===modes[2]&&" Entries missing from the earlier snapshot can include returning games."}
      {mode===modes[4]&&" Sorted by creation date where available."}</p>
    {!rows.length&&<div className="rounded-2xl border border-line bg-white p-6">
      {!prior&&(mode===modes[1]||mode===modes[2])?"This is our first snapshot. Changes will appear after the next daily update.":
       mode===modes[4]&&!all.some(g=>g.created)?"Creation dates are unavailable for this snapshot.":"No matching games. Try resetting the filters."}
    </div>}
    <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-line bg-white">
      {rows.map(g=>{
        const lookup="/tools/roblox-game-lookup?universeId="+g.id;
        const href=g.guide?"/roblox/games/"+g.guide:lookup;
        return <li key={g.id} className="grid items-center gap-3 px-3 py-4 hover:bg-slate-50 sm:px-5 lg:grid-cols-[minmax(0,1fr)_25rem_7rem]">
          <div className="flex min-w-0 items-center gap-3">
            <span className="w-10 shrink-0 text-center">
              <strong className={"block rounded-lg py-1 tabular-nums "+(["bg-amber-200 text-amber-950","bg-slate-200 text-slate-800","bg-orange-200 text-orange-950"][g.rank-1]??"text-muted")}>#{g.rank}</strong>
              {prior&&<small className="font-bold">{g.move===null?"IN":g.move>0?"↑"+g.move:g.move<0?"↓"+(-g.move):"–"}</small>}
            </span>
            <Link prefetch={false} href={href} className="flex min-w-0 items-center gap-3 hover:text-brand">
              {icons.includes(g.id)?<Image unoptimized alt="" width={64} height={64} src={"/roblox/chart/"+g.id+".webp"} className="size-14 shrink-0 rounded-xl sm:size-16"/>:
                <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-xl bg-teal-100 text-xl font-bold">{Array.from(g.name)[0]}</span>}
              <div className="min-w-0"><h2 className="break-words font-bold">{g.name}</h2><p className="text-xs text-muted">{g.genre}{g.created&&" · Created "+g.created}</p></div>
            </Link>
          </div>
          <dl className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-1 text-sm tabular-nums">
            <div><dt className="text-xs text-muted">Playing</dt><dd className="font-bold text-teal-800">{fmt(g.players)}</dd>
            {g.growth!==null&&<dd className="text-xs">{signed(g.growth)}{g.percent!==null&&" ("+signed(Math.round(g.percent))+"%)"}</dd>}</div>
            <div><dt className="text-xs text-muted">Rating</dt><dd>{g.rating===null?"—":g.rating+"%"}</dd></div>
            <div><dt className="text-xs text-muted">Visits</dt><dd>{compact(g.visits)}</dd></div>
            <div><dt className="text-xs text-muted">Favorites</dt><dd>{compact(g.favorites)}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-3 text-sm lg:flex-col lg:gap-1 lg:text-right">
            {g.guide&&<Link prefetch={false} className="font-bold text-brand" href={href}>Guide →</Link>}
            <Link prefetch={false} className="text-muted hover:underline" href={lookup}>Game lookup</Link>
          </div>
        </li>;
      })}
    </ol>
  </section>;
}
