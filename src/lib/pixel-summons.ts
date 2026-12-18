import {heroes,pulls} from "./anime-pixel";

// Integer weights per million. Rare receives the remainder after rounded rates.
export const tiers=["Divine","Secret","Mythic","Legendary","Epic","Rare"];
export const rates=[
  [1,20,200,50000,150000],
  [2,150,1500,98500,300000],
  [5,500,5000,195000,350000],
].map(row=>[...row,1000000-row.reduce((a,b)=>a+b,0)]);
export const pools=tiers.map(t=>heroes.filter(h=>h.rarity===t));

export function simulate(mode:number,count:number,pity:number,featured:string,random=Math.random){
  const step=pulls[mode][1];
  const results=[];
  for(let i=0;i<count;i++){
    pity+=step;
    const guaranteed=pity>=5000;
    let roll=Math.floor(random()*1000000);
    const tier=guaranteed?2:rates[mode].findIndex(weight=>(roll-=weight)<0);
    const pool=pools[tier];
    const hero=(tier===2&&pool.find(h=>h.id===featured))||pool[Math.floor(random()*pool.length)];
    if(tier===2)pity=0;
    results.push({id:hero.id,guaranteed});
  }
  return {results,pity,cost:count*step*100};
}
