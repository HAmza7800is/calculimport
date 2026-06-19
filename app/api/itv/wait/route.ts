/**
 * GET /api/itv/wait — tiempos de espera de cita ITV por ciudad (público).
 *
 * Los datos viven en la tabla CityWaitTime y se gestionan desde el panel
 * de administración (/admin). El campo `source` indica su origen:
 * "manual" (editado por un administrador), "api" o "import" (actualizado
 * automáticamente desde una fuente externa vía POST /api/admin/wait-times).
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const items = await prisma.cityWaitTime.findMany({ orderBy: { waitDays: "asc" } });
  return NextResponse.json({
    items: items.map((c) => ({
      city: c.city,
      region: c.region,
      waitDays: c.waitDays,
      saturation: c.saturation,
      updatedAt: c.updatedAt,
    })),
  });
}
