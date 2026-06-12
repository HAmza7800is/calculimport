export type FuelType = "gasolina" | "diesel" | "hibrido" | "phev" | "electrico";

export interface ImportInput {
  /** Precio de compra del vehículo en origen (EUR) */
  price: number;
  /** Emisiones oficiales de CO2 en g/km (WLTP) */
  co2: number;
  /** Año de primera matriculación */
  firstRegYear: number;
  /** ¿Es "nuevo" a efectos fiscales? (<6 meses o <6.000 km) */
  isFiscallyNew: boolean;
  /** ¿Procede de un país de la UE? */
  fromEU: boolean;
  /** Coste de transporte / viaje para traerlo (EUR) */
  transportCost: number;
  /** ¿Necesita homologación / ficha técnica reducida? */
  needsHomologation: boolean;
  /** ¿Contratar gestoría? */
  useAgency: boolean;
  /** ¿Solicitar matrícula temporal (placas verdes)? */
  tempPlates: boolean;
  fuelType: FuelType;
}

export interface CostLine {
  concept: string;
  amount: number;
  note?: string;
  /** Enlace a la página oficial del trámite o tasa */
  link?: string;
}

export interface ImportResult {
  lines: CostLine[];
  totalTaxes: number;
  totalFees: number;
  grandTotal: number;
  iedmtRate: number;
  taxableBase: number;
}

/**
 * Tramos del Impuesto Especial sobre Determinados Medios de Transporte
 * (IEDMT, "impuesto de matriculación") según emisiones WLTP — Ley 38/1992.
 */
export function iedmtRate(co2: number, fuelType: FuelType): number {
  if (fuelType === "electrico") return 0;
  if (co2 <= 120) return 0;
  if (co2 <= 159) return 4.75;
  if (co2 <= 199) return 9.75;
  return 14.75;
}

/**
 * Porcentajes de depreciación por antigüedad usados por Hacienda
 * (Orden de valoración de medios de transporte usados).
 */
export function depreciationFactor(firstRegYear: number, now = new Date()): number {
  const age = Math.max(0, now.getFullYear() - firstRegYear);
  const table: [number, number][] = [
    [1, 1.0],
    [2, 0.84],
    [3, 0.67],
    [4, 0.56],
    [5, 0.47],
    [6, 0.39],
    [7, 0.34],
    [8, 0.28],
    [9, 0.24],
    [10, 0.19],
    [11, 0.17],
    [12, 0.13],
  ];
  for (const [maxAge, factor] of table) {
    if (age < maxAge) return factor;
  }
  return 0.1;
}

/** Tasas oficiales aproximadas (DGT 2024-2025, revisables cada año). */
export const FEES = {
  dgtRegistration: 99.77, // Tasa 1.1 DGT matriculación ordinaria
  plates: 45, // Juego de placas acrílicas (precio medio de mercado)
  tempPlatesFee: 20.61, // Tasa 1.4 DGT permiso temporal particulares (placas verdes)
  itvImport: 120, // ITV previa a matriculación de vehículo importado (medio)
  homologation: 250, // Ficha técnica reducida + laboratorio (medio)
  agency: 250, // Gestoría especializada (medio)
  customsDutyRate: 0.1, // Arancel UE para turismos de país tercero (10 %)
};

export function calculateImport(input: ImportInput): ImportResult {
  const lines: CostLine[] = [];
  const rate = iedmtRate(input.co2, input.fuelType);

  lines.push({ concept: "Precio del vehículo", amount: input.price });
  if (input.transportCost > 0) {
    lines.push({ concept: "Transporte / viaje de recogida", amount: input.transportCost });
  }

  let customsDuty = 0;
  let iva = 0;

  if (!input.fromEU) {
    customsDuty = (input.price + input.transportCost) * FEES.customsDutyRate;
    lines.push({
      concept: "Arancel de aduana (10 %)",
      amount: customsDuty,
      note: "Vehículos procedentes de fuera de la UE",
    });
    iva = (input.price + input.transportCost + customsDuty) * 0.21;
    lines.push({
      concept: "IVA de importación (21 %)",
      amount: iva,
      note: "Se liquida en aduana sobre valor + transporte + arancel",
    });
  } else if (input.isFiscallyNew) {
    iva = input.price * 0.21;
    lines.push({
      concept: "IVA adquisición intracomunitaria (21 %)",
      amount: iva,
      note: "Vehículo nuevo a efectos fiscales: se paga en España (modelo 309)",
    });
  } else {
    lines.push({
      concept: "IVA en España",
      amount: 0,
      note: "Vehículo usado de la UE: el IVA se pagó en origen, no se repite en España",
    });
  }

  // Base imponible del IEDMT: valor de mercado del vehículo. Hacienda lo
  // contrasta con sus tablas de valoración (precio de nuevo × % por antigüedad),
  // por lo que usamos el precio de compra como mejor estimación.
  const taxableBase = input.price;
  const iedmt = (taxableBase * rate) / 100;
  lines.push({
    concept: `Impuesto de matriculación IEDMT (${rate.toFixed(2)} %)`,
    amount: iedmt,
    note:
      rate === 0
        ? "Exento: emisiones ≤ 120 g/km CO₂ (o eléctrico)"
        : `Base imponible estimada: ${formatEUR(taxableBase)} (valor según tablas de Hacienda)`,
  });

  lines.push({
    concept: "Tasa DGT de matriculación",
    amount: FEES.dgtRegistration,
    note: "Tasa 1.1 — matriculación ordinaria · pulsa el importe para ir a la DGT",
    link: "https://sede.dgt.gob.es/es/vehiculos/matriculaciones-de-vehiculos/matriculacion-ordinaria/",
  });
  lines.push({ concept: "Juego de placas definitivas", amount: FEES.plates });

  if (input.tempPlates) {
    lines.push({
      concept: "Matrícula temporal (placas verdes)",
      amount: FEES.tempPlatesFee,
      note: "Tasa 1.4 — permiso temporal de circulación · pulsa el importe para ir a la DGT",
      link: "https://sede.dgt.gob.es/es/vehiculos/matriculaciones-de-vehiculos/matricula-temporal-placas-verdes/",
    });
  }

  lines.push({
    concept: "ITV previa a matriculación",
    amount: FEES.itvImport,
    note: "Inspección de identificación del vehículo importado",
  });

  if (input.needsHomologation) {
    lines.push({
      concept: "Homologación / ficha técnica reducida",
      amount: FEES.homologation,
      note: "Necesaria si el vehículo carece de CoC o tiene modificaciones",
    });
  }

  if (input.useAgency) {
    lines.push({ concept: "Gestoría especializada", amount: FEES.agency });
  }

  const totalTaxes = customsDuty + iva + iedmt;
  const totalFees = lines
    .filter(
      (l) =>
        !["Precio del vehículo", "Transporte / viaje de recogida"].includes(l.concept) &&
        !l.concept.startsWith("IVA") &&
        !l.concept.startsWith("Arancel") &&
        !l.concept.startsWith("Impuesto de matriculación")
    )
    .reduce((s, l) => s + l.amount, 0);
  const grandTotal = lines.reduce((s, l) => s + l.amount, 0);

  return { lines, totalTaxes, totalFees, grandTotal, iedmtRate: rate, taxableBase };
}

export function formatEUR(n: number): string {
  return n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
}
