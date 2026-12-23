import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { homeKeywordClusters } from "@/lib/seo-keywords";
import { robloxGames } from "@/lib/roblox-hub";
import { robloxTools } from "@/lib/tools";

const title = "Free Roblox Tools – Player, Avatar & ID Lookup | UsefulKit";
const description =
  "Find Roblox players by username or ID, view avatars, and look up games, groups and badges. Search for free without signing in.";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["Roblox player lookup", "Roblox avatar finder", "Roblox user ID", ...homeKeywordClusters],
  alternates: { canonical: siteUrl },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "UsefulKit",
    type: "website",
    images: ["/twitter-image"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/twitter-image"] },
};

export default function Home() {
  const featuredRobloxGames = robloxGames.slice(0, 3);
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "UsefulKit",
    url: siteUrl,
  };
  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "UsefulKit Featured Tools",
    itemListElement: robloxTools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${siteUrl}/tools/${tool.slug}`,
    })),
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">UsefulKit</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Free Roblox Tools for Players
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
          Find a player by username or user ID, view their avatar, or check a game’s stats.
          You can also look up public groups and badges without signing in.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/tools/roblox-player-lookup"
            className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            Look Up a Player
          </Link>
          <Link
            href="/tools/roblox-username-to-id"
            className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
          >
            Find My Roblox User ID
          </Link>
          <Link
            href="/tools/roblox-avatar-lookup"
            className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
          >
            Find an Avatar
          </Link>
        </div>
      </header>

      <section className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">
              Roblox Games & Tools
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Roblox lookup tools and game guides
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted sm:text-base">
              Explore game guides or check the <Link className="font-semibold text-brand hover:underline" href="/roblox/games/charts">daily Roblox game rankings</Link>.
            </p>
          </div>
          <Link href="/roblox" className="text-sm font-semibold text-brand hover:text-brand-strong">
            Open Roblox hub
          </Link>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <Link href="/roblox/games/anime-pixel-legends" className="rounded-2xl border border-line bg-white p-4 hover:border-brand">
              <p className="font-bold">Anime Pixel Legends tools</p>
              <p className="mt-1 text-sm text-muted">Browse 90 heroes, build a team and simulate summons.</p>
            </Link>
            {featuredRobloxGames.map((game) => (
              <Link
                key={game.slug}
                href={`/roblox/games/${game.slug}`}
                className="rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                  {game.category}
                </p>
                <h3 className="mt-2 font-semibold">{game.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{game.tagline}</p>
              </Link>
            ))}
          </div>
          <div className="order-first rounded-2xl border border-line bg-white p-4">
            <Link href="/tools" className="font-semibold text-brand hover:underline">All Roblox tools →</Link>
            <div className="mt-3 grid gap-2">
              {robloxTools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm transition hover:border-brand hover:text-brand"
                >
                  <span className="font-semibold">{tool.name}</span>
                  <span className="shrink-0 text-xs text-muted">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListData) }}
      />
    </main>
  );
}
