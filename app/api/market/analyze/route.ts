/**
 * POST /api/market/analyze — analizador de rentabilidad de importación.
 *
 * Entrada:
 *   {
 *     vehicle: { brand, model, year?, mileageKm?, fuel?, powerPs? },
 *     importInput: ImportInput   // mismos campos que la calculadora
 *     cities?: string[]          // ciudades para la probabilidad de venta
 *   }
 *
 * Salida:
 *   {
 *     importCost: ImportResult,        // desglose completo de importación
 *     market: { quotes, averagePrice } // precio por plataforma + media
 *     profit, marginPct,               // beneficio y margen sobre coste
 *     probabilities: ProbabilityResult[]
 *   }
 *
 * Si el usuario está autenticado, el análisis queda en su historial.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculateImport, type ImportInput } from "@/lib/importCalc";
import { queryMarketPrices } from "@/lib/priceSources";
import { computeSaleProbability, inferSegment } from "@/lib/saleProbability";

export const runtime = "nodejs";

interface AnalyzeBody {
  vehicle?: {
    brand?: string;
    model?: string;
    year?: number;
    mileageKm?: number;
    fuel?: string;
    powerPs?: number;
  };
  importInput?: Partial<ImportInput>;
  cities?: string[];
}

export async function POST(req: NextRequest) {
  let body: AnalyzeBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const v = body.vehicle ?? {};
  const ii = body.importInput ?? {};
  const price = Number(ii.price);
  if (!Number.isFinite(price) || price <= 0) {
    return NextResponse.json({ error: "Indica el precio de compra del vehículo" }, { status: 400 });
  }

  // 1) Coste total de importación con la misma lógica que la calculadora.
  const importInput: ImportInput = {
    price,
    co2: Number(ii.co2) || 130,
    firstRegYear: Number(ii.firstRegYear) || v.year || new Date().getFullYear() - 4,
    isFiscallyNew: Boolean(ii.isFiscallyNew),
    fromEU: ii.fromEU === undefined ? true : Boolean(ii.fromEU),
    transportCost: Number(ii.transportCost) || 0,
    needsHomologation: Boolean(ii.needsHomologation),
    useAgency: Boolean(ii.useAgency),
    tempPlates: Boolean(ii.tempPlates),
    fuelType: (ii.fuelType as ImportInput["fuelType"]) || "gasolina",
  };
  const importCost = calculateImport(importInput);

  // 2) Precio medio de venta en España según las fuentes registradas.
  const market = await queryMarketPrices({
    brand: v.brand ?? "",
    model: v.model ?? "",
    year: v.year ?? importInput.firstRegYear,
    mileageKm: v.mileageKm,
    fuel: v.fuel,
    powerPs: v.powerPs,
    purchasePrice: price,
  });

  // 3) Beneficio y margen sobre el coste total importado.
  const profit = market.averagePrice !== null ? market.averagePrice - importCost.grandTotal : null;
  const marginPct =
    profit !== null && importCost.grandTotal > 0
      ? Math.round((profit / importCost.grandTotal) * 10000) / 100
      : null;

  // 4) Probabilidad de venta en las ciudades pedidas (o las de mayor población).
  const segment = inferSegment(market.averagePrice ?? price, v.powerPs);
  const cityRows = await prisma.cityMarket.findMany({
    where: body.cities?.length ? { city: { in: body.cities } } : undefined,
    orderBy: { population: "desc" },
    take: body.cities?.length ? undefined : 6,
  });
  const probabilities = cityRows.map((c) =>
    computeSaleProbability({
      market: { city: c.city, province: c.province, population: c.population, demandIndex: c.demandIndex },
      price: market.averagePrice ?? price,
      segment,
    })
  );

  // 5) Historial del usuario (si hay sesión); los fallos no rompen el análisis.
  try {
    const user = await getCurrentUser();
    if (user) {
      await prisma.searchHistory.create({
        data: {
          userId: user.id,
          kind: "rentabilidad",
          query: `${v.brand ?? ""} ${v.model ?? ""}`.trim() || `Vehículo ${price} €`,
        },
      });
    }
  } catch {
    // sin sesión o error de BD: el análisis se devuelve igualmente
  }

  return NextResponse.json({ importCost, market, profit, marginPct, segment, probabilities });
}
