/**
 * POST /api/extract — Analizador de anuncios.
 *
 * Acepta { url } y/o { text }:
 *  1. Si llega texto, se analiza directamente (vía más fiable).
 *  2. Si llega URL de un portal admitido, se descarga la página y se
 *     intenta primero el JSON-LD estructurado (schema.org) y después el
 *     texto visible.
 *  3. Si el portal bloquea la descarga, se responde con fallback="texto"
 *     para que la interfaz abra el campo de pegado manual.
 *
 * Si el usuario tiene sesión, la búsqueda se añade a su historial.
 */
import { NextRequest, NextResponse } from "next/server";
import { extractVehicleFromText, extractFromJsonLd, detectPortal, type ExtractedVehicle } from "@/lib/adParser";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

/** Guarda la búsqueda en el historial del usuario (si hay sesión). */
async function recordSearch(query: string) {
  try {
    const user = await getCurrentUser();
    if (user) {
      await prisma.searchHistory.create({
        data: { userId: user.id, kind: "anuncio", query: query.slice(0, 300) },
      });
    }
  } catch {
    // El historial nunca debe romper el análisis.
  }
}

export async function POST(req: NextRequest) {
  let body: { url?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la petición inválido" }, { status: 400 });
  }

  const { url, text } = body;

  // --- Vía 1: texto pegado por el usuario ---
  if (text && text.trim().length > 20) {
    const vehicle = extractVehicleFromText(text, url);
    await recordSearch(vehicle.title ?? text.slice(0, 80));
    return NextResponse.json({ vehicle, source: "texto" });
  }

  if (!url) {
    return NextResponse.json({ error: "Indica la URL del anuncio o pega su texto" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "URL no válida" }, { status: 400 });
  }

  const portal = detectPortal(url);
  if (parsed.protocol !== "https:" || !portal) {
    return NextResponse.json(
      { error: "Portal no reconocido. Admitimos mobile.de, AutoScout24, coches.net, Wallapop, Milanuncios, Facebook Marketplace y los principales portales europeos. También puedes pegar el texto del anuncio." },
      { status: 400 }
    );
  }

  // --- Vía 2: descarga de la página del anuncio ---
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "de-DE,de;q=0.9,es;q=0.8,en;q=0.7",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();

    // 2a. Datos estructurados JSON-LD (los más fiables si existen).
    const structured = extractFromJsonLd(html);

    // 2b. Texto visible de la página.
    const visible = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    const vehicle: ExtractedVehicle = extractVehicleFromText(visible, url);

    // El JSON-LD pisa al texto en los campos que aporte.
    if (structured) {
      Object.assign(vehicle, Object.fromEntries(
        Object.entries(structured).filter(([, v]) => v !== undefined)
      ));
    }

    // 2c. El <title> suele contener "Marca Modelo" y mejora la detección.
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    if (title && !vehicle.brand) {
      const fromTitle = extractVehicleFromText(title, url);
      vehicle.brand = fromTitle.brand ?? vehicle.brand;
      vehicle.model = fromTitle.model ?? vehicle.model;
      vehicle.title = fromTitle.title ?? vehicle.title;
    }

    await recordSearch(vehicle.title ?? url);
    return NextResponse.json({ vehicle, source: "url" });
  } catch {
    return NextResponse.json(
      {
        error: `No se pudo leer el anuncio automáticamente (${portal} bloquea lecturas automatizadas). Copia y pega el texto del anuncio en el campo de abajo y lo analizaremos igualmente.`,
        fallback: "texto",
      },
      { status: 502 }
    );
  }
}
