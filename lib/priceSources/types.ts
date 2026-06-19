/**
 * Contratos de la arquitectura de fuentes de precios.
 *
 * Cada plataforma (Wallapop, Milanuncios, coches.net, AutoScout24,
 * Facebook Marketplace…) se modela como un "PriceSource" independiente.
 * Para conectar una fuente real en el futuro solo hay que implementar
 * esta interfaz y registrarla en lib/priceSources/index.ts — el resto
 * de la aplicación no cambia.
 */

/** Datos mínimos del vehículo para consultar precios de mercado. */
export interface VehicleQuery {
  brand: string;
  model: string;
  year?: number;
  mileageKm?: number;
  fuel?: string;
  powerPs?: number;
}

/** Resultado de una fuente de precios. */
export interface PriceQuote {
  /** Nombre de la plataforma (p. ej. "coches.net"). */
  source: string;
  /** Precio medio de venta encontrado/estimado, en euros. */
  averagePrice: number;
  /** Número de anuncios usados para la media (0 si es estimación). */
  sampleSize: number;
  /** true si el valor es una estimación heurística, no datos reales. */
  isEstimate: boolean;
  /** Nota visible para el usuario sobre el origen del dato. */
  note?: string;
}

/** Interfaz que debe implementar cada fuente de precios. */
export interface PriceSource {
  /** Nombre visible de la plataforma. */
  name: string;
  /**
   * false mientras la integración real no esté conectada: la fuente se
   * lista como "pendiente" pero no se consulta.
   */
  available: boolean;
  /**
   * Devuelve el precio medio para el vehículo, o null si la fuente no
   * tiene datos. No debe lanzar excepciones: ante un error, devolver null.
   */
  fetchAveragePrice(query: VehicleQuery): Promise<PriceQuote | null>;
}
