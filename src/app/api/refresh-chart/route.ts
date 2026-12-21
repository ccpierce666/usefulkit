import {enabled,readChart,saveChart} from "@/lib/chart-server";
import {refresh} from "@/lib/chart-fetch.mjs";
import {chartPath} from "@/lib/roblox-chart-data";
import {revalidatePath,revalidateTag} from "next/cache";

export const maxDuration=60;
export async function GET(request:Request){
  const secret=process.env.CRON_SECRET;
  if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return new Response(null,{status:401});
  if(!enabled)return Response.json({error:"Storage not configured"},{status:503});
  try{
    const current=await readChart(true);
    if(current.at.slice(0,10)===new Date().toISOString().slice(0,10))return Response.json({at:current.at});
    const data=await refresh(current);
    await saveChart(data);
    revalidateTag("roblox-chart",{expire:0});
    revalidatePath(chartPath);
    return Response.json({at:data.at,games:data.games.length});
  }catch{
    return Response.json({error:"Refresh failed. Previous snapshot retained."},{status:502});
  }
}
