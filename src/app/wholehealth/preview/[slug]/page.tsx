import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SampleSite from "@/components/wholehealth/SampleSite";
import { getStores } from "@/lib/wholehealth";

export const revalidate = 86400;
export const dynamicParams = true;
export function generateStaticParams() { return []; }

type Props = { params: { slug: string } };

// A finder that is down THROWS (the last good page keeps being served); only a store the finder
// does not list is a 404.
async function find(slug: string) {
  return (await getStores()).find((s) => s.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params.slug);
  if (!s) return { title: { absolute: "Sample Pharmacy Website | Canadian Web Designs" } };
  const title = `${s.name}: Sample Website | Canadian Web Designs`;
  const description = `See a sample website for ${s.name} in ${s.city}. $0 upfront, $75 a month plus HST.`;
  return { title: { absolute: title }, description, alternates: { canonical: `/wholehealth/preview/${s.slug}` }, openGraph: { title, description, url: `/wholehealth/preview/${s.slug}` }, twitter: { title, description } };
}

export default async function PreviewPage({ params }: Props) {
  const s = await find(params.slug);
  if (!s) notFound();
  return <SampleSite store={s} startHref={`/wholehealth?store=${s.slug}#start`} />;
}
