/**
 * GET  /api/user/profile — Datos del perfil del usuario autenticado.
 * PUT  /api/user/profile — Actualiza nombre y, opcionalmente, contraseña.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, hashPassword, passwordPolicyError, publicUser, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  return NextResponse.json({ user: publicUser(user) });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  let body: { name?: string; currentPassword?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const data: { name?: string; passwordHash?: string } = {};

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (name.length < 2) return NextResponse.json({ error: "Nombre demasiado corto" }, { status: 400 });
    data.name = name;
  }

  // Cambio de contraseña: exige la contraseña actual.
  if (body.newPassword) {
    if (!body.currentPassword || !(await verifyPassword(body.currentPassword, user.passwordHash))) {
      return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400 });
    }
    const policyError = passwordPolicyError(body.newPassword);
    if (policyError) return NextResponse.json({ error: policyError }, { status: 400 });
    data.passwordHash = await hashPassword(body.newPassword);
  }

  const updated = await prisma.user.update({ where: { id: user.id }, data });
  return NextResponse.json({ user: publicUser(updated) });
}
