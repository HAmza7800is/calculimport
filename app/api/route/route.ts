import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface OsrmRoute {
  distance: number;
  duration: number;
  geometry: { coordinates: [number, number][]; type: string };
}

async function queryOsrm(coords: string, exclude?: string): Promise<{ routes: OsrmRoute[] } | null> {
  const url = new URL(`https://router.project-osrm.org/route/v1/driving/${coords}`);
  url.searchParams.set("alternatives", "true");
  url.searchParams.set("overview", "full");
  url.searchParams.set("geometries", "geojson");
  if (exclude) url.searchParams.set("exclude", exclude);

  const res = await fetch(url, {
    headers: { "User-Agent": "ImportaCoche/1.0" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.code !== "Ok" || !Array.isArray(data.routes)) return null;
  return data;
}

export async function POST(req: NextRequest) {
  let body: { from?: { lat: number; lon: number }; to?: { lat: number; lon: number }; avoidTolls?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const { from, to, avoidTolls } = body;
  if (!from || !to || ![from.lat, from.lon, to.lat, to.lon].every(Number.isFinite)) {
    return NextResponse.json({ error: "Faltan coordenadas de origen o destino" }, { status: 400 });
  }

  const coords = `${from.lon},${from.lat};${to.lon},${to.lat}`;

  try {
    let data = avoidTolls ? await queryOsrm(coords, "toll") : await queryOsrm(coords);
    // El servidor público no siempre admite "exclude": degradamos sin filtro
    if (!data && avoidTolls) data = await queryOsrm(coords);
    if (!data) {
      return NextResponse.json({ error: "El servicio de rutas no responde, inténtalo en unos segundos" }, { status: 502 });
    }

    return NextResponse.json({
      routes: data.routes.slice(0, 3).map((r, i) => ({
        index: i,
        distanceKm: r.distance / 1000,
        durationMin: r.duration / 60,
        // GeoJSON usa [lon, lat]; Leaflet quiere [lat, lon]
        polyline: r.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Error al calcular la ruta" }, { status: 502 });
  }
}
