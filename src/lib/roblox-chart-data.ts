

export type GameRow={
  id:number;place:number;name:string;players:number;genre:string;rating:number|null;
  visits:number|null;favorites:number|null;created:string|null;
};
export type Day={at:string;rows:number[][]};
export type Chart={at:string;games:GameRow[];history:Day[]};

export const chartPath="/roblox/games/charts";
export const guides:Record<number,string>={
  127888232241302:"anime-pixel-legends",86473586185495:"chop-a-tree-and-grow-an-egg",
  4924922222:"brookhaven-rp",2753915549:"blox-fruits",920587237:"adopt-me",
  79546208627805:"99-nights-in-the-forest",16732694052:"fisch",121864768012064:"fish-it",
  109983668079237:"steal-a-brainrot",10449761463:"the-strongest-battlegrounds",
  15101393044:"dress-to-impress",116495829188952:"dead-rails",126884695634066:"grow-a-garden",
};
export function compareDay(data:Chart,day?:Day){
  const prior=new Map(day?.rows.map(([id,players],i)=>[id,{rank:i+1,players}]));
  return data.games.map((g,i)=>{
    const old=prior.get(g.id);
    return {...g,rank:i+1,guide:guides[g.place],move:old?old.rank-i-1:null,
      growth:old?g.players-old.players:null,
      percent:old?.players?100*(g.players-old.players)/old.players:null};
  });
}
