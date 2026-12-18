import {Collect} from "@/components/pixel-collection";
import Image from "next/image";
import Link from "next/link";
import {notFound} from "next/navigation";
import {base,game,frames,heroes,profiles} from "@/lib/anime-pixel";
import {siteUrl} from "@/lib/site";

type Props = {params:Promise<{hero:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
  return heroes.map(h=>({hero:h.id}));
}
async function getHero({params}:Props){
  const {hero}=await params;
  return heroes.find(h=>h.id===hero)??notFound();
}
const art=(id:string)=>"/roblox/anime-pixel-legends/"+id+".webp";

export async function generateMetadata(props:Props){
  const h=await getHero(props);
  const title=h.name+" Stats | "+game;
  const description=h.name+" in "+game+" — "+h.rarity+" "+h.element+" "+h.role+", "+h.hp+" HP and "+h.atk+" ATK. "+(h.form==="-"?"No awakened form.":"Awakens into "+h.form+".");
  const url=siteUrl+profiles+h.id;
  return {title,description,alternates:{canonical:url},openGraph:{title,description,url,siteName:"UsefulKit",images:[siteUrl+art(h.id)]},twitter:{card:"summary",title,description,images:[siteUrl+art(h.id)]}};
}

export default async function HeroPage(props:Props){
  const h=await getHero(props);
  const front=["Tank","Fighter"].includes(h.role);
  const peers=heroes.filter(p=>p.role===h.role&&p.id!==h.id)
    .sort((a,b)=>Number(b.element===h.element)-Number(a.element===h.element)).slice(0,4);
  const panel="rounded-xl border border-violet-300/25 bg-white/5 p-5";
  const label="mb-3 text-xs font-bold uppercase tracking-widest text-amber-300";
  return <main className="mx-auto max-w-5xl px-4 py-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"BreadcrumbList",
      itemListElement:[[game,base],["Characters",base+"/characters"],[h.name,profiles+h.id]].map(([name,path],i)=>({
        "@type":"ListItem",position:i+1,name,item:siteUrl+path,
      })),
    })}}/>
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-3 text-sm">
      <Link href={base}>{game}</Link> / <Link href={base+"/characters#"+h.id}>Characters</Link> / {h.name}
    </nav>
    <article className="rounded-3xl bg-[#17152e] p-4 text-white sm:p-8">
      <header className="flex flex-col items-center gap-6 sm:flex-row">
        <Image unoptimized src={art(h.id)} alt={h.name} width={180} height={190} style={{borderColor:frames[h.rarity]}} className="rounded-2xl border-4"/>
        <div className="w-full">
          <span className="rounded border-2 px-2 py-1 text-xs font-bold uppercase tracking-widest" style={{borderColor:frames[h.rarity]}}>{h.rarity}</span>
          <h1 className="mt-4 text-3xl font-bold">{h.name}</h1>
          <p className="my-2 text-violet-200">{h.role} · {h.element} · {front?"Front":"Back"} row</p>
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            {[["HP",h.hp],["ATK",h.atk],["Bonus",h.bonus]].map(([key,v])=>v!=="-"&&
              <div key={key}><dt className="text-xs text-violet-200">{key}</dt><dd className="text-xl font-bold">{v}</dd></div>)}
          </dl>
          <div className="mt-4"><Collect id={h.id}/></div>
        </div>
      </header>
      <div className="my-5 grid gap-4 sm:grid-cols-2">
        <section className={panel}><h2 className={label}>Awakening</h2>
          {h.art&&<Image unoptimized width={90} height={95} alt={h.form} src={art(h.art)} className="float-right ml-2 rounded-lg"/>}
          {h.form==="-"?"No awakened form.":h.name+" → "+h.form}
        </section>
        <section className={panel}><h2 className={label}>Team placement</h2>
          <p>{h.note||(front?"Try "+h.name+" in front of a healer. If the back row falls early, pair with a second defensive unit.":"Place "+h.name+" behind a tank. Compare two runs with the same gear before changing the front row.")}</p>
        </section>
      </div>
      {peers.length>0&&<section className={panel}><h2 className={label}>Other {h.role} heroes</h2>
        <p className="mb-3 text-xs text-violet-200">Reported stats may reflect different hero levels. Check levels in game before comparing.</p>
        <div className="grid gap-3 sm:grid-cols-2">{peers.map(p=>
          <Link key={p.id} href={profiles+p.id} className="flex items-center gap-3 rounded-lg bg-black/20 p-2 hover:bg-white/10">
            <Image unoptimized width={54} height={57} alt="" src={art(p.id)} style={{borderColor:frames[p.rarity]}} className="rounded-lg border-2"/>
            <div><strong>{p.name}</strong><p className="text-xs text-violet-200">{p.element} · {p.hp} HP · {p.atk} ATK</p></div>
          </Link>)}</div>
      </section>}
      <Link className="mt-6 inline-block rounded-lg bg-amber-300 px-4 py-3 font-bold text-slate-950" href={base+"/compare?left="+h.id}>Compare heroes</Link>
      <Link className="ml-4 inline-block py-3 text-sm underline" href={base+"/gallery#"+h.id}>Back to gallery</Link>
    </article>
  </main>;
}
