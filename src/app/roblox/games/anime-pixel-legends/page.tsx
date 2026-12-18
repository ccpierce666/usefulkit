import { Hub, metadataFor } from "@/components/pixel-hub";

export const metadata = metadataFor("");
export const revalidate = 300;

export default function Page() {
  return <Hub />;
}
