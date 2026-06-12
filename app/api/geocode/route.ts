import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ error: "Indica una localidad" }, { status: 400 });
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("accept-language", "es");

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "ImportaCoche/1.0 (calculadora de rutas; contacto: info@importacoche.es)" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: Array<{ display_name: string; lat: string; lon: string }> = await res.json();
    return NextResponse.json({
      results: data.map((d) => ({
        name: d.display_name,
        lat: parseFloat(d.lat),
        lon: parseFloat(d.lon),
      })),
    });
  } catch {
    return NextResponse.json({ error: "El servicio de geocodificación no responde, inténtalo de nuevo" }, { status: 502 });
  }
}
