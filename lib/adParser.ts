/**
 * Analizador de anuncios de vehículos (detector de enlaces).
 *
 * Extrae marca, modelo, año, kilómetros, potencia, precio, combustible,
 * transmisión y equipamiento a partir del texto/HTML de un anuncio de
 * cualquiera de los grandes portales europeos.
 *
 * Diseño: cada dato se busca con varios patrones ordenados de más a menos
 * específico; el primero que casa gana. Así, añadir soporte para un nuevo
 * portal normalmente solo requiere añadir un patrón a la lista del campo
 * que falle.
 */

export interface ExtractedVehicle {
  brand?: string;
  model?: string;
  title?: string;
  price?: number;
  firstRegMonth?: number;
  firstRegYear?: number;
  mileageKm?: number;
  fuel?: string;
  powerKw?: number;
  powerPs?: number;
  co2?: number;
  transmission?: string;
  equipment?: string[];
  sourceUrl?: string;
  portal?: string;
  confidence: "alta" | "media" | "baja";
  warnings: string[];
}

// ----------------------- Portales admitidos -----------------------

/**
 * Portales europeos reconocidos. "host" casa con el final del hostname,
 * por lo que cubre subdominios (suchen.mobile.de, www.coches.net…).
 */
export const SUPPORTED_PORTALS: { host: string; name: string }[] = [
  { host: "mobile.de", name: "mobile.de" },
  { host: "autoscout24.de", name: "AutoScout24" },
  { host: "autoscout24.es", name: "AutoScout24" },
  { host: "autoscout24.it", name: "AutoScout24" },
  { host: "autoscout24.fr", name: "AutoScout24" },
  { host: "autoscout24.nl", name: "AutoScout24" },
  { host: "autoscout24.be", name: "AutoScout24" },
  { host: "autoscout24.at", name: "AutoScout24" },
  { host: "autoscout24.com", name: "AutoScout24" },
  { host: "coches.net", name: "coches.net" },
  { host: "wallapop.com", name: "Wallapop" },
  { host: "milanuncios.com", name: "Milanuncios" },
  { host: "facebook.com", name: "Facebook Marketplace" },
  { host: "kleinanzeigen.de", name: "Kleinanzeigen" },
  { host: "leboncoin.fr", name: "Leboncoin" },
  { host: "marktplaats.nl", name: "Marktplaats" },
  { host: "2dehands.be", name: "2dehands" },
  { host: "standvirtual.com", name: "Standvirtual" },
  { host: "otomoto.pl", name: "Otomoto" },
  { host: "autovit.ro", name: "Autovit" },
  { host: "hasznaltauto.hu", name: "Hasznaltauto" },
  { host: "autotrader.co.uk", name: "AutoTrader UK" },
];

/** Devuelve el nombre del portal de una URL, o null si no se reconoce. */
export function detectPortal(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    const portal = SUPPORTED_PORTALS.find((p) => host === p.host || host.endsWith(`.${p.host}`));
    return portal?.name ?? null;
  } catch {
    return null;
  }
}

// --------------------------- Marcas ---------------------------

const BRANDS = [
  "Abarth", "Aiways", "Alfa Romeo", "Alpine", "Aston Martin", "Audi", "Bentley",
  "BMW", "BYD", "Citroen", "Citroën", "Cupra", "Dacia", "DS", "Ferrari", "Fiat",
  "Ford", "Genesis", "Honda", "Hyundai", "Infiniti", "Jaguar", "Jeep", "Kia",
  "Lamborghini", "Lancia", "Land Rover", "Lexus", "Lotus", "Maserati", "Mazda",
  "McLaren", "Mercedes-Benz", "Mercedes", "MG", "Mini", "Mitsubishi", "Nissan",
  "Opel", "Peugeot", "Polestar", "Porsche", "Renault", "Rolls-Royce", "Seat",
  "Skoda", "Škoda", "Smart", "SsangYong", "Subaru", "Suzuki", "Tesla", "Toyota",
  "Volkswagen", "VW", "Volvo",
];

/** Normaliza alias de marca (VW → Volkswagen, Škoda → Skoda…). */
function normalizeBrand(brand: string): string {
  const map: Record<string, string> = { VW: "Volkswagen", "Škoda": "Skoda", "Citroën": "Citroen" };
  return map[brand] ?? brand;
}

// ------------------------ Equipamiento ------------------------

/** Términos de equipamiento (DE/EN/ES/FR) → etiqueta en español. */
const EQUIPMENT_TERMS: [RegExp, string][] = [
  [/\b(navi(gation)?|gps|navegador)\b/i, "Navegador"],
  [/\b(led[\s-]?(schein|matrix|licht|headlights?)?|faros?\s+led|matrix)\b/i, "Faros LED/Matrix"],
  [/\b(panorama|techo\s+panor[áa]mico|schiebedach|sunroof|toit\s+ouvrant)\b/i, "Techo panorámico"],
  [/\b(leder|leather|cuero|piel|cuir)\b/i, "Tapicería de cuero"],
  [/\b(acc|adaptive\s+cruise|tempomat|control\s+de\s+crucero|regulateur)\b/i, "Control de crucero"],
  [/\b(kamera|camera|c[áa]mara|360)\b/i, "Cámara de aparcamiento"],
  [/\b(pdc|parksensor|einparkhilfe|sensores?\s+de\s+aparcamiento|park\s+assist)\b/i, "Sensores de aparcamiento"],
  [/\b(sitzheizung|heated\s+seats|asientos?\s+calefactables?)\b/i, "Asientos calefactables"],
  [/\b(carplay|android\s+auto)\b/i, "CarPlay / Android Auto"],
  [/\b(ahk|anh[äa]ngerkupplung|tow\s*bar|enganche)\b/i, "Enganche de remolque"],
  [/\b(standheizung|webasto|calefacci[óo]n\s+estacionaria)\b/i, "Calefacción estacionaria"],
  [/\b(virtual\s+cockpit|digital\s+cockpit|cuadro\s+digital)\b/i, "Cuadro digital"],
  [/\b(head[\s-]?up)\b/i, "Head-up display"],
  [/\b(keyless|kessy|acceso\s+sin\s+llave)\b/i, "Acceso sin llave"],
  [/\b(klimaautomatik|climatizador|dual[\s-]?zone|bi[\s-]?zona)\b/i, "Climatizador"],
  [/\b(alcantara|alcántara)\b/i, "Alcantara"],
  [/\b(harman|bose|burmester|b&o|bang\s*&\s*olufsen|sonido\s+premium)\b/i, "Sonido premium"],
  [/\b(llantas?\s+(de\s+)?(1[89]|2[01])|alufelgen|alloy)\b/i, "Llantas de aleación"],
];

// ------------------------ Combustible ------------------------

const FUEL_PATTERNS: [RegExp, string][] = [
  [/\b(plug[\s-]?in|phev|h[íi]brido\s+enchufable)\b/i, "phev"],
  [/\b(elektro|electric|el[ée]ctrico|bev|électrique)\b/i, "electrico"],
  [/\b(hybrid|h[íi]brido|hev|mhev)\b/i, "hibrido"],
  [/\b(diesel|di[ée]sel|tdi|hdi|cdi|dci|crdi)\b/i, "diesel"],
  [/\b(benzin|petrol|gasolina|essence|tsi|tfsi)\b/i, "gasolina"],
];

// --------------------------- Utilidades ---------------------------

/** Convierte "23.490", "23 490" o "23490" en número. */
function parseNumber(raw: string): number {
  return parseInt(raw.replace(/[.,\s\u00a0\u202f']/g, ""), 10);
}

// ------------------------ Función principal ------------------------

/**
 * Extrae los datos de un vehículo a partir del texto de un anuncio
 * (o del texto visible de su página HTML).
 */
export function extractVehicleFromText(text: string, sourceUrl?: string): ExtractedVehicle {
  const warnings: string[] = [];
  const result: ExtractedVehicle = { confidence: "baja", warnings, sourceUrl };
  const clean = text.replace(/\s+/g, " ");

  if (sourceUrl) result.portal = detectPortal(sourceUrl) ?? undefined;

  // ---- Marca y modelo ----
  for (const brand of BRANDS) {
    const escaped = brand.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b[\\s,:-]+([\\w0-9.\\-]+(?:\\s[\\w0-9.\\-]+){0,2})`, "i");
    const m = clean.match(re);
    if (m) {
      result.brand = normalizeBrand(brand);
      // El modelo se corta antes de palabras "ruido" frecuentes en títulos.
      result.model = m[1].replace(/\b(km|euro?|eur|ez|bj|aut|man|ps|kw|cv|diesel|benzin|gasolina)\b.*$/i, "").trim();
      if (result.model) result.title = `${result.brand} ${result.model}`;
      break;
    }
  }

  // ---- Precio ----
  // Formatos: "23.490 €", "€ 23.490", "23.490,- EUR", "Precio: 23490",
  // "23 490 €", "£18,500" (UK se ignora: solo €).
  const pricePatterns = [
    /(?:€|EUR)\s*(\d{1,3}(?:[.\s\u00a0\u202f]\d{3})+|\d{4,6})/gi,
    /(\d{1,3}(?:[.\s\u00a0\u202f]\d{3})+|\d{4,6})\s*(?:,-)?\s*(?:€|EUR)/gi,
    /(?:precio|price|preis|prix)[:\s]+(\d{1,3}(?:[.\s\u00a0\u202f]\d{3})+|\d{4,6})/gi,
  ];
  const priceCandidates: number[] = [];
  for (const re of pricePatterns) {
    for (const m of clean.matchAll(re)) {
      const value = parseNumber(m[1]);
      if (value >= 500 && value < 1_000_000) priceCandidates.push(value);
    }
  }
  if (priceCandidates.length > 0) {
    // El precio del vehículo suele ser el importe más repetido o el mayor
    // (descarta cuotas de financiación tipo "299 €/mes").
    const counts = new Map<number, number>();
    for (const p of priceCandidates) counts.set(p, (counts.get(p) ?? 0) + 1);
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    result.price = sorted[0][0];
  }

  // ---- Primera matriculación / año ----
  const regPatterns = [
    /(?:EZ|Erstzulassung|first\s+registration|1[ªa]?\s*matr[íi]?c?u?l?a?c?i?[óo]?n?|matriculado|immatriculation)[:\s]*(\d{1,2})[\s./-](\d{4})/i,
    /\b(0?[1-9]|1[0-2])[./](20[0-2]\d|19[89]\d)\b/,
  ];
  for (const re of regPatterns) {
    const m = clean.match(re);
    if (m) {
      result.firstRegMonth = parseInt(m[1], 10);
      result.firstRegYear = parseInt(m[2], 10);
      break;
    }
  }
  // Año suelto: "Año 2019", "Bj. 2019", "Year 2019", "del 2019".
  if (!result.firstRegYear) {
    const y = clean.match(/(?:año|bj\.?|baujahr|year|ann[ée]e|del)\s*[:\s]\s*(20[0-2]\d|19[89]\d)\b/i);
    if (y) result.firstRegYear = parseInt(y[1], 10);
  }

  // ---- Kilometraje ----
  const km = clean.match(/(\d{1,3}(?:[.\s\u00a0\u202f]\d{3})*|\d+)\s*(?:km|kil[óo]metros|kms)\b/i);
  if (km) {
    const v = parseNumber(km[1]);
    if (v >= 0 && v < 1_500_000) result.mileageKm = v;
  }

  // ---- Potencia: "110 kW (150 PS)", "150 CV", "150 hp" ----
  const power = clean.match(/(\d{2,3})\s*kW\s*\(?\s*(\d{2,4})\s*(?:PS|CV|HP|ch)\s*\)?/i);
  if (power) {
    result.powerKw = parseInt(power[1], 10);
    result.powerPs = parseInt(power[2], 10);
  } else {
    const psOnly = clean.match(/(\d{2,4})\s*(?:PS|CV|HP|ch)\b/i);
    if (psOnly) {
      result.powerPs = parseInt(psOnly[1], 10);
      result.powerKw = Math.round(result.powerPs * 0.7355);
    } else {
      const kwOnly = clean.match(/(\d{2,3})\s*kW\b/i);
      if (kwOnly) {
        result.powerKw = parseInt(kwOnly[1], 10);
        result.powerPs = Math.round(result.powerKw / 0.7355);
      }
    }
  }

  // ---- Emisiones CO2 ----
  const co2 = clean.match(/(\d{1,3})\s*g\s*(?:CO2|CO₂)?\s*\/?\s*km/i);
  if (co2) result.co2 = parseInt(co2[1], 10);

  // ---- Combustible ----
  for (const [re, value] of FUEL_PATTERNS) {
    if (re.test(clean)) {
      result.fuel = value;
      break;
    }
  }

  // ---- Transmisión ----
  if (/\b(automatik|autom[áa]tico?|automatic|dsg|s[\s-]?tronic|tiptronic|dct|cvt|pdk|bva)\b/i.test(clean)) {
    result.transmission = "automatico";
  } else if (/\b(schaltgetriebe|manual|manuell|manuelle|bvm|cambio\s+manual)\b/i.test(clean)) {
    result.transmission = "manual";
  }

  // ---- Equipamiento ----
  const equipment: string[] = [];
  for (const [re, label] of EQUIPMENT_TERMS) {
    if (re.test(clean) && !equipment.includes(label)) equipment.push(label);
  }
  if (equipment.length > 0) result.equipment = equipment;

  // ---- Marca desde la URL si el texto no la contenía ----
  if (!result.brand && sourceUrl) {
    const slug = sourceUrl.toLowerCase().replace(/[_+]/g, "-");
    for (const brand of BRANDS) {
      if (slug.includes(brand.toLowerCase().replace(/ /g, "-"))) {
        result.brand = normalizeBrand(brand);
        break;
      }
    }
  }

  // ---- Nivel de confianza y avisos ----
  const found = [result.price, result.firstRegYear, result.mileageKm, result.brand].filter(Boolean).length;
  result.confidence = found >= 4 ? "alta" : found >= 2 ? "media" : "baja";
  if (!result.co2) warnings.push("No se detectaron las emisiones de CO₂: introdúcelas a mano (figuran en el anuncio o en la ficha técnica).");
  if (!result.price) warnings.push("No se detectó el precio del anuncio.");
  return result;
}

/**
 * Intenta extraer datos estructurados (JSON-LD schema.org) del HTML de un
 * anuncio. Muchos portales (AutoScout24, coches.net…) los incluyen y son
 * mucho más fiables que el texto visible.
 */
export function extractFromJsonLd(html: string): Partial<ExtractedVehicle> | null {
  const blocks = html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi);
  for (const m of blocks) {
    try {
      const data = JSON.parse(m[1]);
      const nodes = Array.isArray(data) ? data : [data];
      for (const node of nodes) {
        const type = String(node["@type"] ?? "");
        if (!/Car|Vehicle|Product|Offer/i.test(type)) continue;

        const out: Partial<ExtractedVehicle> = {};
        if (node.brand) out.brand = typeof node.brand === "string" ? node.brand : node.brand.name;
        if (node.model) out.model = String(node.model);
        if (node.name) out.title = String(node.name);
        const offer = node.offers ?? node;
        const price = Number(offer?.price ?? offer?.lowPrice);
        if (Number.isFinite(price) && price > 500) out.price = price;
        const mileage = Number(node.mileageFromOdometer?.value ?? node.mileageFromOdometer);
        if (Number.isFinite(mileage)) out.mileageKm = mileage;
        if (node.productionDate || node.dateVehicleFirstRegistered) {
          const year = parseInt(String(node.dateVehicleFirstRegistered ?? node.productionDate).slice(0, 4), 10);
          if (year > 1980) out.firstRegYear = year;
        }
        if (node.fuelType) {
          const fuelText = String(node.fuelType);
          for (const [re, value] of FUEL_PATTERNS) {
            if (re.test(fuelText)) { out.fuel = value; break; }
          }
        }
        if (Object.keys(out).length >= 2) return out;
      }
    } catch {
      // JSON-LD malformado: se ignora y se sigue con el siguiente bloque.
    }
  }
  return null;
}
