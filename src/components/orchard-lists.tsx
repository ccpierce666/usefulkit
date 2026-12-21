import Image from "next/image";
import Link from "next/link";
import {cashText,detail,mutations,orchard,ranking,thumbnail} from "@/lib/orchard";
import {AddPet} from "./orchard-collection";

export function Rankings(){
  return <>
    <p className="mb-4 text-sm text-muted">Sorted by base cash per second at normal size, before passes or mutations. Use My Pets to compare your own builds.</p>
    <div className="grid gap-3 lg:grid-cols-2">
      {ranking.map((p,i)=><article key={p.name} className={"flex flex-wrap items-center gap-3 rounded-xl border p-4 "+(i<3?"border-amber-300 bg-amber-50":"border-line bg-white")}>
        <span className="text-lg font-bold text-emerald-800">#{i+1}</span>
        <Link prefetch={false} className="flex grow items-center gap-3 hover:underline" href={detail(p)}>
          <Image unoptimized width={60} height={60} alt="" className="rounded-lg" src={thumbnail(p.name)}/>
          <div><p className="text-xs text-muted">{p.tier}</p><h2 className="font-bold">{p.name}</h2><p className="text-sm">{cashText(p.cash)}/s</p></div>
        </Link>
        <AddPet name={p.name}/>
      </article>)}
    </div>
  </>;
}

export function Mutations(){
  return <>
    <div className="mb-4 rounded-xl bg-emerald-950 p-5 text-white">
      <h2 className="font-bold text-lime-200">How stacking works</h2>
      <p className="mt-2">At base size, a Chicken earns $10/s. Gold doubles that to $20/s. With Diamond on top, the model gives $80/s (10 × 2 × 4). Use only combinations available to your pet.</p>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(mutations).sort((a,b)=>b[1]-a[1]).map(([name,value])=>
        <Link key={name} prefetch={false} href={orchard+"/income-calculator?pick=Chicken&mutation="+encodeURIComponent(name)} className="rounded-2xl border border-line bg-white p-5 hover:border-brand">
          <strong className="float-right text-2xl text-brand">×{value}</strong>
          <h2 className="font-bold">{name}</h2>
          <p className="mt-3 text-sm">Chicken · {cashText(10*value)}/s</p>
          <span className="text-sm font-semibold text-brand">Try on another pet →</span>
        </Link>)}
    </div>
  </>;
}
