"use client";

import { useMemo, useState } from "react";
import { ITV_DIRECTORY } from "@/lib/itvData";

export default function ItvFinder() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ITV_DIRECTORY.filter((op) => {
      if (region && op.region !== region) return false;
      if (!q) return true;
      return (
        op.region.toLowerCase().includes(q) ||
        op.operator.toLowerCase().includes(q) ||
        op.stations.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, region]);

  return (
    <div>
      <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label-field" htmlFor="itv-q">Busca tu ciudad o provincia</label>
          <input
            id="itv-q"
            className="input-field"
            placeholder="Ej.: Gijón, Sevilla, Valencia…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="sm:w-72">
          <label className="label-field" htmlFor="itv-region">Comunidad autónoma</label>
          <select id="itv-region" className="input-field" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Todas</option>
            {ITV_DIRECTORY.map((op) => (
              <option key={op.region} value={op.region}>{op.region}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {filtered.map((op) => (
          <article key={op.region} className="card animate-fade-in p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">{op.region}</h2>
                <p className="mt-0.5 text-sm text-slate-600">{op.operator}</p>
              </div>
              <a href={op.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-4 py-2 text-sm">
                Pedir cita
              </a>
            </div>
            {op.notes && <p className="mt-3 rounded-lg bg-brand-50 p-2.5 text-xs text-brand-800">{op.notes}</p>}
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Estaciones principales</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {op.stations.map((s) => (
                <li key={s} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{s}</li>
              ))}
            </ul>
            {op.phone && <p className="mt-3 text-sm text-slate-500">Teléfono: {op.phone}</p>}
          </article>
        ))}
        {filtered.length === 0 && (
          <p className="text-slate-600">No hay resultados para esa búsqueda. Prueba con la provincia o la comunidad autónoma.</p>
        )}
      </div>
    </div>
  );
}
