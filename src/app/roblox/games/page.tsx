import {orchard,orchardName,orchardSlug} from "@/lib/orchard";
import { base, game as pixelGame } from "@/lib/anime-pixel";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { robloxCategoryLinks, robloxGames } from "@/lib/roblox-hub";

export const metadata: Metadata = {
  title: "Best Roblox Games to Play",
  description:
    "Explore Roblox games by play style and difficulty. Find starter guides, codes, hero stats and team-building tools for Anime Pixel Legends.",
  keywords: [
    "best roblox games",
    "roblox games to play",
    "roblox games with codes",
    "roblox trading games",
    "roblox beginner games",
    "roblox game guides",
  ],
  alternates: {
    canonical: `${siteUrl}/roblox/games`,
  },
  openGraph: {
    title: "Best Roblox Games to Play | UsefulKit",
    description:
      "Explore Roblox games by play style and difficulty. Find starter guides, codes, hero stats and team-building tools for Anime Pixel Legends.",
    url: `${siteUrl}/roblox/games`,
    siteName: "UsefulKit",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Roblox Games to Play | UsefulKit",
    description:
      "Explore Roblox games by play style and difficulty. Find starter guides, codes, hero stats and team-building tools for Anime Pixel Legends.",
  },
};

export default function RobloxGamesPage() {
  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Best Roblox Games on UsefulKit",
    itemListElement: [{name: orchardName, slug: orchardSlug}, {name: pixelGame, slug: "anime-pixel-legends"}, ...robloxGames].map((game, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: game.name,
      url: `${siteUrl}/roblox/games/${game.slug}`,
    })),
  };
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Roblox",
        item: `${siteUrl}/roblox`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Games",
        item: `${siteUrl}/roblox/games`,
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="transition hover:text-brand">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/roblox" className="transition hover:text-brand">
              Roblox
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground">Games</li>
        </ol>
      </nav>

      <header className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Roblox Games</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Roblox games, guides and tools
          </h1>
          <Link
            href="/roblox/games/charts"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-strong"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v6m-4 1h8" />
            </svg>
            Top 100 <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted sm:text-lg">
          Compare play styles, difficulty and spending options. Explore the Anime Pixel Legends team builder or check hatch odds in{" "}
          <Link href={orchard} className="font-semibold text-brand hover:underline">{orchardName}</Link>.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {robloxCategoryLinks.map((label) => (
            <span
              key={label}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted"
            >
              {label}
            </span>
          ))}
        </div>
      </header>

      <section className="mt-8 grid gap-5">
        <Link href={base} className="rounded-3xl bg-slate-900 p-7 text-white shadow-sm hover:bg-slate-800">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Featured guide · Update 3</p>
          <h2 className="my-2 text-2xl font-bold">{pixelGame} →</h2>
          <p>Explore heroes, compare roles, check codes and calculate Mythic pity.</p>
        </Link>
        {robloxGames.map((game) => (
          <Link
            key={game.slug}
            href={`/roblox/games/${game.slug}`}
            className="grid overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:border-brand lg:grid-cols-[320px_1fr]"
          >
            <div className="relative aspect-[16/9] bg-white lg:aspect-auto lg:min-h-64">
              <Image
                src={game.imageUrl}
                alt={`${game.name} Roblox thumbnail`}
                fill
                sizes="(min-width: 1024px) 320px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  {game.category}
                </span>
                {game.hasCodes ? (
                  <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-muted">
                    Codes
                  </span>
                ) : null}
                {game.hasTrading ? (
                  <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-muted">
                    Trading
                  </span>
                ) : null}
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">{game.name}</h2>
              <p className="mt-2 text-sm leading-6 text-muted sm:text-base">{game.summary}</p>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Difficulty
                  </p>
                  <p className="mt-1 font-semibold">{game.difficulty}</p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Spending
                  </p>
                  <p className="mt-1 font-semibold">{game.spending}</p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Multiplayer
                  </p>
                  <p className="mt-1 font-semibold">{game.multiplayer}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">
                <span className="font-semibold text-foreground">Best for:</span> {game.bestFor}
              </p>
            </div>
          </Link>
        ))}
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
    </main>
  );
}
