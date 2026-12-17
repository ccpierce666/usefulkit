import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { robloxTools } from "@/lib/tools";

const title = "All Roblox Tools – Player, Avatar & Game Lookup";
const description =
  "Look up Roblox players, convert usernames to IDs, view avatars and check public groups, games and badges. All tools are free and require no sign-in.";

export const metadata: Metadata = {
  title,
  description,
  keywords: robloxTools.map((tool) => tool.keyword),
  alternates: {
    canonical: `${siteUrl}/tools`,
  },
  openGraph: {
    title: title + " | UsefulKit",
    description,
    url: `${siteUrl}/tools`,
    siteName: "UsefulKit",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: title + " | UsefulKit",
    description,
  },
};

export default function ToolsPage() {
  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "UsefulKit All Roblox Tools",
    itemListElement: robloxTools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${siteUrl}/tools/${tool.slug}`,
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
        name: "All Roblox Tools",
        item: `${siteUrl}/tools`,
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">All Roblox Tools</h1>
        <p className="mt-3 text-base text-muted sm:text-lg">
          {description}
        </p>
      </header>
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {robloxTools.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="rounded-3xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand"
          >
            <h2 className="text-xl font-semibold">{tool.name}</h2>
            <p className="mt-2 text-sm text-muted">{tool.summary}</p>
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
