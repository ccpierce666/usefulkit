import {orchard,sections,detail,thumbnail,pets,eggs} from "@/lib/orchard";
import { base, pages, heroes, profiles } from "@/lib/anime-pixel";
import { siteUrl } from "@/lib/site";
import type { MetadataRoute } from "next";
import { robloxGames } from "@/lib/roblox-hub";
import { categoryOrder, tools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/tools`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/electricity-rates`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/roblox`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/roblox/games`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  for (const category of categoryOrder) {
    routes.push({
      url: `${siteUrl}/categories/${category}`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const tool of tools) {
    routes.push({
      url: `${siteUrl}/tools/${tool.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const game of robloxGames) {
    routes.push({
      url: `${siteUrl}/roblox/games/${game.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  routes.push({url:siteUrl+"/roblox/games/charts",changeFrequency:"daily",priority:0.9});
  for (const page of pages) {
    routes.push({ url: siteUrl + base + (page.slug ? "/" + page.slug : ""), changeFrequency: "weekly" });
  }
  for (const hero of heroes) routes.push({url:siteUrl+profiles+hero.id,images:[siteUrl+"/roblox/anime-pixel-legends/"+hero.id+".webp"],changeFrequency:"weekly",priority:0.7});
  for (const s of sections) routes.push({url:siteUrl+orchard+(s.slug?"/"+s.slug:""),changeFrequency:"weekly",priority:0.8});
  for(const item of [...pets,...eggs]) routes.push({url:siteUrl+detail(item),images:[siteUrl+thumbnail(item.name)],changeFrequency:"weekly",priority:0.7});
  return routes;
}
