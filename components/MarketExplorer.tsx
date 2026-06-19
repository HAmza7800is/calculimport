"use client";

/**
 * Explorador de inteligencia comercial: probabilidad de venta en todas
 * las ciudades registradas según el tipo de vehículo y rango de precio.
 *
 * El motor (lib/saleProbability.ts) es código puro compartido con el
 * servidor, así que el cálculo se hace en el navegador al instante
 * sobre los datos de mercado servidos por /api/market/cities.
 */
import { useEffect, useMemo, useState } from "react";
import {
  computeSaleProbability,
  SEGMENT_LABELS,
  type CityMarketData,
  type VehicleSegment,
} from "@/lib/saleProbability";

const PRICE_RANGES: { label: string; value: number }[] = [
  { label: "Hasta 10.000 €", value: 8000 },
  { label: "10.000 – 20.000 €", value: 15000 },
  { label: "20.000 – 35.000 €", value: 27000 },
  { label: "35.000 – 55.000 €", value: 45000 },
  { label: "55.000 – 80.000 €", value: 65000 },
  { label: "Más de 80.000 €", value: 95000 },
];

const LEVEL_STYLES = {
  alta: { bar: "bg-emerald-500/150", text: "text-emerald-400", chip: "bg-emerald-500/15 text-emerald-400" },
  media: { bar: "bg-amber-500/150", text: "text-amber-400", chip: "bg-amber-500/15 text-amber-400" },
  baja: { bar: "bg-red-500/150", text: "text-red-400", chip: "bg-red-500/15 text-red-400" },
} as const;

export default function MarketExplorer() {
  const [citiesData, setCitiesData] = useState<CityMarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState<VehicleSegment>("generalista");
  const [price, setPrice] = useState(27000);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/market/cities")
      .then((r) => r.json())
      .then((d) => setCitiesData(d.items ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return citiesData
      .filter((c) => !q || c.city.toLowerCase().includes(q) || c.province.toLowerCase().includes(q))
      .map((market) => computeSaleProbability({ market, price, segment }))
      .sort((a, b) => b.probability - a.probability);
  }, [citiesData, price, segment, query]);

  return (
    <div>
      <div className="card grid gap-4 p-6 sm:grid-cols-3">
        <div>
          <label className="label-field" htmlFor="me-segment">Tipo de vehículo</label>
          <select id="me-segment" className="input-field" value={segment}
            onChange={(e) => setSegment(e.target.value as VehicleSegment)}>
            {(Object.keys(SEGMENT_LABELS) as VehicleSegment[]).map((s) => (
              <option key={s} value={s}>{SEGMENT_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field" htmlFor="me-price">Rango de precio</label>
          <select id="me-price" className="input-field" value={price}
            onChange={(e) => setPrice(Number(e.target.value))}>
            {PRICE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field" htmlFor="me-q">Buscar ciudad o provincia</label>
          <input id="me-q" className="input-field" placeholder="Ej.: Valencia, Castellón…"
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <p className="mt-8 text-center text-white/55">Cargando datos de mercado…</p>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((p, i) => {
            const style = LEVEL_STYLES[p.level];
            const cityData = citiesData.find((c) => c.city === p.city);
            return (
              <article key={p.city} className="card p-6 animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-white">{p.city}</h2>
                    <p className="text-xs text-white/45">
                      {p.province} · {cityData ? cityData.population.toLocaleString("es-ES") : "—"} hab.
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${style.chip}`}>
                    {p.level}
                  </span>
                </div>
                <p className={`mt-4 text-3xl font-extrabold ${style.text}`}>{p.probability} %</p>
                <p className="text-xs font-medium uppercase tracking-wide text-white/45">Probabilidad de venta</p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${style.bar} transition-all duration-700`} style={{ width: `${p.probability}%` }} />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-white/55">{p.reasons.join(". ")}.</p>
              </article>
            );
          })}
          {results.length === 0 && (
            <p className="col-span-full text-center text-white/55">
              No hay ciudades que coincidan con la búsqueda. Las ciudades se gestionan desde el panel de administración.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
