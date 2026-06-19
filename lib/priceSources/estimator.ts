/**
 * Fuente "Estimación ImportaCoche": heurística siempre disponible que
 * aproxima el precio medio de venta en España sin depender de APIs
 * externas. Sirve como referencia hasta conectar fuentes reales.
 *
 * Método: parte del precio de compra en origen (si se aporta) o de una
 * base por segmento, y aplica:
 *  - Prima de mercado español: los usados premium alemanes se venden en
 *    España típicamente un 8-18 % por encima del precio alemán.
 *  - Ajuste por kilometraje frente a la media esperada (15.000 km/año).
 *  - Ajuste por antigüedad.
 */
import type { PriceQuote, PriceSource, VehicleQuery } from "./types";

/** Prima de mercado por marca (% sobre el precio de origen). */
const BRAND_PREMIUM: Record<string, number> = {
  Porsche: 0.18, "Mercedes-Benz": 0.14, Mercedes: 0.14, BMW: 0.13, Audi: 0.13,
  Volkswagen: 0.11, Mini: 0.12, Lexus: 0.10, Tesla: 0.08, Volvo: 0.10,
  Toyota: 0.09, Seat: 0.07, Cupra: 0.10, Skoda: 0.08, Ford: 0.06,
  Opel: 0.05, Renault: 0.05, Peugeot: 0.05, Citroen: 0.05, Fiat: 0.04,
  Hyundai: 0.06, Kia: 0.06, Mazda: 0.08, Honda: 0.08, Nissan: 0.06,
};
const DEFAULT_PREMIUM = 0.08;

export interface EstimatorInput extends VehicleQuery {
  /** Precio de compra en origen: ancla principal de la estimación. */
  purchasePrice?: number;
}

export function createEstimator(): PriceSource {
  return {
    name: "Estimación ImportaCoche",
    available: true,

    async fetchAveragePrice(query: EstimatorInput): Promise<PriceQuote | null> {
      if (!query.purchasePrice || query.purchasePrice <= 0) return null;

      const premium = BRAND_PREMIUM[query.brand] ?? DEFAULT_PREMIUM;
      let price = query.purchasePrice * (1 + premium);

      // Ajuste por kilometraje: ±1,5 % por cada 10.000 km de desviación
      // sobre la media esperada (15.000 km/año), con tope de ±12 %.
      if (query.year && query.mileageKm !== undefined) {
        const age = Math.max(1, new Date().getFullYear() - query.year);
        const expectedKm = age * 15000;
        const deviation = (expectedKm - query.mileageKm) / 10000;
        price *= 1 + Math.max(-0.12, Math.min(0.12, deviation * 0.015));
      }

      return {
        source: this.name,
        averagePrice: Math.round(price / 50) * 50, // redondeo comercial
        sampleSize: 0,
        isEstimate: true,
        note: `Estimación heurística (+${Math.round(premium * 100)} % prima de mercado ${query.brand || "genérica"}). Conecta fuentes reales para precios exactos.`,
      };
    },
  };
}
