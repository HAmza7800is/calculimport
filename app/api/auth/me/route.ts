/**
 * GET /api/auth/me — Devuelve el usuario de la sesión actual (o null).
 * Lo usa la barra de navegación para mostrar el menú de cuenta.
 */
import { NextResponse } from "next/server";
import { getCurrentUser, publicUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user: user ? publicUser(user) : null });
}
