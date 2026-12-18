import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@/components/analytics";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  other: { "google-adsense-account": "ca-pub-9234777898829994" },
  applicationName: "UsefulKit",
  title: {
    default: "UsefulKit – Free Roblox Tools",
    template: "%s | UsefulKit",
  },
  description:
    "Find Roblox players, avatars, games, groups and badges with free lookup tools.",
  keywords: ["Roblox tools", "Roblox player lookup", "Roblox avatar finder", "UsefulKit"],
  openGraph: {
    title: "UsefulKit",
    description:
      "Free Roblox tools for player profiles, avatars, groups, games and badges.",
    url: siteUrl,
    siteName: "UsefulKit",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "UsefulKit Roblox tools",
      },
    ],
  },
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "UsefulKit",
    description:
      "Free Roblox tools for player profiles, avatars, groups, games and badges.",
    images: ["/twitter-image"],
  },
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteNav />

        <div className="flex-1">{children}</div>

        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:px-6 lg:px-8">
            <p className="font-semibold text-foreground">UsefulKit</p>
            <p>Free Roblox tools and game guides. UsefulKit is independent and is not affiliated with Roblox.</p>
            <nav className="mt-1 flex flex-wrap gap-3 text-xs">
              <Link href="/privacy" className="transition hover:text-brand">
                Privacy Policy
              </Link>
              <Link href="/terms" className="transition hover:text-brand">
                Terms
              </Link>
              <Link href="/contact" className="transition hover:text-brand">
                Contact
              </Link>
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
