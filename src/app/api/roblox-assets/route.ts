import { get } from "node:https";
import { HttpsProxyAgent } from "https-proxy-agent";
import { NextRequest } from "next/server";

type Asset = { id: number; name: string; kind?: string; image?: string; creator?: string; price?: number; description?: string; decal?: boolean };
class Upstream extends Error {
  constructor(readonly status: number) { super(); }
}

const devProxy = process.env.NODE_ENV === "development" && process.env.ROBLOX_DEV_PROXY
  ? new HttpsProxyAgent(process.env.ROBLOX_DEV_PROXY) : undefined;

async function json<T>(url: string, timeout = 8500): Promise<T> {
  if (devProxy) {
    return new Promise<T>((resolve, reject) => {
      get(url, { agent: devProxy, signal: AbortSignal.timeout(timeout) }, response => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Upstream(response.statusCode ?? 502));
          return;
        }
        let body = "";
        response.setEncoding("utf8");
        response.on("error", reject);
        response.on("data", chunk => { body += chunk; });
        response.on("end", () => {
          try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
        });
      }).on("error", reject);
    });
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout), next: { revalidate: 120 }, redirect: "error" });
  if (!response.ok) throw new Upstream(response.status);
  return response.json();
}

async function pictures(items: Asset[]) {
  const ids = items.map(i => i.id).join(",");
  if (!ids) return items;
  try {
    const { data } = await json<{ data: { targetId: number; imageUrl?: string }[] }>(
      "https://thumbnails.roblox.com/v1/assets?assetIds=" + ids + "&size=420x420&format=Png&isCircular=false", 4200);
    for (const item of items) item.image = data.find(row => row.targetId === item.id)?.imageUrl;
  } catch { /* Keep the IDs and names even if thumbnails are pending. */ }
  return items;
}

async function details(id: number): Promise<Asset> {
  const row = await json<{Name:string; AssetTypeId:number; Creator?:{Name:string}; IsForSale:boolean; PriceInRobux?:number; Description?:string}>(
    "https://economy.roblox.com/v2/assets/" + id + "/details");
  if (!row.Name) throw new Upstream(404);
  return { id, name: row.Name, creator: row.Creator?.Name, description: row.Description?.slice(0, 600),
    kind: row.AssetTypeId === 13 ? "Decal" : row.AssetTypeId === 1 ? "Image" : "Asset type " + row.AssetTypeId,
    decal: row.AssetTypeId === 13, price: row.IsForSale && typeof row.PriceInRobux === "number" ? row.PriceInRobux : undefined };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const mode = params.get("mode");
  const q = params.get("q")?.trim() || "";
  const id = Number(q);
  const error = (message: string, status: number) => Response.json({ error: message }, { status });
  if (!q || q.length > 80 || !["item","outfit","decal","search"].includes(mode || "") ||
      (mode !== "search" && (!/^[1-9]\d*$/.test(q) || !Number.isSafeInteger(id)))) return error("Check the input.", 400);
  try {
    let items: Asset[];
    if (mode === "outfit") {
      type Outfit = { assets: {id:number; name:string; assetType?:{name:string}}[] };
      const avatar = await Promise.any(["v2/avatar/users/", "v1/users/"].map(route =>
        json<Outfit>("https://avatar.roblox.com/" + route + id + "/avatar").then(data => {
          if (!Array.isArray(data.assets)) throw new Upstream(502);
          return data;
        })));
      items = avatar.assets.map(asset => ({ id: asset.id, name: asset.name, kind: asset.assetType?.name }));
    } else if (mode === "search") {
      const result = await json<{data:{id:number;name?:string}[]}>(
        "https://apis.roblox.com/toolbox-service/v1/marketplace/13?limit=10&keyword=" + encodeURIComponent(q));
      items = result.data.slice(0,10).map(asset => ({ id: asset.id, name: asset.name || "Decal " + asset.id, decal:true, kind:"Decal" }));
    } else {
      const item = await details(id);
      if (mode === "decal" && !item.decal) return error("This ID belongs to " + item.kind + ", not a decal.", 422);
      items = [item];
    }
    return Response.json({ items: await pictures(items) });
  } catch (e) {
    const failures = e instanceof AggregateError ? e.errors : [e];
    if (failures.some(x => x instanceof Upstream && x.status === 429)) return error("Roblox is busy. Try again in a moment.",429);
    if (failures.every(x => x instanceof Upstream && x.status === 404)) return error("No public result found for this ID.",404);
    return error("Roblox could not return public details. Try again shortly.",502);
  }
}
