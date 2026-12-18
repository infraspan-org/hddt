import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

// Called by a Sanity webhook (POST, JSON body) whenever content is published
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }
  revalidateTag("sanity", "max");
  return NextResponse.json({ revalidated: true });
}
