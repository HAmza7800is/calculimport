/**
 * POST /api/auth/reset — Restablece la contraseña con un token válido.
 * Invalida todas las sesiones del usuario por seguridad.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { consumeResetToken, hashPassword, passwordPolicyError } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { token?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const token = body.token ?? "";
  const password = body.password ?? "";
  const policyError = passwordPolicyError(password);
  if (policyError) return NextResponse.json({ error: policyError }, { status: 400 });

  const userId = await consumeResetToken(token);
  if (!userId) {
    return NextResponse.json({ error: "El enlace ha caducado o ya se ha usado. Solicita uno nuevo." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(password) },
  });
  // Cerrar todas las sesiones abiertas del usuario.
  await prisma.session.deleteMany({ where: { userId } });

  return NextResponse.json({ ok: true });
}
