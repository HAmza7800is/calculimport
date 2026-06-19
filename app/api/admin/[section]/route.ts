/**
 * API del panel de administración. Todas las rutas exigen rol ADMIN.
 *
 *   GET    /api/admin/users                 → lista de usuarios
 *   PUT    /api/admin/users                 → { id, role } cambia el rol
 *   DELETE /api/admin/users?id=…            → elimina usuario (y sus datos)
 *
 *   GET    /api/admin/wait-times            → tiempos de espera ITV
 *   POST   /api/admin/wait-times            → crea/actualiza una ciudad
 *                                             (admite { items: [...] } para
 *                                              importación masiva desde una
 *                                              fuente externa)
 *   DELETE /api/admin/wait-times?id=…       → elimina una ciudad
 *
 *   GET    /api/admin/market                → datos de mercado por ciudad
 *   POST   /api/admin/market                → crea/actualiza una ciudad
 *   DELETE /api/admin/market?id=…           → elimina una ciudad
 *
 *   GET    /api/admin/stats                 → estadísticas globales
 *
 *   GET    /api/admin/settings              → configuración global
 *   PUT    /api/admin/settings              → { key, value } actualiza
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";

export const runtime = "nodejs";

type Params = { params: Promise<{ section: string }> };

const VALID_SATURATION = ["BAJA", "MEDIA", "ALTA"];

function deny() {
  return NextResponse.json({ error: "Acceso restringido a administradores" }, { status: 403 });
}

async function readBody(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

// ------------------------------ GET ------------------------------

export async function GET(_req: NextRequest, { params }: Params) {
  const { section } = await params;
  if (!(await getAdminUser())) return deny();

  switch (section) {
    case "users": {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true, email: true, name: true, role: true, createdAt: true,
          _count: { select: { calculations: true, vehicles: true, routes: true, favorites: true } },
        },
      });
      return NextResponse.json({ items: users });
    }
    case "wait-times": {
      const items = await prisma.cityWaitTime.findMany({ orderBy: { city: "asc" } });
      return NextResponse.json({ items });
    }
    case "market": {
      const items = await prisma.cityMarket.findMany({ orderBy: { population: "desc" } });
      return NextResponse.json({ items });
    }
    case "stats": {
      const [users, calculations, vehicles, routes, favorites, searches, appointments, cities] =
        await Promise.all([
          prisma.user.count(),
          prisma.savedCalculation.count(),
          prisma.savedVehicle.count(),
          prisma.savedRoute.count(),
          prisma.favorite.count(),
          prisma.searchHistory.count(),
          prisma.appointmentRecord.count(),
          prisma.cityWaitTime.count(),
        ]);
      const lastSearches = await prisma.searchHistory.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { kind: true, query: true, createdAt: true },
      });
      return NextResponse.json({
        counters: { users, calculations, vehicles, routes, favorites, searches, appointments, cities },
        lastSearches,
      });
    }
    case "settings": {
      const items = await prisma.setting.findMany({ orderBy: { key: "asc" } });
      return NextResponse.json({ items });
    }
    default:
      return NextResponse.json({ error: "Sección no válida" }, { status: 400 });
  }
}

// ------------------------------ POST ------------------------------

export async function POST(req: NextRequest, { params }: Params) {
  const { section } = await params;
  if (!(await getAdminUser())) return deny();
  const body = await readBody(req);
  if (!body) return NextResponse.json({ error: "Petición inválida" }, { status: 400 });

  switch (section) {
    case "wait-times": {
      // Importación masiva: { items: [{ city, region, waitDays, saturation }] }.
      // Es el punto de entrada para actualizaciones automáticas externas.
      const rows = Array.isArray(body.items) ? body.items : [body];
      const results = [];
      for (const row of rows as Record<string, unknown>[]) {
        const city = String(row.city ?? "").trim();
        const region = String(row.region ?? "").trim();
        const waitDays = Number(row.waitDays);
        const saturation = String(row.saturation ?? "MEDIA").toUpperCase();
        if (!city || !region || !Number.isFinite(waitDays) || !VALID_SATURATION.includes(saturation)) {
          return NextResponse.json({ error: `Fila inválida: ${JSON.stringify(row)}` }, { status: 400 });
        }
        const source = String(row.source ?? "manual");
        results.push(
          await prisma.cityWaitTime.upsert({
            where: { city },
            create: { city, region, waitDays, saturation, source },
            update: { region, waitDays, saturation, source },
          })
        );
      }
      return NextResponse.json({ items: results }, { status: 201 });
    }
    case "market": {
      const city = String(body.city ?? "").trim();
      const province = String(body.province ?? "").trim();
      const population = Number(body.population);
      const demandIndex = Number(body.demandIndex);
      if (!city || !province || !Number.isFinite(population) || !Number.isFinite(demandIndex)) {
        return NextResponse.json({ error: "Faltan campos: city, province, population, demandIndex" }, { status: 400 });
      }
      const item = await prisma.cityMarket.upsert({
        where: { city },
        create: { city, province, population, demandIndex: Math.max(0, Math.min(100, demandIndex)) },
        update: { province, population, demandIndex: Math.max(0, Math.min(100, demandIndex)) },
      });
      return NextResponse.json({ item }, { status: 201 });
    }
    default:
      return NextResponse.json({ error: "Sección no válida" }, { status: 400 });
  }
}

// ------------------------------ PUT ------------------------------

export async function PUT(req: NextRequest, { params }: Params) {
  const { section } = await params;
  const admin = await getAdminUser();
  if (!admin) return deny();
  const body = await readBody(req);
  if (!body) return NextResponse.json({ error: "Petición inválida" }, { status: 400 });

  switch (section) {
    case "users": {
      const id = String(body.id ?? "");
      const role = String(body.role ?? "");
      if (!id || !["USER", "ADMIN"].includes(role)) {
        return NextResponse.json({ error: "Indica id y rol (USER | ADMIN)" }, { status: 400 });
      }
      if (id === admin.id && role !== "ADMIN") {
        return NextResponse.json({ error: "No puedes quitarte el rol de administrador a ti mismo" }, { status: 400 });
      }
      const user = await prisma.user.update({ where: { id }, data: { role } });
      return NextResponse.json({ item: { id: user.id, role: user.role } });
    }
    case "settings": {
      const key = String(body.key ?? "").trim();
      if (!key) return NextResponse.json({ error: "Falta la clave" }, { status: 400 });
      const value = String(body.value ?? "");
      const item = await prisma.setting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      });
      return NextResponse.json({ item });
    }
    default:
      return NextResponse.json({ error: "Sección no válida" }, { status: 400 });
  }
}

// ----------------------------- DELETE -----------------------------

export async function DELETE(req: NextRequest, { params }: Params) {
  const { section } = await params;
  const admin = await getAdminUser();
  if (!admin) return deny();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });

  switch (section) {
    case "users": {
      if (id === admin.id) {
        return NextResponse.json({ error: "No puedes eliminar tu propia cuenta de administrador" }, { status: 400 });
      }
      // onDelete: Cascade en el esquema elimina sesiones y datos guardados.
      await prisma.user.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }
    case "wait-times":
      await prisma.cityWaitTime.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    case "market":
      await prisma.cityMarket.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    case "settings":
      await prisma.setting.delete({ where: { key: id } });
      return NextResponse.json({ ok: true });
    default:
      return NextResponse.json({ error: "Sección no válida" }, { status: 400 });
  }
}
