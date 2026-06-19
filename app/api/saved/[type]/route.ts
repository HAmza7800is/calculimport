/**
 * API genérica de datos guardados del usuario.
 *
 *   GET    /api/saved/<tipo>        → lista los elementos del usuario
 *   POST   /api/saved/<tipo>        → guarda un elemento nuevo
 *   DELETE /api/saved/<tipo>?id=…   → elimina un elemento propio
 *
 * Tipos admitidos: calculations | vehicles | routes | favorites |
 *                  searches | appointments
 *
 * Toda la información queda asociada a la cuenta (userId) y solo es
 * accesible por su propietario.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

type Params = { params: Promise<{ type: string }> };

/** Campos permitidos al crear cada tipo (lista blanca). */
const FIELDS: Record<string, string[]> = {
  calculations: ["title", "inputJson", "resultJson"],
  vehicles: ["title", "sourceUrl", "dataJson"],
  routes: ["fromName", "toName", "dataJson"],
  favorites: ["kind", "label", "dataJson"],
  searches: ["kind", "query"],
  appointments: ["region", "city", "notes", "date"],
};

/** Acceso al modelo de Prisma correspondiente a cada tipo. */
function model(type: string) {
  switch (type) {
    case "calculations": return prisma.savedCalculation;
    case "vehicles": return prisma.savedVehicle;
    case "routes": return prisma.savedRoute;
    case "favorites": return prisma.favorite;
    case "searches": return prisma.searchHistory;
    case "appointments": return prisma.appointmentRecord;
    default: return null;
  }
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { type } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para ver tus datos" }, { status: 401 });

  const m = model(type);
  if (!m) return NextResponse.json({ error: "Tipo no válido" }, { status: 400 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = await (m as any).findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest, { params }: Params) {
  const { type } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para guardar" }, { status: 401 });

  const m = model(type);
  const allowed = FIELDS[type];
  if (!m || !allowed) return NextResponse.json({ error: "Tipo no válido" }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  // Solo se aceptan los campos de la lista blanca del tipo.
  const data: Record<string, unknown> = { userId: user.id };
  for (const field of allowed) {
    if (body[field] !== undefined) {
      data[field] = field === "date" && body[field] ? new Date(String(body[field])) : body[field];
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const item = await (m as any).create({ data });
  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { type } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const m = model(type);
  if (!m) return NextResponse.json({ error: "Tipo no válido" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });

  // deleteMany con userId garantiza que nadie borre datos de otro usuario.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = await (m as any).deleteMany({ where: { id, userId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
