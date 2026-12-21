import {existsSync,readFileSync,writeFileSync} from "node:fs";
import {refresh} from "../src/lib/chart-fetch.mjs";
const file=new URL("../src/lib/roblox-chart.json",import.meta.url);
const previous=existsSync(file)?JSON.parse(readFileSync(file,"utf8")):null;
const next=await refresh(previous);
writeFileSync(file,JSON.stringify(next)+"\n");
console.log(next.at,next.games.length,"games");
