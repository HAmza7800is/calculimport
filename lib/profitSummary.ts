/**
 * Agrupa las líneas de calculateImport() en categorías legibles
 * para el analizador de rentabilidad (UI de /rentabilidad).
 */
import type { ImportResult } from "./importCalc";

export interface ProfitCostGroup {
  label: string;
  amount: number;
  detail?: string;
}

export interface ProfitCostSummary {
  purchasePrice: number;
  transport: number;
  taxes: number;
  registration: number;
  administrative: number;
  grandTotal: number;
  groups: ProfitCostGroup[];
}

/** Clasifica cada línea del desglose de importación en una categoría. */
export function summarizeImportCosts(
  result: Pick<ImportResult, "lines" | "grandTotal">
): ProfitCostSummary {
  let purchasePrice = 0;
  let transport = 0;
  let taxes = 0;
  let registration = 0;
  let administrative = 0;

  for (const line of result.lines) {
    const c = line.concept.toLowerCase();
    const a = line.amount;

    if (c.includes("precio del vehículo")) {
      purchasePrice += a;
    } else if (c.includes("transporte") || c.includes("viaje")) {
      transport += a;
    } else if (
      c.startsWith("iva") ||
      c.startsWith("arancel") ||
      c.includes("impuesto de matriculación") ||
      c.includes("iedmt")
    ) {
      taxes += a;
    } else if (c.includes("tasa dgt") || c.includes("matriculación") && c.includes("tasa")) {
      registration += a;
    } else if (
      c.includes("gestoría") ||
      c.includes("itv") ||
      c.includes("homologación") ||
      c.includes("placas") ||
      c.includes("matrícula temporal")
    ) {
      administrative += a;
    } else if (a > 0) {
      // Líneas no clasificadas: sumar a administrativos
      administrative += a;
    }
  }

  const groups: ProfitCostGroup[] = [
    { label: "Precio de compra", amount: purchasePrice },
    { label: "Coste de transporte", amount: transport },
    { label: "Impuestos (IVA, IEDMT, arancel)", amount: taxes },
    { label: "Coste de matriculación (tasa DGT)", amount: registration },
    { label: "Gastos administrativos (ITV, placas, gestoría…)", amount: administrative },
    {
      label: "Precio final de importación",
      amount: result.grandTotal,
      detail: "Total en España antes de vender",
    },
  ];

  return {
    purchasePrice,
    transport,
    taxes,
    registration,
    administrative,
    grandTotal: result.grandTotal,
    groups,
  };
}
