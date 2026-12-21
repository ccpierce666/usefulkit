import "server-only";
import {unstable_cache} from "next/cache";
import fallback from "./roblox-chart.json";
import type {Chart} from "./roblox-chart-data";

const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
export const enabled=Boolean(url&&token);
const key="usefulkit:roblox:daily:v1";
async function command(args:string[]){
  if(!url||!token)throw Error("Missing storage");
  const res=await fetch(url,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify(args),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error("Chart storage unavailable");
  const data=await res.json();
  if(data.error)throw Error("Chart command failed");
  return data.result;
}
export async function readChart(strict=false):Promise<Chart>{
  if(enabled){
    try{
      const text=await command(["GET",key]);
      if(text){
        const value=JSON.parse(text);
        if(!value.games?.length||!Array.isArray(value.history)||!Date.parse(value.at))throw Error("Invalid snapshot");
        return value;
      }
    }catch(error){
      if(strict)throw error;
      console.warn("Using packaged chart backup");
    }
  }
  return fallback;
}
export async function saveChart(chart:Chart){
  if(await command(["SET",key,JSON.stringify(chart)])!=="OK")throw Error("Chart write failed");
}
export const cachedChart=unstable_cache(()=>readChart(),["roblox-daily-chart"],{revalidate:600,tags:["roblox-chart"]});
