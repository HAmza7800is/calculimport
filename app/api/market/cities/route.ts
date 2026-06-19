/**
 * GET /api/market/cities — datos de mercado por ciudad (público).
 * Población e índice de demanda usados por el análisis de probabilidad
 * de venta. Editables desde el panel de administración.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const items = await prisma.cityMarket.findMany({ orderBy: { population: "desc" } });
  return NextResponse.json({
    items: items.map((c) => ({
      city: c.city,
      province: c.province,
      population: c.population,
      demandIndex: c.demandIndex,
    })),
  });
}
