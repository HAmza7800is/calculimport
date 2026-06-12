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
  sourceUrl?: string;
  confidence: "alta" | "media" | "baja";
  warnings: string[];
}

const BRANDS = [
  "Abarth", "Alfa Romeo", "Audi", "BMW", "Citroen", "Citroën", "Cupra", "Dacia",
  "Fiat", "Ford", "Honda", "Hyundai", "Jaguar", "Jeep", "Kia", "Land Rover",
  "Lexus", "Mazda", "Mercedes-Benz", "Mercedes", "Mini", "Mitsubishi", "Nissan",
  "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda", "Smart", "Subaru",
  "Suzuki", "Tesla", "Toyota", "Volkswagen", "VW", "Volvo",
];

function parseNumber(raw: string): number {
  return parseInt(raw.replace(/[.\s\u00a0]/g, ""), 10);
}

const FUEL_MAP: Record<string, string> = {
  benzin: "gasolina",
  petrol: "gasolina",
  gasolina: "gasolina",
  diesel: "diesel",
  elektro: "electrico",
  electric: "electrico",
  "eléctrico": "electrico",
  hybrid: "hibrido",
  "híbrido": "hibrido",
  "plug-in": "phev",
};

/**
 * Extrae los datos de un vehículo a partir del texto de un anuncio
 * (mobile.de, AutoScout24…) o del propio HTML de la página.
 */
export function extractVehicleFromText(text: string, sourceUrl?: string): ExtractedVehicle {
  const warnings: string[] = [];
  const result: ExtractedVehicle = { confidence: "baja", warnings, sourceUrl };
  const clean = text.replace(/\s+/g, " ");

  // Marca y modelo
  for (const brand of BRANDS) {
    const re = new RegExp(`\\b${brand.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b\\s+([\\w0-9.\\-]+(?:\\s[\\w0-9.\\-]+)?)`, "i");
    const m = clean.match(re);
    if (m) {
      result.brand = brand === "VW" ? "Volkswagen" : brand;
      result.model = m[1].trim();
      result.title = `${result.brand} ${result.model}`;
      break;
    }
  }

  // Precio: el mayor importe en euros suele ser el precio del vehículo
  const priceMatches = [...clean.matchAll(/(\d{1,3}(?:[.\s\u00a0]\d{3})+|\d{4,6})\s*(?:€|EUR)/gi)];
  if (priceMatches.length > 0) {
    const prices = priceMatches.map((m) => parseNumber(m[1])).filter((p) => p > 500 && p < 1_000_000);
    if (prices.length > 0) result.price = Math.max(...prices);
  }

  // Primera matriculación: "EZ 03/2019", "Erstzulassung 03/2019", "03/2019"
  const ez = clean.match(/(?:EZ|Erstzulassung|First registration|1\.?\s*matr[ií]c?u?l?a?c?i?[oó]?n?)[:\s]*(\d{1,2})\s*\/\s*(\d{4})/i)
    ?? clean.match(/\b(0?[1-9]|1[0-2])\s*\/\s*(20[0-2]\d|19\d\d)\b/);
  if (ez) {
    result.firstRegMonth = parseInt(ez[1], 10);
    result.firstRegYear = parseInt(ez[2], 10);
  }

  // Kilometraje
  const km = clean.match(/(\d{1,3}(?:[.\s\u00a0]\d{3})*|\d+)\s*km\b/i);
  if (km) {
    const v = parseNumber(km[1]);
    if (v >= 0 && v < 1_500_000) result.mileageKm = v;
  }

  // Potencia: "110 kW (150 PS)"
  const power = clean.match(/(\d{2,3})\s*kW\s*\(?\s*(\d{2,4})\s*(?:PS|CV|HP)\s*\)?/i);
  if (power) {
    result.powerKw = parseInt(power[1], 10);
    result.powerPs = parseInt(power[2], 10);
  }

  // CO2: "128 g/km"
  const co2 = clean.match(/(\d{1,3})\s*g\s*(?:CO2|CO₂)?\s*\/\s*km/i);
  if (co2) result.co2 = parseInt(co2[1], 10);

  // Combustible
  for (const [key, value] of Object.entries(FUEL_MAP)) {
    if (new RegExp(`\\b${key}\\b`, "i").test(clean)) {
      result.fuel = value;
      break;
    }
  }

  // Cambio
  if (/\b(automatik|automático|automatic|DSG|tiptronic)\b/i.test(clean)) result.transmission = "automatico";
  else if (/\b(schaltgetriebe|manual|manuell)\b/i.test(clean)) result.transmission = "manual";

  // Intentar deducir marca/modelo desde la URL si no se encontró en el texto
  if (!result.brand && sourceUrl) {
    const slug = sourceUrl.toLowerCase();
    for (const brand of BRANDS) {
      if (slug.includes(brand.toLowerCase().replace(/ /g, "-"))) {
        result.brand = brand === "VW" ? "Volkswagen" : brand;
        break;
      }
    }
  }

  const found = [result.price, result.firstRegYear, result.mileageKm, result.brand].filter(Boolean).length;
  result.confidence = found >= 4 ? "alta" : found >= 2 ? "media" : "baja";
  if (!result.co2) warnings.push("No se detectaron las emisiones de CO₂: introdúcelas a mano (figuran en el anuncio o en la ficha técnica).");
  if (!result.price) warnings.push("No se detectó el precio del anuncio.");
  return result;
}
