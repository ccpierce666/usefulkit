import sharp from "sharp";
import {mkdirSync,existsSync,writeFileSync,readFileSync,readdirSync,unlinkSync} from "node:fs";
const chart=JSON.parse(readFileSync("src/lib/roblox-chart.json","utf8"));
const dir="public/roblox/chart/";
mkdirSync(dir,{recursive:true});
const icons=new Map();
async function request(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:"error"});
 if(!res.ok)throw Error("HTTP "+res.status);
 return res;
}
if(process.argv.includes("--seed")){
 const text=await (await request("https://www.rolimons.com/games")).text();
 for(const g of chart.games){
   const start=text.indexOf('"'+g.place+'":{"name":');
   if(start<0)continue;
   const m=text.slice(start).match(/^[^{]+\{[^{}]+\}/);
   if(!m)continue;
   const row=JSON.parse("{"+m[0]+"}")[g.place];
   icons.set(g.id,row.icon_url);
   if(Number.isSafeInteger(row.visits)&&Number.isSafeInteger(row.favorites)){
     g.visits??=row.visits;
     g.favorites??=row.favorites;
   }
 }
 writeFileSync("src/lib/roblox-chart.json",JSON.stringify(chart)+"\n");
}else{
 const missing=chart.games.filter(g=>!existsSync(dir+g.id+".webp"));
 for(let i=0;i<missing.length;i+=50){
   const ids=missing.slice(i,i+50).map(g=>g.id);
   try{
    const r=await request("https://thumbnails.roblox.com/v1/games/icons?size=150x150&format=Png&isCircular=false&universeIds="+ids.join(","));
    for(const item of (await r.json()).data)if(item.state==="Completed")icons.set(item.targetId,item.imageUrl);
   }catch(e){console.warn(e.message)}
 }
}
let index=0;
await Promise.all(Array.from({length:5},async()=>{
 while(index<chart.games.length){
   const g=chart.games[index++],url=icons.get(g.id);
   if(!/^https:\/\/[a-z0-9-]+\.rbxcdn\.com\//.test(url))continue;
   try{
    const buf=await (await request(url)).arrayBuffer();
    const img=await sharp(Buffer.from(buf),{limitInputPixels:1000000}).resize(112,112).webp({quality:78}).toBuffer();
    writeFileSync(dir+g.id+".webp",img);
   }catch(e){console.warn(g.id,e.message)}
 }
}));
const keep=new Set([...chart.games.map(g=>g.id),...chart.history.flatMap(day=>day.rows.map(row=>row[0]))]);
for(const f of readdirSync(dir)){
 if(/^\d+\.webp$/.test(f)&&!keep.has(Number(f.split(".")[0])))unlinkSync(dir+f);
}
console.log(readdirSync(dir).length,"cached icons");
writeFileSync("src/lib/chart-icons.json",JSON.stringify(readdirSync(dir).filter(f=>f.endsWith(".webp")).map(f=>Number(f.split(".")[0])))+"\n");
