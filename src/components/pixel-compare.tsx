"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { base, frames, heroes, profiles } from "@/lib/anime-pixel";

const choices = [...heroes].sort((a,b) => a.name.localeCompare(b.name,"en"));

export function Compare() {
  const params = useSearchParams();
  const left = heroes.find(h => h.id === params.get("left")) ?? heroes[0];
  const right = heroes.find(h => h.id === params.get("right") && h !== left)
    ?? heroes.find(h => h !== left && h.role === left.role)
    ?? heroes.find(h => h !== left)!;
  const pair = [left,right];
  const rows = [
    ["Rarity","rarity"], ["Class","role"], ["Element","element"],
    ["HP","hp"], ["Attack","atk"], ["Bonus","bonus"], ["Awakening","form"],
  ] as const;

  function change(a:string,b:string) {
    window.history.replaceState(null,"",base+"/compare?left="+a+"&right="+b);
  }

  return <>
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold">Compare heroes</h2>
      <button className="rounded-lg border border-line px-4 py-2 text-sm font-bold text-brand" onClick={()=>change(right.id,left.id)}>Swap sides</button>
    </div>
    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#17152e] p-3 sm:p-6">
      {pair.map((h,i)=><div key={i} className="min-w-0 text-center">
        <select aria-label={i?"Second hero":"First hero"} value={h.id}
          className="mb-4 w-full rounded-lg bg-white px-1 py-3 text-sm font-semibold sm:px-3"
          onChange={e=>i?change(left.id,e.target.value):change(e.target.value,right.id)}>
          {choices.map(c=><option key={c.id} value={c.id} disabled={c===pair[1-i]}>{c.name}</option>)}
        </select>
        <Link href={profiles+h.id} className="text-sm font-bold text-white hover:underline">
          <Image unoptimized src={"/roblox/anime-pixel-legends/"+h.id+".webp"} alt="" width={144} height={152}
            className="mx-auto mb-3 rounded-xl border-4" style={{borderColor:frames[h.rarity]}}/>
          {h.name} →
        </Link>
      </div>)}
    </div>
    <p className="my-4 text-sm text-muted">Reported stats may come from different levels. Check both heroes at the same level before choosing a stronger one.</p>
    <dl aria-live="polite" className="divide-y divide-slate-200 text-center">
      {rows.map(([label,key])=><div key={key} className="grid grid-cols-2 gap-2 py-3">
        <dt className="col-span-2 text-xs font-bold uppercase tracking-widest text-muted">{label}</dt>
        {pair.map(h=><dd key={h.id} className="text-sm font-semibold sm:text-base">
          {h[key]==="-"?(key==="form"?"No awakening":"—"):h[key]}
        </dd>)}
      </div>)}
    </dl>
  </>;
}
