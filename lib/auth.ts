/**
 * Autenticación de ImportaCoche.
 *
 * Diseño: sesiones persistidas en base de datos + cookie httpOnly.
 *  - Al iniciar sesión se crea una fila en `Session` con un token aleatorio.
 *  - El token viaja en la cookie "ic_session" (httpOnly, sameSite=lax).
 *  - Cada petición autenticada busca la sesión y comprueba su caducidad.
 *
 * Sin dependencias de servicios externos: todo funciona en local.
 */
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { User } from "@prisma/client";

export const SESSION_COOKIE = "ic_session";
const SESSION_DAYS = 30;
const RESET_TOKEN_MINUTES = 60;

// ----------------------- Contraseñas -----------------------

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Política mínima de contraseñas. */
export function passwordPolicyError(password: string): string | null {
  if (password.length < 8) return "La contraseña debe tener al menos 8 caracteres";
  return null;
}

// ------------------------ Sesiones -------------------------

/** Crea una sesión para el usuario y deja el token en la cookie. */
export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { token, userId, expiresAt } });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** Elimina la sesión actual (cierre de sesión). */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
    cookieStore.delete(SESSION_COOKIE);
  }
}

/** Devuelve el usuario autenticado de la petición actual, o null. */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    // Sesión caducada: se limpia de la base de datos.
    await prisma.session.delete({ where: { id: session.id } });
    return null;
  }
  return session.user;
}

/** Igual que getCurrentUser pero exige rol ADMIN (para el panel /admin). */
export async function getAdminUser(): Promise<User | null> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

// ------------------ Recuperación de contraseña ------------------

/**
 * Genera un token de restablecimiento de un solo uso.
 * En producción este token se enviaría por email (ver
 * app/api/auth/forgot/route.ts para integrar un proveedor).
 */
export async function createResetToken(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);
  await prisma.passwordResetToken.create({ data: { token, userId, expiresAt } });
  return token;
}

/** Valida un token de restablecimiento. Devuelve el userId o null. */
export async function consumeResetToken(token: string): Promise<string | null> {
  const row = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;
  await prisma.passwordResetToken.update({
    where: { id: row.id },
    data: { usedAt: new Date() },
  });
  return row.userId;
}

/** Versión segura del usuario para enviar al cliente (sin hash). */
export function publicUser(user: User) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
