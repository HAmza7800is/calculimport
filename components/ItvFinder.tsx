"use client";

/**
 * Buscador de ITV con tiempos de espera en vivo.
 *
 * Los tiempos de espera por ciudad provienen de /api/itv/wait (tabla
 * CityWaitTime, gestionada desde el panel /admin y preparada para
 * actualizarse desde una fuente externa). Cada ciudad muestra su espera
 * media en días y el nivel de saturación con un código de color.
 *
 * Al pulsar "Pedir cita" se registra la visita en el historial de citas
 * del usuario autenticado (si no hay sesión, simplemente se abre la web
 * oficial del operador).
 */
import { useEffect, useMemo, useState } from "react";
import { ITV_DIRECTORY } from "@/lib/itvData";

interface WaitInfo {
  city: string;
  region: string;
  waitDays: number;
  saturation: "BAJA" | "MEDIA" | "ALTA";
}

const SATURATION_STYLES: Record<WaitInfo["saturation"], { chip: string; dot: string; label: string }> = {
  BAJA: { chip: "bg-emerald-500/15 text-emerald-400", dot: "bg-emerald-500/150", label: "baja" },
  MEDIA: { chip: "bg-amber-500/15 text-amber-400", dot: "bg-amber-500/150", label: "media" },
  ALTA: { chip: "bg-red-500/15 text-red-400", dot: "bg-red-500/150", label: "alta" },
};

export default function ItvFinder() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [waits, setWaits] = useState<Map<string, WaitInfo>>(new Map());

  useEffect(() => {
    fetch("/api/itv/wait")
      .then((r) => r.json())
      .then((d) => {
        const map = new Map<string, WaitInfo>();
        for (const item of d.items ?? []) map.set(item.city.toLowerCase(), item);
        setWaits(map);
      })
      .catch(() => {});
  }, []);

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

  /** Espera media de la región: media de sus ciudades con datos. */
  function regionAverage(stations: string[]): number | null {
    const days = stations
      .map((s) => waits.get(s.toLowerCase())?.waitDays)
      .filter((d): d is number => d !== undefined);
    if (days.length === 0) return null;
    return Math.round(days.reduce((a, b) => a + b, 0) / days.length);
  }

  /** Registra la cita en el historial del usuario (silencioso sin sesión). */
  function recordAppointment(opRegion: string, city?: string) {
    fetch("/api/saved/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ region: opRegion, city: city ?? opRegion, notes: "Acceso al sistema oficial de cita previa" }),
    }).catch(() => {});
  }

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

      {/* Leyenda de saturación */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/55">
        <span className="font-medium">Saturación de citas:</span>
        {(Object.keys(SATURATION_STYLES) as WaitInfo["saturation"][]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${SATURATION_STYLES[s].dot}`} />
            {SATURATION_STYLES[s].label}
          </span>
        ))}
        <span className="text-white/45">· Datos actualizables desde el panel de administración</span>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {filtered.map((op) => {
          const avg = regionAverage(op.stations);
          return (
            <article key={op.region} className="card animate-fade-in p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-white">{op.region}</h2>
                  <p className="mt-0.5 text-sm text-white/65">{op.operator}</p>
                  {avg !== null && (
                    <p className="mt-1.5 text-sm font-semibold text-[#3b9dff]">
                      Espera media: {avg} días
                    </p>
                  )}
                </div>
                <a
                  href={op.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary px-4 py-2 text-sm"
                  onClick={() => recordAppointment(op.region)}
                >
                  Pedir cita
                </a>
              </div>
              {op.notes && <p className="mt-3 rounded-lg bg-[#3b9dff]/10 p-2.5 text-xs text-brand-800">{op.notes}</p>}
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-white/45">
                Estaciones principales y espera de cita
              </p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {op.stations.map((s) => {
                  const info = waits.get(s.toLowerCase());
                  if (!info) {
                    return (
                      <li key={s} className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/65">{s}</li>
                    );
                  }
                  const style = SATURATION_STYLES[info.saturation];
                  return (
                    <li
                      key={s}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.chip}`}
                      title={`${s}: espera media ${info.waitDays} días · saturación ${style.label}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {s} · {info.waitDays} d
                    </li>
                  );
                })}
              </ul>
              {op.phone && <p className="mt-3 text-sm text-white/55">Teléfono: {op.phone}</p>}
            </article>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-white/65">No hay resultados para esa búsqueda. Prueba con la provincia o la comunidad autónoma.</p>
        )}
      </div>
    </div>
  );
}
