import {Collection} from "./orchard-collection";
import {Rankings,Mutations} from "./orchard-lists";
import Image from "next/image";
import Link from "next/link";
import {Directory,Planner} from "./orchard-tools";
import {orchard,orchardName,sections} from "@/lib/orchard";
import {siteUrl} from "@/lib/site";

const path=(slug:string)=>orchard+(slug?"/"+slug:"");
export function meta(slug=""){
  const page=sections.find(s=>s.slug===slug)!;
  const title=orchardName+" "+page.title;
  const url=siteUrl+path(slug);
  return {title,description:page.intro,alternates:{canonical:url},
    openGraph:{title,url,description:page.intro},twitter:{title,description:page.intro,card:"summary" as const}};
}

function Grove(){
  return <svg aria-hidden="true" viewBox="0 0 340 240" className="pointer-events-none absolute bottom-0 right-0 hidden w-[35%] max-w-sm md:block">
    <defs>
      <radialGradient id="sun"><stop stopColor="#d9f99d" stopOpacity=".5"/><stop offset="1" stopColor="#84cc16" stopOpacity="0"/></radialGradient>
      <linearGradient id="shell" x2=".7" y2="1"><stop stopColor="#fffde9"/><stop offset=".7" stopColor="#fde68a"/><stop offset="1" stopColor="#f59e0b"/></linearGradient>
    </defs>
    <circle cx="176" cy="138" r="142" fill="url(#sun)"/>
    {[36,294,91,245].map((x,i)=><g key={x} transform={"translate("+x+" "+(i*17)+")"} fill="#052e25" opacity=".7">
      <path d="M0 24L-43 112H-24L-58 166H-8V240H8V166H58L24 112H43Z"/></g>)}
    <ellipse cx="173" cy="238" rx="160" ry="46" fill="#216044"/>
    <ellipse cx="174" cy="212" rx="92" ry="17" fill="#052e25"/>
    <g transform="rotate(12 175 138)">
      <path d="M175 40C139 40 110 112 110 147C110 231 240 231 240 147C240 106 207 40 175 40Z" fill="url(#shell)" stroke="#092f28" strokeWidth="6"/>
      <g fill="#65a30d"><ellipse cx="153" cy="100" rx="14" ry="19"/><circle cx="207" cy="128" r="18"/><circle cx="158" cy="170" r="20"/><circle cx="199" cy="77" r="8"/></g>
      <path d="M175 44Q130 46 130 12Q167 9 175 44Q180 5 215 7Q214 42 175 44" fill="#bef264" stroke="#164e36" strokeWidth="4"/>
    </g>
    {[ [61,120],[276,63],[103,53],[263,173] ].map(([x,y])=><path key={x} transform={"translate("+x+" "+y+")"} fill="#fef9c3" d="M0 -11L3 -3L10 0L3 3L0 11L-3 3L-10 0L-3 -3Z"/>)}
  </svg>;
}

export function OrchardHub({slug=""}:{slug?:string}){
  const current=sections.find(s=>s.slug===slug)!;
  const trail=[["Games","/roblox/games"],[orchardName,orchard],...(slug?[[current.label,path(slug)]]:[])];
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-sm text-muted">{trail.map(([n,u],i)=><Link key={u} href={u}>{i?" / ":""}{n}</Link>)}</nav>
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#082f2b] via-emerald-900 to-[#478037] p-6 text-white sm:p-9">
      <Grove/>
      <div className="relative md:w-[66%]">
        <p className="text-xs font-bold uppercase tracking-widest text-lime-200">CloudyHouse Studio · Roblox</p>
        <h1 className="my-4 text-3xl font-bold leading-tight sm:text-4xl">{orchardName} {current.title}</h1>
        <p className="max-w-xl leading-7 text-emerald-50">{current.intro}</p>
        <a href={orchard+"/play"} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-xl bg-lime-200 px-5 py-3 text-sm font-bold text-emerald-950">Play on Roblox ↗</a>
      </div>
    </header>
    <nav aria-label="Game tools" className="my-5 flex flex-wrap gap-2">{sections.map(s=>
      <Link key={s.slug} href={path(s.slug)} aria-current={slug===s.slug?"page":undefined} className="rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold hover:border-brand aria-[current=page]:bg-emerald-800 aria-[current=page]:text-white">{s.label}</Link>)}</nav>
    {!slug?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {sections.slice(1).map((s,i)=><Link key={s.slug} href={path(s.slug)} className={"rounded-2xl border border-line bg-white p-6 shadow-sm hover:border-brand "+(i<2?"lg:col-span-3":"lg:col-span-2")}>
        <Image unoptimized alt="" width={64} height={64} className="float-right mb-2 ml-3 rounded-xl" src={"/roblox/orchard/"+["moss-egg","chicken","mecha-egg","astral-egg","azure-dragon","yellow-dragon","panda","fire-phoenix"][i]+".webp"}/>
        <span className="text-xs font-bold uppercase tracking-widest text-brand">{["25 zones","54 pets","Probability","Practice","14 mutations","Base income","Collection","Multipliers"][i]}</span>
        <h2 className="my-2 text-xl font-bold">{s.title} →</h2><p className="text-sm leading-6 text-muted">{s.intro}</p>
      </Link>)}
    </div>:slug==="my-pets"?<Collection/>:slug==="pet-rankings"?<Rankings/>:slug==="mutations"?<Mutations/>:slug==="eggs"||slug==="pets"?<Directory egg={slug==="eggs"}/>:<Planner slug={slug}/>}
    <aside className="mt-5 rounded-2xl bg-emerald-50 p-5 text-sm leading-6 text-emerald-950">
      <h2 className="mb-1 font-bold">Try a Moss Egg</h2>
      A 2.5% Rare chance per hatch gives about 22.37% over ten tries. <Link className="underline" href={orchard+"/hatch-calculator?pick=Moss%20Egg"}>Check the odds</Link> or
      <Link className="underline" href={orchard+"/income-calculator?pick=Panda"}> estimate a Panda’s income</Link> with Gold and Diamond.
    </aside>
    <footer className="mt-5 text-xs text-muted">Independent fan tools · Community estimates, December 2026. Check the current values in game.</footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:trail.map(([name,url],i)=>({"@type":"ListItem",name,item:siteUrl+url,position:i+1}))})}}/>
  </main>;
}
