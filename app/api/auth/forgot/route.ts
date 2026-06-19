/**
 * POST /api/auth/forgot — Solicitud de recuperación de contraseña.
 *
 * Genera un token de un solo uso (60 min de validez) y construye el enlace
 * de restablecimiento. EN DESARROLLO el enlace se devuelve en la respuesta
 * y se imprime en consola para poder probarlo sin servidor de correo.
 * EN PRODUCCIÓN: integra un proveedor de email (Resend, SendGrid…) donde
 * se indica abajo y elimina el campo "resetUrl" de la respuesta.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createResetToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const user = await prisma.user.findUnique({ where: { email } });

  // Respuesta idéntica exista o no la cuenta (no filtrar emails registrados).
  if (!user) {
    return NextResponse.json({ ok: true, message: "Si la cuenta existe, recibirás un enlace de recuperación." });
  }

  const token = await createResetToken(user.id);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
  const resetUrl = `${base}/cuenta/restablecer?token=${token}`;

  // ──> PRODUCCIÓN: envía "resetUrl" por email aquí, p. ej. con Resend:
  // await resend.emails.send({ to: email, subject: "Recupera tu contraseña", text: resetUrl });
  console.log(`[recuperación] Enlace para ${email}: ${resetUrl}`);

  const isDev = process.env.NODE_ENV !== "production";
  return NextResponse.json({
    ok: true,
    message: "Si la cuenta existe, recibirás un enlace de recuperación.",
    // Solo en desarrollo, para probar el flujo sin email:
    ...(isDev ? { resetUrl } : {}),
  });
}
