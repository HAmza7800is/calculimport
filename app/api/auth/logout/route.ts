/**
 * POST /api/auth/logout — Cierre de sesión: borra la sesión y la cookie.
 */
import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  await destroySession();
  return NextResponse.json({ ok: true });
}
