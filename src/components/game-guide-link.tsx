"use client";

import Image from "next/image";
import Link from "next/link";

export function GameGuideLink({ tool }: { tool: string }) {
  function trackClick() {
    const ga = window as Window & { gtag?: (...args: unknown[]) => void };
    ga.gtag?.("event", "game_guide_click", {
      source_tool: tool,
      game_slug: "anime-pixel-legends",
      placement: "below_how_it_works",
    });
  }

  return (
    <aside aria-label="Roblox game guide" className="mt-6">
      <Link
        href="/roblox/games/anime-pixel-legends"
        prefetch={false}
        onClick={trackClick}
        className="group relative flex min-h-36 items-center overflow-hidden rounded-3xl bg-[#1e293b] px-5 py-5 text-white shadow-sm transition-colors hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:px-7"
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-[radial-gradient(ellipse_at_center,rgba(45,212,191,.22),transparent_70%)] opacity-20 sm:right-3 sm:w-48 sm:opacity-95 lg:right-10">
          <Image
            src="/roblox/anime-pixel-legends/soul-king.webp"
            alt=""
            width={180}
            height={190}
            unoptimized
            className="absolute left-1/2 top-1/2 w-full max-w-[168px] -translate-x-1/2 -translate-y-[46%] motion-safe:transition-transform motion-safe:group-hover:scale-105"
            style={{ maskImage: "radial-gradient(ellipse 50% 47% at 50% 46%, black 40%, transparent 100%)" }}
          />
        </span>
        <span className="relative sm:pr-48">
          <span className="block text-xs font-bold uppercase tracking-widest text-teal-300">Featured guide · Update 3</span>
          <strong className="mt-2 block text-xl font-bold sm:text-2xl">Anime Pixel Legends <span aria-hidden="true">→</span></strong>
          <span className="mt-2 block text-sm leading-6 text-slate-100 sm:text-base">Explore 90 heroes, build a team and simulate summons.</span>
        </span>
      </Link>
    </aside>
  );
}
