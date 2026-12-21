import {meta,OrchardHub} from "@/components/orchard-hub";
import {sections} from "@/lib/orchard";
import {notFound} from "next/navigation";
export const dynamicParams=false;
export function generateStaticParams(){return sections.slice(1).map(s=>({section:s.slug}))}
type Props={params:Promise<{section:string}>};
async function slug({params}:Props){
  const {section}=await params;
  if(!sections.some(s=>s.slug===section))notFound();
  return section;
}
export async function generateMetadata(p:Props){return meta(await slug(p))}
export default async function Page(p:Props){return <OrchardHub slug={await slug(p)}/>}
