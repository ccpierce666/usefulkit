import {Simulator} from "./pixel-simulator";
import {Collection,Banners} from "./pixel-collection";
import Image from "next/image";
import {BestTeam,TeamBuilder} from "./pixel-team";
import {Suspense} from "react";
import {Compare} from "./pixel-compare";
import Link from "next/link";
import type {Metadata} from "next";
import {base,game,pages,play,heroes,profiles} from "@/lib/anime-pixel";
import {siteUrl} from "@/lib/site";
import {Calculator,Rewards,Roster} from "./pixel-widgets";

const path=(slug:string)=>base+(slug?"/"+slug:"");
export function metadataFor(slug:string):Metadata {
  const page=pages.find(p=>p.slug===slug);
  if(!page) return {};
  const title=game+" "+page.title;
  const url=siteUrl+path(slug);
  const images=[siteUrl+"/roblox/anime-pixel-legends/soul-king.webp"];
  return {title,description:page.intro,alternates:{canonical:url},
    openGraph:{images,title,url,description:page.intro,type:"website",siteName:"UsefulKit"},
    twitter:{images,title,description:page.intro,card:"summary"}};
}

async function Stats(){
  try {
    const dev=process.env.NODE_ENV==="development" && process.env.USE_DEPLOYED_PLAYER_LOOKUP==="1";
    const res=await fetch(dev?siteUrl+"/api/roblox-experience?mode=placeId&id=127888232241302":
      "https://games.roblox.com/v1/games?universeIds=10774764208",
      {next:{revalidate:300},signal:AbortSignal.timeout(5000)});
    if(!res.ok) throw new Error();
    const payload=await res.json();
    const data=dev?payload.experience:payload.data[0];
    if(data.rootPlaceId!==127888232241302) throw new Error();
    return <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/20 pt-5">
      {[["Playing",data.playing],["Visits",data.visits],["Favorites",data.favoritedCount]].map(([key,value])=>
        <div key={key}><dt className="text-xs text-teal-100">{key}</dt><dd className="text-xl font-bold tabular-nums">{value.toLocaleString("en-US")}</dd></div>)}
    </dl>;
  } catch {return <p className="mt-5 text-sm">Live stats unavailable · Check Roblox for the current player count.</p>;}
}

export function Hub({slug=""}:{slug?:string}){
  const current=pages.find(p=>p.slug===slug)!;
  const trail=[["Games","/roblox/games"],[game,base],...(slug?[[current.label,path(slug)]]:[])];
  const schema={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:trail.map(([name,url],i)=>({"@type":"ListItem",name,item:siteUrl+url,position:i+1}))};
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
    <nav className="mb-5 flex flex-wrap gap-3 text-sm text-muted" aria-label="Breadcrumb">{trail.map(([n,url],i)=><Link key={url} href={url}>{i?" / ":""}{n}</Link>)}</nav>
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-800 p-6 text-white sm:p-9">
      <div className="pointer-events-none absolute -right-4 -top-6 grid grid-cols-6 gap-2 opacity-15" aria-hidden>{[2,3,5,9,10,11,14,17,18,21,23,27,28,29,33,34].map(n=><span key={n} className="size-8 bg-teal-300" style={{gridColumn:n%6+1,gridRow:Math.floor(n/6)+1}}/>)}</div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[36%] md:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(94,234,212,0.25),transparent_70%)]"/>
        <Image unoptimized src="/roblox/anime-pixel-legends/soul-king.webp" alt="" width={180} height={190}
          className="absolute left-1/2 top-1/2 w-full max-w-[320px] -translate-x-1/2 -translate-y-[47%] opacity-90"
          style={{maskImage:"radial-gradient(ellipse 50% 49% at 50% 45%, black 36%, rgba(0,0,0,.82) 59%, transparent 98%)"}}/>
      </div>
      <div className="relative md:max-w-[66%]">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-200">FairsGames · Turn-based RPG · Update 3</p>
        <h1 className="my-4 text-3xl font-bold tracking-tight sm:text-4xl">{game} {current.title}</h1>
        <p className="max-w-2xl leading-7 text-slate-200">{current.intro}</p>
        <a target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-xl bg-teal-300 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-200" href={play}>Play on Roblox ↗</a>
        {!slug&&<Stats/>}
      </div>
    </header>
    <nav aria-label="Game tools" className="my-5 flex flex-wrap gap-2 pb-1">{pages.map(p=><Link key={p.slug} href={path(p.slug)} aria-current={slug===p.slug?"page":undefined}
      className="shrink-0 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold hover:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-white">{p.label}</Link>)}</nav>
    {!slug?<><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pages.slice(1).map((p,i)=><Link key={p.slug} href={path(p.slug)} className="rounded-2xl border border-line bg-white p-6 shadow-sm hover:border-brand">
      <p className="text-xs font-bold text-brand">{String(i+1).padStart(2,"0")} / {["LINEUPS","BUILDER","COLLECTION","ROTATION","SIMULATOR","TEAM","ROSTER","ART","REWARDS","SUMMONS","STATS"][i]}</p>
      <h2 className="my-2 text-xl font-bold">{p.title} →</h2><p className="text-sm leading-6 text-muted">{p.intro}</p>
    </Link>)}</div>
    <article className="mt-5 rounded-2xl border border-line bg-white p-6 leading-7">
      <h2 className="mb-2 text-xl font-bold">Where to start in Story</h2>
      <p>Try two front-line heroes with a healer and a ranged attacker behind them. If the back row falls before its first ultimate, switch one fighter to a tank. If everyone survives but the timer runs out, try replacing a second healer with damage instead.</p>
      <p className="mt-3">For a Legendary back row, try Silver Princess with Stone World Scientist. Keep gear unchanged while testing one new hero so you can tell which swap actually helped. Check your pity meter after claiming gems before choosing a summon type.</p>
    </article></>:<section className="rounded-3xl border border-line bg-white p-5 sm:p-8">
      {slug==="summon-simulator"?<Simulator/>:slug==="my-roster"?<Collection/>:slug==="banners"?<Banners/>:slug==="team-builder"?<Suspense fallback={<p>Loading team...</p>}><TeamBuilder/></Suspense>:slug==="best-team"?<BestTeam/>:slug==="compare"?<Suspense fallback={<p>Loading heroes...</p>}><Compare/></Suspense>:slug==="codes"?<Rewards/>:slug==="pity-calculator"?<Calculator/>:<>
        <p className="mb-4 text-sm text-muted">{slug==="tier-list"?heroes.filter(h=>h.note).length:heroes.length} heroes · Base forms{slug==="tier-list"&&" · UsefulKit editorial picks, not official rankings."}</p>
        <Roster gallery={slug==="gallery"} ranked={slug==="tier-list"}/></>}
    </section>}
    {slug==="team-builder"&&<article className="mt-5 rounded-xl bg-white p-5 leading-7">
      <h2 className="font-bold">How to build a four-hero team</h2>
      <p>Choose two front slots and two back slots. Try a tank and a fighter in front, with a healer and a ranged hero behind them. Select a filled slot and pick another teammate to swap positions.</p>
      <p>Start with a <Link className="underline" href={base+"/best-team"}>recommended lineup</Link> or select heroes from <Link className="underline" href={base+"/my-roster"}>My Roster</Link>. A shared link contains positions and hero names only.</p>
    </article>}
    {slug==="compare"&&<article className="mt-5 rounded-xl bg-white p-5 leading-7">
      <h2 className="font-bold">How to compare two heroes</h2>
      <p>Pick two heroes to check HP, attack, bonus stats and awakening paths. Compare heroes at matching levels in game. For instance, <Link className="underline" href={profiles+"phantom-knight"}>Phantom Knight</Link> and <Link className="underline" href={profiles+"pure-white-devil"}>Pure-White Devil</Link> both fill a tank slot, but bring different elements to your front line.</p>
    </article>}
    <footer className="mt-6 flex flex-wrap gap-3 text-xs text-muted">Independent fan guide · Character artwork belongs to its respective owners.</footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
  </main>;
}
