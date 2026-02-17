import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const apiKey = process.env.GIPHY_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Giphy API key not configured" }, { status: 500 });
  }

  const res = await fetch(
    `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(q)}&limit=12&rating=g`
  );

  const data = await res.json();

  const results = (data.data || []).map((gif: { id: string; images: { fixed_height: { url: string }; fixed_width_small: { url: string } } }) => ({
    id: gif.id,
    url: gif.images.fixed_height.url,
    preview: gif.images.fixed_width_small.url,
  }));

  return NextResponse.json({ results });
}
