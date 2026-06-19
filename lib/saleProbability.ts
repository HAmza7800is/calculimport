/**
 * Motor de probabilidad de venta por ciudad.
 *
 * Combina los datos de mercado de la tabla CityMarket (población e índice
 * de demanda, editables desde el panel /admin) con el perfil del vehículo
 * (segmento y precio) para estimar la probabilidad de venderlo en un
 * plazo razonable (~90 días) en esa plaza.
 *
 * Es un modelo heurístico transparente pensado para sustituirse por un
 * modelo entrenado con datos reales de ventas en futuras versiones:
 * la interfaz (entrada/salida) no cambiaría.
 */

export type VehicleSegment = "economico" | "generalista" | "premium" | "deportivo";

export interface CityMarketData {
  city: string;
  province: string;
  population: number;
  demandIndex: number; // 0-100
}

export interface ProbabilityInput {
  market: CityMarketData;
  price: number;
  segment: VehicleSegment;
}

export interface ProbabilityResult {
  city: string;
  province: string;
  probability: number; // 0-100
  level: "alta" | "media" | "baja";
  reasons: string[];
}

/** Deducción del segmento a partir de precio y potencia. */
export function inferSegment(price: number, powerPs?: number): VehicleSegment {
  if ((powerPs ?? 0) >= 280 || price >= 55000) return "deportivo";
  if (price >= 32000) return "premium";
  if (price >= 14000) return "generalista";
  return "economico";
}

export const SEGMENT_LABELS: Record<VehicleSegment, string> = {
  economico: "económico",
  generalista: "generalista",
  premium: "premium",
  deportivo: "deportivo / alto valor",
};

export function computeSaleProbability(input: ProbabilityInput): ProbabilityResult {
  const { market, price, segment } = input;
  const reasons: string[] = [];

  // 1) Base: índice de demanda local (peso principal).
  let score = market.demandIndex * 0.7;

  // 2) Tamaño de mercado: la población amplía o reduce el embudo de compradores.
  if (market.population >= 500_000) {
    score += 18;
    reasons.push("Gran volumen de compradores potenciales");
  } else if (market.population >= 150_000) {
    score += 10;
    reasons.push("Mercado urbano de tamaño medio con demanda estable");
  } else if (market.population >= 50_000) {
    score += 2;
    reasons.push("Mercado local de tamaño moderado");
  } else {
    score -= 12;
    reasons.push("Mercado reducido y menor volumen de compradores");
  }

  // 3) Encaje precio-plaza: los vehículos caros necesitan plazas grandes.
  const expensive = price >= 45000;
  const veryExpensive = price >= 70000;
  if (veryExpensive && market.population < 300_000) {
    score -= 22;
    reasons.push("Precio muy alto para el poder de compra típico de la zona");
  } else if (expensive && market.population < 100_000) {
    score -= 15;
    reasons.push("Vehículos de alto valor rotan despacio fuera de las grandes capitales");
  } else if (price < 15000) {
    score += 6;
    reasons.push("Rango de precio con demanda amplia y rotación rápida");
  }

  // 4) Encaje del segmento.
  if (segment === "deportivo" && market.population < 200_000) {
    score -= 10;
    reasons.push("Demanda limitada de deportivos de alto valor en plazas pequeñas");
  } else if (segment === "deportivo") {
    reasons.push("Los deportivos concentran su demanda en grandes capitales");
  } else if (segment === "premium" && market.demandIndex >= 60) {
    score += 4;
    reasons.push("Buena absorción de vehículos premium en esta plaza");
  } else if (segment === "generalista") {
    score += 4;
    reasons.push("Segmento generalista: el de mayor demanda en España");
  }

  const probability = Math.round(Math.max(3, Math.min(97, score)));
  const level: ProbabilityResult["level"] =
    probability >= 60 ? "alta" : probability >= 35 ? "media" : "baja";

  return { city: market.city, province: market.province, probability, level, reasons };
}
