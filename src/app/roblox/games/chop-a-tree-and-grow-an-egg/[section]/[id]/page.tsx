import Image from "next/image";
import Link from "next/link";
import {notFound} from "next/navigation";
import {siteUrl} from "@/lib/site";
import {cashText,chance,detail,eggs,keyOf,mutations,orchard,orchardName,pets,ranking,thumbnail} from "@/lib/orchard";
import {AddPet} from "@/components/orchard-collection";

type Props={params:Promise<{section:string;id:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
  return [...pets.map(p=>({section:"pets",id:keyOf(p.name)})),...eggs.map(e=>({section:"eggs",id:keyOf(e.name)}))];
}
async function getItem({params}:Props){
  const {section,id}=await params;
  const list=section==="eggs"?eggs:section==="pets"?pets:[];
  const index=list.findIndex(v=>keyOf(v.name)===id);
  if(index<0)notFound();
  return {section,list,index,item:list[index]};
}
export async function generateMetadata(p:Props){
  const {item,index}=await getItem(p);
  const title=item.name+("cash" in item?" Income & Mutations":" Hatch Odds")+" | "+orchardName;
  const description="cash" in item?
    item.name+" earns "+cashText(item.cash)+"/s at base. Check "+item.tier+" hatch odds from the Moss Egg, mutation earnings and income rank.":
    "Find the "+item.name+" in "+item.zone+" (zone "+(index+1)+"). Check "+item.fruit+", XP, "+item.time+" hatch time and odds for each rarity.";
  const url=siteUrl+detail(item),images=[siteUrl+thumbnail(item.name)];
  return {title,description,alternates:{canonical:url},openGraph:{title,description,url,images},twitter:{title,description,images,card:"summary" as const}};
}
const card="rounded-2xl border border-line bg-white p-5";
const link="font-bold text-brand hover:underline";
const pct=(p:number)=>Number(p.toPrecision(5))+"%";
export default async function Page(p:Props){
  const {item,list,section,index}=await getItem(p);
  const pet="cash" in item;
  const trail=[[orchardName,orchard],[pet?"Pets":"Eggs",orchard+"/"+section],[item.name,detail(item)]];
  const pick="?pick="+encodeURIComponent(item.name);
  return <main className="mx-auto max-w-5xl px-4 py-8">
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-sm text-muted">{trail.map(([label,url],i)=>
      <Link key={url} href={url}>{i?" / ":""}{label}</Link>)}</nav>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:trail.map(([name,url],i)=>({"@type":"ListItem",name,item:siteUrl+url,position:i+1}))})}}/>
    <header className="flex flex-wrap items-center gap-5 rounded-3xl bg-gradient-to-br from-emerald-950 to-emerald-700 p-6 text-white">
      <Image unoptimized width={128} height={128} src={thumbnail(item.name)} alt={item.name} className="rounded-2xl border-2 border-lime-200"/>
      <div><p className="text-xs font-bold uppercase tracking-widest text-lime-200">{pet?item.tier+" · Income rank #"+(ranking.indexOf(item)+1):"Zone "+(index+1)+" · "+item.zone}</p>
        <h1 className="my-2 text-3xl font-bold">{item.name}</h1>
        <p>{pet?cashText(item.cash)+"/s base income":item.fruit+" · "+item.xp+" XP · "+item.time+" base hatch time"}</p>
      </div>
      <div className="flex flex-wrap gap-2 sm:ml-auto">
        {pet&&<AddPet name={item.name}/>}
        <Link className="rounded-lg bg-lime-200 px-3 py-2 text-sm font-bold text-emerald-950" href={orchard+(pet?"/income-calculator":"/hatch-calculator")+pick}>{pet?"Calculate income":"Calculate odds"} →</Link>
      </div>
    </header>
    {pet?<PetStats pet={item}/>:<EggStats egg={item}/>}
    <nav aria-label="Browse entries" className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
      {index>0&&<Link className={link} href={detail(list[index-1])}>← {list[index-1].name}</Link>}
      <Link className={link} href={orchard+"/"+section}>All {section}</Link>
      {index+1<list.length&&<Link className={link} href={detail(list[index+1])}>{list[index+1].name} →</Link>}
    </nav>
    <p className="mt-5 text-xs text-muted">Community estimates · December 2026. Check in-game values after updates.</p>
  </main>;
}

function PetStats({pet}:{pet:typeof pets[number]}){
  const peers=pets.filter(p=>p.tier===pet.tier);
  const rate=eggs[0].odds[pet.tier]/peers.length;
  return <>
    <div className="my-4 grid gap-4 sm:grid-cols-2">
      <section className={card}><h2 className="mb-2 text-lg font-bold">How to hatch {pet.name}</h2>
        <p>From the <Link className={link} href={detail(eggs[0])}>Moss Egg</Link>, the {pet.tier} tier has a {eggs[0].odds[pet.tier]}% chance. Assuming equal odds across its {peers.length} pets, {pet.name} has about {pct(rate)} per hatch.</p>
        <p className="mt-3">For a 90% chance of at least one, plan for {chance(rate,1).target.toLocaleString("en-US")} independent hatches.</p>
      </section>
      <section className={card}><h2 className="mb-2 text-lg font-bold">Base earnings</h2>
        <p>{cashText(pet.cash*60)} per minute</p><p>{cashText(pet.cash*3600)} per hour</p>
        <Link className={link+" mt-4 block"} href={orchard+"/pet-rankings"}>Compare all 54 pets →</Link>
      </section>
    </div>
    <section className={card}><h2 className="mb-3 font-bold">Single mutation income · base size</h2>
      <div className="grid gap-3 sm:grid-cols-2">{Object.entries(mutations).map(([name,m])=>
        <Link prefetch={false} key={name} className="flex flex-wrap justify-between gap-1 border-b border-line pb-2 text-sm hover:text-brand" href={orchard+"/income-calculator?pick="+encodeURIComponent(pet.name)+"&mutation="+encodeURIComponent(name)}>
          {name} ×{m}<strong>{cashText(pet.cash*m)}/s</strong></Link>)}</div>
      <Link className={link+" mt-4 block"} href={orchard+"/mutations"}>Mutation guide →</Link>
    </section>
    <h2 className="my-4 font-bold">Other {pet.tier} pets</h2><PetLinks rows={peers.filter(p=>p!==pet)}/>
  </>;
}
function PetLinks({rows}:{rows:typeof pets}){
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{rows.map(p=>
    <Link key={p.name} prefetch={false} href={detail(p)} className="rounded-xl bg-white p-3 text-center text-sm font-bold hover:text-brand">
      <Image unoptimized src={thumbnail(p.name)} width={64} height={64} alt="" className="mx-auto mb-2 rounded-lg"/>{p.name}</Link>)}</div>;
}
function EggStats({egg}:{egg:typeof eggs[number]}){
  return <>
    <section className={card+" mt-4 overflow-x-auto"}>
      <h2 className="mb-2 text-lg font-bold">{egg.name} rarity chances</h2>
      <table className="w-full text-right text-sm"><thead><tr><th className="text-left">Tier</th><th>One hatch</th><th>At least one in 10</th><th>Hatches for 90%</th></tr></thead>
        <tbody>{Object.entries(egg.odds).map(([t,p])=>{
          const {probability,target}=chance(p,10);
          return <tr key={t} className="border-t border-line"><th className="py-3 text-left">{t}</th><td>{p}%</td><td>{probability>99.999?">99.999%":pct(probability)}</td><td>{target.toLocaleString("en-US")}</td></tr>;
        })}</tbody>
      </table>
      <p className="my-3 text-sm text-muted">Estimates use independent hatches at fixed tier rates, without luck boosts.</p>
      <Link className={link} href={orchard+"/hatch-simulator?pick="+encodeURIComponent(egg.name)}>Simulate {egg.name} hatches →</Link>
    </section>
    {egg===eggs[0]&&<><h2 className="my-4 font-bold">Moss Egg pets</h2><PetLinks rows={pets}/></>}
  </>;
}
