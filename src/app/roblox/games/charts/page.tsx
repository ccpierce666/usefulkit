import icons from "@/lib/chart-icons.json";
import Link from "next/link";
import {cachedChart} from "@/lib/chart-server";
import {chartPath} from "@/lib/roblox-chart-data";
import {siteUrl} from "@/lib/site";
import {ChartBoard} from "@/components/chart-board";

const title="Roblox Charts – Most Played Games & Daily Rankings";
const description="See the most played Roblox games worldwide by concurrent players. Search daily rankings by genre, compare changes and open game guides.";
const url=siteUrl+chartPath;
export const metadata={title,description,alternates:{canonical:url},openGraph:{title,description,url},twitter:{title,description,card:"summary" as const}};

export const revalidate=600;
export default async function Page(){
  const chart=await cachedChart();
  const schema={"@context":"https://schema.org","@type":"ItemList",name:title,numberOfItems:chart.games.length,
    itemListElement:chart.games.map((g,i)=>({"@type":"ListItem",position:i+1,name:g.name,url:siteUrl+"/tools/roblox-game-lookup?universeId="+g.id}))};
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted"><Link href="/roblox/games">Games</Link> / Charts</nav>
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-800 p-6 text-white sm:p-9">
      <div aria-hidden className="absolute inset-y-0 right-6 hidden w-64 items-end gap-2 opacity-30 lg:flex">
        {chart.games.slice(0,9).reverse().map(g=><span key={g.id} className="grow rounded-t-lg bg-gradient-to-b from-teal-200 to-transparent" style={{height:90*g.players/chart.games[0].players+"%"}}/>)}
      </div>
      <div className="relative max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-200">Worldwide · All devices · Daily snapshot</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Roblox Charts: Most Played Games</h1>
        <p className="mt-3 text-sm text-slate-200">Captured <time dateTime={chart.at}>{chart.at.slice(0,16).replace("T"," ")} UTC</time> · {chart.games.length} games</p>
        <p className="mt-6 border-t border-white/20 pt-4"><strong className="mr-3 text-xl text-teal-200">#1</strong>{chart.games[0].name} · {chart.games[0].players.toLocaleString("en-US")} playing</p>
      </div>
    </header>
    <ChartBoard chart={chart} icons={icons}/>
    <section className="mt-6 rounded-2xl bg-white p-5 text-sm leading-6">
      <h2 className="mb-2 text-lg font-bold">How the chart works</h2>
      <p>We sort up to 100 games from Roblox’s worldwide Top Playing Now chart by concurrent players at capture time. Counts change throughout the day. Rating is the share of positive votes. Visits and favorites are cumulative estimates where available.</p>
      <p className="mt-2">Compare against earlier snapshots to see player and rank changes. IN means absent from the selected snapshot. Missing data is marked with a dash. Genre and rating filters apply only to this chart.</p>
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replaceAll("<","\\u003c")}}/>
  </main>;
}
