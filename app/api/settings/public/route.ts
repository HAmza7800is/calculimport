/**
 * GET /api/settings/public — ajustes visibles en la web (sin autenticación).
 * Usado por la portada y otros componentes que leen textos editables
 * desde el panel de administración.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SITE_CONFIG } from "@/lib/config";

export const runtime = "nodejs";

/** Claves que el admin puede editar y la web puede leer públicamente. */
const PUBLIC_KEYS = [
  "site.name",
  "site.tagline",
  "hero.title",
  "hero.subtitle",
  "site.contactEmail",
  "calc.agencyFee",
  "calc.fuelPriceDefault",
];

export async function GET() {
  const rows = await prisma.setting.findMany({
    where: { key: { in: PUBLIC_KEYS } },
  });
  const fromDb: Record<string, string> = {};
  for (const row of rows) fromDb[row.key] = row.value;

  return NextResponse.json({
    settings: {
      "site.name": fromDb["site.name"] ?? SITE_CONFIG.name,
      "site.tagline": fromDb["site.tagline"] ?? SITE_CONFIG.tagline,
      "hero.title": fromDb["hero.title"] ?? "Importa tu coche a España sin sorpresas",
      "hero.subtitle":
        fromDb["hero.subtitle"] ??
        "Calcula impuestos, analiza rentabilidad, planifica la ruta y gestiona tu cita ITV.",
      "site.contactEmail": fromDb["site.contactEmail"] ?? SITE_CONFIG.company.email,
      "calc.agencyFee": fromDb["calc.agencyFee"] ?? "250",
      "calc.fuelPriceDefault": fromDb["calc.fuelPriceDefault"] ?? "1.65",
    },
  });
}
