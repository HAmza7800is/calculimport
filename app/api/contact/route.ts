import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  let body: { name?: string; email?: string; subject?: string; message?: string; website?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  // Honeypot anti-spam: el campo "website" está oculto y debe llegar vacío
  if (body.website) {
    return NextResponse.json({ ok: true });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const message = body.message?.trim() ?? "";

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json({ error: "Indica tu nombre" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "El correo electrónico no es válido" }, { status: 400 });
  }
  if (message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "El mensaje debe tener entre 10 y 5000 caracteres" }, { status: 400 });
  }

  // Aquí se integraría el envío real (Resend, SendGrid, SMTP corporativo…).
  // No se persisten datos personales: cumplimiento RGPD por diseño.
  console.log(`[contacto] ${new Date().toISOString()} — mensaje de ${name} <${email}>`);

  return NextResponse.json({ ok: true });
}
