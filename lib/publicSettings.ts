/**
 * Lee ajustes públicos de la BD con fallback a lib/config.ts.
 * Solo para Server Components y API routes.
 */
import { prisma } from "@/lib/db";
import { SITE_CONFIG } from "@/lib/config";

const PUBLIC_KEYS = [
  "site.name",
  "site.tagline",
  "hero.title",
  "hero.subtitle",
  "site.contactEmail",
] as const;

export type PublicSettings = Record<(typeof PUBLIC_KEYS)[number], string>;

export async function getPublicSettings(): Promise<PublicSettings> {
  const rows = await prisma.setting.findMany({
    where: { key: { in: [...PUBLIC_KEYS] } },
  });
  const db: Record<string, string> = {};
  for (const row of rows) db[row.key] = row.value;

  return {
    "site.name": db["site.name"] ?? SITE_CONFIG.name,
    "site.tagline": db["site.tagline"] ?? SITE_CONFIG.tagline,
    "hero.title": db["hero.title"] ?? "Importa tu coche a España sin sorpresas",
    "hero.subtitle":
      db["hero.subtitle"] ??
      "IVA, impuestos, rentabilidad y cita ITV en un solo lugar.",
    "site.contactEmail": db["site.contactEmail"] ?? SITE_CONFIG.company.email,
  };
}
