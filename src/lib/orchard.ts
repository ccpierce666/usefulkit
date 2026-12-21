import data from "./orchard.json";

export const orchardName="Chop a Tree and Grow an Egg";
export const orchardSlug="chop-a-tree-and-grow-an-egg";
export const orchard="/roblox/games/"+orchardSlug;
export const sections=[
  {slug:"",label:"Overview",title:"Guide & Tools",intro:"Plan your next hatch, compare pets and see how mutations change your income."},
  {slug:"eggs",label:"Eggs",title:"Eggs & Zones",intro:"Find all 25 eggs by zone or fruit. Compare XP, base hatch times and rarity chances."},
  {slug:"pets",label:"Pets",title:"Pet Income List",intro:"Search 54 pets from the Moss Egg pool by name or rarity and compare their base cash per second."},
  {slug:"hatch-calculator",label:"Hatch odds",title:"Hatch Calculator",intro:"Choose an egg and rarity to estimate your chances over multiple hatches and plan for a 90% target."},
  {slug:"hatch-simulator",label:"Simulator",title:"Hatch Simulator",intro:"Try 1, 10 or 100 virtual hatches and compare your rarity counts with the published odds."},
  {slug:"income-calculator",label:"Income",title:"Pet Income Calculator",intro:"Stack mutations, test a size multiplier and estimate how much your pet earns per second, minute and hour."},
  {slug:"pet-rankings",label:"Pet rankings",title:"Best Pets by Income",intro:"Rank all 54 tracked Moss Egg pets by base earnings. Open a pet for its hatch estimate or add it to your collection."},
  {slug:"my-pets",label:"My Pets",title:"My Pets & Income Tracker",intro:"Track your collection, set sizes and mutations, and estimate the combined income of your saved pets."},
  {slug:"mutations",label:"Mutations",title:"Mutation Multipliers",intro:"Compare 14 mutation multipliers and open the calculator with a mutation already selected."},
];
export const eggs:{name:string;zone:string;fruit:string;time:string;xp:string;odds:Record<string,number>}[]=data.eggs.map(e=>({...e,odds:Object.fromEntries(Object.entries(e.odds).map(([k,v])=>[k,Number(v)]))}));
export const pets=data.pets;
export const mutations={Shiny:1.4,Wet:1.4,Electric:1.8,Chocolate:1.9,Gold:2,Toxic:2.5,Diamond:4,Rainbow:6,Volcanic:10,"Dark Matter":10,Frozen:12,Void:20,Astral:40,Divine:50};
export function chance(percent:number,n:number){
  const log=Math.log1p(-percent/100);
  return {probability:-Math.expm1(n*log)*100,target:Math.ceil(Math.log(.1)/log)};
}
export function sample(odds:Record<string,number>,random=Math.random){
  let roll=random()*Object.values(odds).reduce((a,b)=>a+b,0);
  for(const [name,weight] of Object.entries(odds)){
    roll-=weight;
    if(roll<0)return name;
  }
  return Object.keys(odds).at(-1)!;
}

export const keyOf=(name:string)=>name.toLowerCase().replaceAll(" ","-");
export const thumbnail=(name:string)=>"/roblox/orchard/"+keyOf(name)+".webp";
export const detail=(item:{name:string})=>orchard+("/"+(eggs.some(e=>e.name===item.name)?"eggs":"pets")+"/")+keyOf(item.name);
export const cashText=(n:number)=>"$"+n.toLocaleString("en-US",{maximumFractionDigits:3});
export function income(base:number,active:string[],size:number){
  return Object.entries(mutations).reduce((v,[key,m])=>active.includes(key)?v*m:v,base)*size;
}
export const ranking=[...pets].sort((a,b)=>b.cash-a.cash);
