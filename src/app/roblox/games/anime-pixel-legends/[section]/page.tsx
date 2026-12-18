import { notFound } from "next/navigation";
import { Hub, metadataFor } from "@/components/pixel-hub";
import { pages } from "@/lib/anime-pixel";

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return pages.slice(1).map(page => ({ section: page.slug }));
}

export async function generateMetadata({ params }: Props) {
  return metadataFor((await params).section);
}

export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!pages.some(page => page.slug === section)) notFound();
  return <Hub slug={section} />;
}
