import { NextRequest, NextResponse } from "next/server";
import { getStores, searchStores } from "@/lib/wholehealth";

export const dynamic = "force-dynamic";

// The search box on /wholehealth. It answers with at most 6 matches for what was typed and
// never with the whole list. A finder that is down reads as "no match": the box then offers
// "type it in", which works without it.
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  try {
    const stores = searchStores(await getStores(), q).map(({ slug, name, city, region }) => ({ slug, name, city, region }));
    return NextResponse.json({ stores }, { headers: { "Cache-Control": "public, s-maxage=3600" } });
  } catch (err) {
    console.error("wholehealth search:", err);
    return NextResponse.json({ stores: [], down: true }, { headers: { "Cache-Control": "no-store" } });
  }
}
