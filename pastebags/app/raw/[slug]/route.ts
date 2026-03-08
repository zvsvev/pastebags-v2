import { NextRequest, NextResponse } from "next/server";
import { getPasteBySlug, isPasteExpired } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const paste = await getPasteBySlug(params.slug);

  if (!paste) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (isPasteExpired(paste)) {
    return new NextResponse("This paste has expired.", { status: 410 });
  }

  return new NextResponse(paste.content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=60",
    },
  });
}
