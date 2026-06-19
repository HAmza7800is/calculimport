/**
 * Registro central de fuentes de precios.
 *
 * Aquí se registran todas las plataformas consultadas por el analizador
 * de rentabilidad. Para conectar una fuente REAL (API oficial, scraper
 * propio, importador CSV…) basta con:
 *
 *   1. Crear un archivo en lib/priceSources/ que implemente `PriceSource`.
 *   2. Sustituir la entrada correspondiente en `PRICE_SOURCES`.
 *
 * Mientras tanto, cada plataforma devuelve una estimación heurística
 * derivada del estimador interno con un factor de ajuste típico de esa
 * plataforma (los precios de coches.net suelen ser superiores a los de
 * Wallapop, etc.), claramente marcada como `isEstimate: true`.
 */
import type { PriceQuote, PriceSource, VehicleQuery } from "./types";
import { createEstimator, type EstimatorInput } from "./estimator";

const estimator = createEstimator();

/**
 * Crea una fuente "pendiente de integración real" para una plataforma.
 * El factor ajusta la estimación interna al nivel de precios típico de
 * esa plataforma (1.00 = igual que la estimación base).
 */
function createPlatformPlaceholder(name: string, factor: number, hint: string): PriceSource {
  return {
    name,
    available: true,
    async fetchAveragePrice(query: VehicleQuery): Promise<PriceQuote | null> {
      const base = await estimator.fetchAveragePrice(query as EstimatorInput);
      if (!base) return null;
      return {
        source: name,
        averagePrice: Math.round((base.averagePrice * factor) / 50) * 50,
        sampleSize: 0,
        isEstimate: true,
        note: `Estimación ajustada al nivel de precios de ${name}. ${hint}`,
      };
    },
  };
}

/** Todas las fuentes registradas, en el orden en que se muestran. */
export const PRICE_SOURCES: PriceSource[] = [
  estimator,
  createPlatformPlaceholder("coches.net", 1.05, "Integrable vía su API para profesionales."),
  createPlatformPlaceholder("AutoScout24", 1.03, "Integrable vía AutoScout24 Listing API."),
  createPlatformPlaceholder("Wallapop", 0.96, "Sin API pública: integrable con importador propio."),
  createPlatformPlaceholder("Milanuncios", 0.95, "Sin API pública: integrable con importador propio."),
  createPlatformPlaceholder("Facebook Marketplace", 0.93, "Requiere Meta Commerce API o importación manual."),
];

export interface MarketPriceResult {
  /** Cotización por plataforma (solo las que devolvieron datos). */
  quotes: PriceQuote[];
  /** Media ponderada de todas las plataformas con datos. */
  averagePrice: number | null;
}

/**
 * Consulta todas las fuentes disponibles y agrega el resultado.
 * Las fuentes que fallan o no tienen datos simplemente se omiten.
 */
export async function queryMarketPrices(query: EstimatorInput): Promise<MarketPriceResult> {
  const settled = await Promise.allSettled(
    PRICE_SOURCES.filter((s) => s.available).map((s) => s.fetchAveragePrice(query))
  );
  const quotes = settled
    .filter((r): r is PromiseFulfilledResult<PriceQuote | null> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((q): q is PriceQuote => q !== null);

  const averagePrice =
    quotes.length > 0
      ? Math.round(quotes.reduce((s, q) => s + q.averagePrice, 0) / quotes.length / 50) * 50
      : null;

  return { quotes, averagePrice };
}
