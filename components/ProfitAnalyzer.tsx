"use client";

/**
 * Analizador de rentabilidad de importación.
 *
 * Flujo: el usuario describe el vehículo (o llega pre-rellenado desde la
 * calculadora vía parámetros de URL) → POST /api/market/analyze → se
 * muestra el coste final importado, el precio medio de venta por
 * plataforma, el beneficio potencial, el margen y la probabilidad de
 * venta por ciudad.
 */
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BarChart3 } from "lucide-react";
import { formatEUR, type FuelType } from "@/lib/importCalc";
import { summarizeImportCosts } from "@/lib/profitSummary";
import { useUser } from "@/components/UserContext";

interface Quote {
  source: string;
  averagePrice: number;
  sampleSize: number;
  isEstimate: boolean;
  note?: string;
}

interface Probability {
  city: string;
  province: string;
  probability: number;
  level: "alta" | "media" | "baja";
  reasons: string[];
}

interface AnalyzeResult {
  importCost: {
    grandTotal: number;
    totalTaxes: number;
    totalFees: number;
    lines: { concept: string; amount: number }[];
  };
  market: { quotes: Quote[]; averagePrice: number | null };
  profit: number | null;
  marginPct: number | null;
  segment: string;
  probabilities: Probability[];
}

const CURRENT_YEAR = new Date().getFullYear();

const LEVEL_STYLES: Record<Probability["level"], { bar: string; text: string }> = {
  alta: { bar: "bg-emerald-500/150", text: "text-emerald-400" },
  media: { bar: "bg-amber-500/150", text: "text-amber-400" },
  baja: { bar: "bg-red-500/150", text: "text-red-400" },
};

export default function ProfitAnalyzer() {
  const search = useSearchParams();
  const { user } = useUser();

  const [form, setForm] = useState({
    brand: search.get("brand") ?? "",
    model: search.get("model") ?? "",
    year: Number(search.get("year")) || CURRENT_YEAR - 4,
    mileageKm: Number(search.get("km")) || 80000,
    powerPs: Number(search.get("ps")) || 150,
    fuelType: (search.get("fuel") as FuelType) || "gasolina",
    price: Number(search.get("price")) || 25000,
    transportCost: 450,
    co2: Number(search.get("co2")) || 130,
    isFiscallyNew: false,
    fromEU: true,
    needsHomologation: false,
    useAgency: false,
    tempPlates: false,
  });

  const [allCities, setAllCities] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [saved, setSaved] = useState(false);

  // Lista de ciudades disponibles para el análisis de probabilidad.
  useEffect(() => {
    fetch("/api/market/cities")
      .then((r) => r.json())
      .then((d) => setAllCities((d.items ?? []).map((c: { city: string }) => c.city)))
      .catch(() => {});
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setResult(null);
    setSaved(false);
    try {
      const res = await fetch("/api/market/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle: {
            brand: form.brand,
            model: form.model,
            year: form.year,
            mileageKm: form.mileageKm,
            fuel: form.fuelType,
            powerPs: form.powerPs,
          },
          importInput: {
            price: form.price,
            co2: form.co2,
            firstRegYear: form.year,
            isFiscallyNew: form.isFiscallyNew,
            fromEU: form.fromEU,
            transportCost: form.transportCost,
            needsHomologation: form.needsHomologation,
            useAgency: form.useAgency,
            tempPlates: form.tempPlates,
            fuelType: form.fuelType,
          },
          cities: cities.length > 0 ? cities : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo completar el análisis");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    const res = await fetch("/api/saved/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Rentabilidad · ${form.brand} ${form.model}`.trim(),
        inputJson: JSON.stringify(form),
        resultJson: JSON.stringify({
          grandTotal: result.importCost.grandTotal,
          averagePrice: result.market.averagePrice,
          profit: result.profit,
          marginPct: result.marginPct,
        }),
      }),
    });
    if (res.ok) setSaved(true);
    else setError("Inicia sesión para guardar el análisis en tu cuenta");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {/* Formulario */}
      <section className="card h-fit p-6 sm:p-8 lg:col-span-2">
        <h2 className="text-xl font-bold text-white">Vehículo a analizar</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field" htmlFor="pa-brand">Marca</label>
            <input id="pa-brand" className="input-field" value={form.brand} placeholder="Volkswagen"
              onChange={(e) => set("brand", e.target.value)} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-model">Modelo</label>
            <input id="pa-model" className="input-field" value={form.model} placeholder="Golf 8 R"
              onChange={(e) => set("model", e.target.value)} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-year">Año</label>
            <input id="pa-year" type="number" min={1990} max={CURRENT_YEAR} className="input-field" value={form.year}
              onChange={(e) => set("year", Number(e.target.value))} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-km">Kilómetros</label>
            <input id="pa-km" type="number" min={0} className="input-field" value={form.mileageKm}
              onChange={(e) => set("mileageKm", Number(e.target.value))} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-ps">Potencia (CV)</label>
            <input id="pa-ps" type="number" min={0} className="input-field" value={form.powerPs}
              onChange={(e) => set("powerPs", Number(e.target.value))} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-fuel">Combustible</label>
            <select id="pa-fuel" className="input-field" value={form.fuelType}
              onChange={(e) => set("fuelType", e.target.value as FuelType)}>
              <option value="gasolina">Gasolina</option>
              <option value="diesel">Diésel</option>
              <option value="hibrido">Híbrido</option>
              <option value="phev">Híbrido enchufable</option>
              <option value="electrico">Eléctrico</option>
            </select>
          </div>
          <div>
            <label className="label-field" htmlFor="pa-price">Precio de compra (€)</label>
            <input id="pa-price" type="number" min={0} className="input-field" value={form.price}
              onChange={(e) => set("price", Number(e.target.value))} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-transport">Transporte (€)</label>
            <input id="pa-transport" type="number" min={0} className="input-field" value={form.transportCost}
              onChange={(e) => set("transportCost", Number(e.target.value))} />
          </div>
          <div>
            <label className="label-field" htmlFor="pa-co2">CO₂ (g/km)</label>
            <input id="pa-co2" type="number" min={0} className="input-field" value={form.co2}
              onChange={(e) => set("co2", Number(e.target.value))} />
          </div>
        </div>

        <fieldset className="mt-4 grid gap-2">
          <legend className="sr-only">Opciones de importación</legend>
          {(
            [
              ["fromEU", "Procede de la UE"],
              ["isFiscallyNew", "Nuevo a efectos fiscales"],
              ["needsHomologation", "Necesita homologación"],
              ["useAgency", "Incluir gestoría (+250 €)"],
            ] as [keyof typeof form, string][]
          ).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm text-white/80">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={Boolean(form[key])}
                onChange={(e) => set(key, e.target.checked as never)} />
              {label}
            </label>
          ))}
        </fieldset>

        <div className="mt-5">
          <label className="label-field" htmlFor="pa-cities">Ciudades para probabilidad de venta</label>
          <select
            id="pa-cities"
            className="input-field"
            value=""
            onChange={(e) => {
              const c = e.target.value;
              if (c && !cities.includes(c)) setCities((prev) => [...prev, c]);
            }}
          >
            <option value="">Añadir ciudad… (vacío = las 6 mayores)</option>
            {allCities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {cities.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {cities.map((c) => (
                <li key={c}>
                  <button
                    className="rounded-full bg-[#3b9dff]/15 px-3 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-200"
                    onClick={() => setCities((prev) => prev.filter((x) => x !== c))}
                    title="Quitar ciudad"
                  >
                    {c} ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button className="btn-primary mt-6 w-full" onClick={handleAnalyze} disabled={loading}>
          {loading ? "Analizando…" : "Analizar rentabilidad"}
        </button>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>}
      </section>

      {/* Resultado */}
      <section className="space-y-6 lg:col-span-3">
        {!result && !loading && (
          <div className="card p-10 text-center text-white/55">
            <BarChart3 className="mx-auto h-12 w-12 text-white/35" strokeWidth={1.25} aria-hidden />
            <p className="mt-3 font-medium">Describe el vehículo y pulsa «Analizar rentabilidad».</p>
            <p className="mt-1 text-sm">Verás el coste final importado, el precio medio de venta en España, el beneficio potencial y dónde es más fácil venderlo.</p>
          </div>
        )}

        {result && (
          <>
            {/* Título del vehículo */}
            {(form.brand || form.model) && (
              <div className="animate-fade-up">
                <h2 className="text-2xl font-extrabold text-white">
                  {form.brand} {form.model}
                  {form.year && <span className="text-lg font-normal text-white/55"> · {form.year}</span>}
                </h2>
              </div>
            )}

            {/* Resumen principal */}
            <div className="card overflow-hidden animate-fade-up">
              <div className="grid sm:grid-cols-3">
                <div className="bg-black p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/45">Precio final importado</p>
                  <p className="mt-1 text-3xl font-extrabold">{formatEUR(result.importCost.grandTotal)}</p>
                  <p className="mt-1 text-xs text-white/45">
                    Impuestos {formatEUR(result.importCost.totalTaxes)} · Trámites {formatEUR(result.importCost.totalFees)}
                  </p>
                </div>
                <div className="bg-brand-700 p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-200">Precio medio de venta</p>
                  <p className="mt-1 text-3xl font-extrabold">
                    {result.market.averagePrice !== null ? formatEUR(result.market.averagePrice) : "—"}
                  </p>
                  <p className="mt-1 text-xs text-brand-200">Media de {result.market.quotes.length} plataformas</p>
                </div>
                <div className={`p-6 text-white ${result.profit !== null && result.profit >= 0 ? "bg-emerald-600" : "bg-red-600"}`}>
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Beneficio potencial</p>
                  <p className="mt-1 text-3xl font-extrabold">
                    {result.profit !== null ? formatEUR(result.profit) : "—"}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    Margen: {result.marginPct !== null ? `${result.marginPct.toLocaleString("es-ES")} %` : "—"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <p className="text-xs text-white/55">
                  Segmento detectado: <span className="font-semibold text-white/80">{result.segment}</span> ·
                  Precios estimados — conecta fuentes reales en <code className="rounded bg-white/10 px-1">lib/priceSources/</code>
                </p>
                <button className="btn-secondary px-4 py-2 text-sm" onClick={handleSave} disabled={saved}>
                  {saved ? "✓ Guardado en tu cuenta" : user ? "Guardar análisis" : "Guardar (requiere sesión)"}
                </button>
              </div>
            </div>

            {/* Desglose de costes de importación */}
            <div className="card p-6 animate-fade-up">
              <h3 className="font-bold text-white">Desglose del precio final importado</h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {summarizeImportCosts(result.importCost).groups.map((g) => (
                  <li key={g.label} className="flex items-start justify-between gap-4 py-2.5">
                    <div>
                      <p className={`text-sm font-medium ${g.label.includes("final") ? "text-[#3b9dff]" : "text-white/90"}`}>
                        {g.label}
                      </p>
                      {g.detail && <p className="mt-0.5 text-xs text-white/55">{g.detail}</p>}
                    </div>
                    <p className={`whitespace-nowrap text-sm font-semibold ${g.label.includes("final") ? "text-[#3b9dff]" : "text-white"}`}>
                      {formatEUR(g.amount)}
                    </p>
                  </li>
                ))}
              </ul>
              <details className="mt-3 text-xs text-white/55">
                <summary className="cursor-pointer font-medium text-white/65">Ver todas las líneas del cálculo</summary>
                <ul className="mt-2 space-y-1 pl-1">
                  {result.importCost.lines.map((l) => (
                    <li key={l.concept}>{l.concept}: {formatEUR(l.amount)}</li>
                  ))}
                </ul>
              </details>
            </div>

            {/* Precios por plataforma */}
            <div className="card p-6 animate-fade-up">
              <h3 className="font-bold text-white">Precio medio de venta por plataforma</h3>
              <ul className="mt-4 divide-y divide-slate-100">
                {result.market.quotes.map((q) => (
                  <li key={q.source} className="flex items-start justify-between gap-4 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-white/90">{q.source}</p>
                      {q.note && <p className="mt-0.5 text-xs text-white/55">{q.note}</p>}
                    </div>
                    <p className="whitespace-nowrap text-sm font-semibold text-white">
                      {formatEUR(q.averagePrice)}
                      {q.isEstimate && <span className="ml-1.5 align-middle text-[10px] font-bold uppercase text-amber-600">est.</span>}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Probabilidad de venta */}
            <div className="card p-6 animate-fade-up">
              <h3 className="font-bold text-white">Probabilidad de venta por ciudad</h3>
              <p className="mt-1 text-xs text-white/55">
                Estimación según población, demanda local, segmento y precio. Datos editables desde el panel de administración.
              </p>
              <ul className="mt-5 space-y-4">
                {result.probabilities.map((p) => {
                  const style = LEVEL_STYLES[p.level];
                  return (
                    <li key={p.city}>
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-semibold text-white/90">
                          {p.city} <span className="text-xs font-normal text-white/45">({p.province})</span>
                        </p>
                        <p className={`text-lg font-extrabold ${style.text}`}>{p.probability} %</p>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${style.bar} transition-all duration-700`}
                          style={{ width: `${p.probability}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-white/55">{p.reasons.join(" · ")}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
