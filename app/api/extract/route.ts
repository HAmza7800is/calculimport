import { NextRequest, NextResponse } from "next/server";
import { extractVehicleFromText } from "@/lib/adParser";

export const runtime = "nodejs";

const ALLOWED_HOSTS = ["mobile.de", "suchen.mobile.de", "www.mobile.de", "autoscout24.de", "www.autoscout24.de", "autoscout24.es", "www.autoscout24.es"];

export async function POST(req: NextRequest) {
  let body: { url?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la petición inválido" }, { status: 400 });
  }

  const { url, text } = body;

  if (text && text.trim().length > 20) {
    return NextResponse.json({ vehicle: extractVehicleFromText(text, url), source: "texto" });
  }

  if (!url) {
    return NextResponse.json(
      { error: "Indica la URL del anuncio o pega su texto" },
      { status: 400 }
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "URL no válida" }, { status: 400 });
  }
  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))) {
    return NextResponse.json(
      { error: "Solo se admiten enlaces https de mobile.de o AutoScout24" },
      { status: 400 }
    );
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "de-DE,de;q=0.9,es;q=0.8",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();
    // Quitar scripts/estilos y etiquetas para quedarnos con el texto visible
    const visible = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");

    const vehicle = extractVehicleFromText(visible, url);

    // El <title> suele contener "Marca Modelo ..." y mejora la detección
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    if (title && !vehicle.brand) {
      const fromTitle = extractVehicleFromText(title, url);
      vehicle.brand = fromTitle.brand ?? vehicle.brand;
      vehicle.model = fromTitle.model ?? vehicle.model;
      vehicle.title = fromTitle.title ?? vehicle.title;
    }

    return NextResponse.json({ vehicle, source: "url" });
  } catch {
    return NextResponse.json(
      {
        error:
          "No se pudo leer el anuncio automáticamente (el portal bloquea lecturas automatizadas). Copia y pega el texto del anuncio en el campo de abajo y lo analizaremos igualmente.",
        fallback: "texto",
      },
      { status: 502 }
    );
  }
}
