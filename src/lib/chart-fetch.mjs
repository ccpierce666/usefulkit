import {randomUUID} from "node:crypto";
const count=n=>Number.isSafeInteger(n)&&n>=0;
export function makeChart(raw,details,previous,at){
  const unique=new Map();
  for(const g of raw){
    if(g.isSponsored||!count(g.universeId)||!g.universeId||!count(g.rootPlaceId)||!g.rootPlaceId||
        !count(g.playerCount)||typeof g.name!=="string"||!g.name.trim())continue;
    const d=details.get(g.universeId);
    const votes=g.totalUpVotes+g.totalDownVotes;
    unique.set(g.universeId,{
      id:g.universeId,place:g.rootPlaceId,name:g.name.trim(),players:g.playerCount,
      genre:typeof g.genreL1==="string"&&g.genreL1?g.genreL1:"Other",
      rating:count(g.totalUpVotes)&&count(g.totalDownVotes)&&votes?Math.round(1000*g.totalUpVotes/votes)/10:null,
      visits:count(d?.visits)?d.visits:null,favorites:count(d?.favoritedCount)?d.favoritedCount:null,
      created:Number.isFinite(Date.parse(d?.created))?new Date(d.created).toISOString().slice(0,10):null
    });
  }
  const games=[...unique.values()].sort((a,b)=>b.players-a.players).slice(0,100);
  if(games.length<50||!games[0].players)throw Error("Incomplete chart. Keeping previous data.");
  const history=previous?.history?.slice()??[];
  if(previous&&previous.at.slice(0,10)!==at.slice(0,10)){
    history.unshift({at:previous.at,rows:previous.games.map(g=>[g.id,g.players])});
  }
  return {at,games,history:history.slice(0,7)};
}
async function json(url){
  const res=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error("HTTP "+res.status);
  return res.json();
}
export async function refresh(previous){
  const url="https://apis.roblox.com/explore-api/v1/get-sort-content?sortId=top-playing-now&country=all&sessionId="+randomUUID();
  const chart=await json(url);
  if(chart.sortId!=="top-playing-now"||!Array.isArray(chart.games))throw Error("Unexpected chart");
  const at=new Date().toISOString();
  const details=new Map();
  for(let i=0;i<chart.games.length;i+=50){
    const ids=chart.games.slice(i,i+50).map(g=>g.universeId).filter(count);
    try{
      const extra=await json("https://games.roblox.com/v1/games?universeIds="+ids.join(","));
      for(const d of extra.data)details.set(d.id,d);
    }catch(e){console.warn("Optional game details unavailable:",e.message)}
  }
  const next=makeChart(chart.games,details,previous,at);
  return next;
}
