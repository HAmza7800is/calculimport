"use client";

import { useEffect, useRef, useState } from "react";
import { formatEUR } from "@/lib/importCalc";
import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";

interface GeoPoint {
  name: string;
  lat: number;
  lon: number;
}

interface RouteOption {
  index: number;
  distanceKm: number;
  durationMin: number;
  polyline: [number, number][];
}

const ROUTE_COLORS = ["#1d60f1", "#f59e0b", "#10b981"];

function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export default function RoutePlanner() {
  const [fromQuery, setFromQuery] = useState("Múnich, Alemania");
  const [toQuery, setToQuery] = useState("Madrid, España");
  const [avoidTolls, setAvoidTolls] = useState(false);
  const [consumption, setConsumption] = useState(6.5); // l/100km
  const [fuelPrice, setFuelPrice] = useState(1.65); // €/l
  const [tollRate, setTollRate] = useState(4.5); // €/100km en tramos de pago (media FR/ES)

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selected, setSelected] = useState(0);
  const [endpoints, setEndpoints] = useState<{ from: GeoPoint; to: GeoPoint } | null>(null);
  const [savedRoute, setSavedRoute] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<Leaflet.Map | null>(null);
  const layerGroup = useRef<Leaflet.LayerGroup | null>(null);

  // Inicializar el mapa solo en cliente
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!mapRef.current || leafletMap.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current || leafletMap.current) return;
      const map = L.map(mapRef.current).setView([44.5, 3.0], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);
      leafletMap.current = map;
      layerGroup.current = L.layerGroup().addTo(map);
    })();
    return () => {
      cancelled = true;
      leafletMap.current?.remove();
      leafletMap.current = null;
    };
  }, []);

  // Pintar rutas cuando cambian
  useEffect(() => {
    (async () => {
      const map = leafletMap.current;
      const group = layerGroup.current;
      if (!map || !group) return;
      const L = (await import("leaflet")).default;
      group.clearLayers();
      if (routes.length === 0 || !endpoints) return;

      routes.forEach((r) => {
        L.polyline(r.polyline, {
          color: ROUTE_COLORS[r.index % ROUTE_COLORS.length],
          weight: r.index === selected ? 6 : 3,
          opacity: r.index === selected ? 0.95 : 0.5,
        }).addTo(group);
      });

      for (const p of [endpoints.from, endpoints.to]) {
        L.circleMarker([p.lat, p.lon], {
          radius: 8,
          color: "#142456",
          fillColor: "#3380fc",
          fillOpacity: 1,
          weight: 2,
        })
          .bindTooltip(p.name.split(",")[0])
          .addTo(group);
      }

      const sel = routes.find((r) => r.index === selected) ?? routes[0];
      map.fitBounds(L.latLngBounds(sel.polyline), { padding: [30, 30] });
    })();
  }, [routes, selected, endpoints]);

  async function geocode(q: string): Promise<GeoPoint> {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Error de geocodificación");
    if (!data.results?.length) throw new Error(`No se encontró «${q}»`);
    return data.results[0];
  }

  async function handleCalculate() {
    setLoading(true);
    setError(null);
    setRoutes([]);
    try {
      const [from, to] = await Promise.all([geocode(fromQuery), geocode(toQuery)]);
      setEndpoints({ from, to });
      const res = await fetch("/api/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, avoidTolls }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al calcular la ruta");
      setRoutes(data.routes);
      setSelected(0);
      setSavedRoute(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  function costs(r: RouteOption) {
    const fuel = (r.distanceKm / 100) * consumption * fuelPrice;
    const tolls = avoidTolls ? 0 : (r.distanceKm / 100) * tollRate;
    return { fuel, tolls, total: fuel + tolls };
  }

  /** Guarda la ruta seleccionada en la cuenta del usuario. */
  async function handleSaveRoute() {
    const route = routes.find((r) => r.index === selected) ?? routes[0];
    if (!route || !endpoints) return;
    setSaveError(null);
    const c = costs(route);
    const res = await fetch("/api/saved/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fromName: endpoints.from.name.split(",")[0],
        toName: endpoints.to.name.split(",")[0],
        // No se guarda la polilínea completa (puede ocupar cientos de KB):
        // con los puntos extremos la ruta se puede recalcular al instante.
        dataJson: JSON.stringify({
          distanceKm: Math.round(route.distanceKm),
          durationMin: Math.round(route.durationMin),
          fuelCost: Math.round(c.fuel * 100) / 100,
          tollCost: Math.round(c.tolls * 100) / 100,
          totalCost: Math.round(c.total * 100) / 100,
          avoidTolls,
          from: endpoints.from,
          to: endpoints.to,
        }),
      }),
    });
    if (res.ok) setSavedRoute(true);
    else setSaveError("Inicia sesión para guardar tus rutas");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-2">
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Origen y destino</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label-field" htmlFor="from">Origen</label>
              <input id="from" className="input-field" value={fromQuery}
                onChange={(e) => setFromQuery(e.target.value)} placeholder="Múnich, Alemania" />
            </div>
            <div>
              <label className="label-field" htmlFor="to">Destino</label>
              <input id="to" className="input-field" value={toQuery}
                onChange={(e) => setToQuery(e.target.value)} placeholder="Madrid, España" />
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#3b9dff]/20 p-3 text-sm font-medium text-white/80">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={avoidTolls}
                onChange={(e) => setAvoidTolls(e.target.checked)} />
              Evitar peajes
            </label>
          </div>

          <h3 className="mt-6 font-semibold text-white">Consumo y precios</h3>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div>
              <label className="label-field" htmlFor="cons">l/100 km</label>
              <input id="cons" type="number" step={0.1} min={0} className="input-field" value={consumption}
                onChange={(e) => setConsumption(Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field" htmlFor="fprice">€/litro</label>
              <input id="fprice" type="number" step={0.01} min={0} className="input-field" value={fuelPrice}
                onChange={(e) => setFuelPrice(Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field" htmlFor="toll">Peaje €/100 km</label>
              <input id="toll" type="number" step={0.5} min={0} className="input-field" value={tollRate}
                onChange={(e) => setTollRate(Number(e.target.value))} />
            </div>
          </div>

          <button className="btn-primary mt-6 w-full" onClick={handleCalculate} disabled={loading}>
            {loading ? "Calculando ruta…" : "Calcular ruta"}
          </button>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>
          )}
        </section>

        {routes.length > 0 && (
          <section className="space-y-3">
            {routes.map((r) => {
              const c = costs(r);
              const active = r.index === selected;
              return (
                <button
                  key={r.index}
                  onClick={() => setSelected(r.index)}
                  className={`card w-full p-5 text-left transition-all ${active ? "ring-2 ring-brand-500" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-white">
                      <span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ backgroundColor: ROUTE_COLORS[r.index % ROUTE_COLORS.length] }} />
                      {r.index === 0 ? "Ruta recomendada" : `Alternativa ${r.index}`}
                    </p>
                    <p className="text-lg font-extrabold text-[#3b9dff]">{formatEUR(c.total)}</p>
                  </div>
                  <p className="mt-1 text-sm text-white/65">
                    {r.distanceKm.toFixed(0)} km · {formatDuration(r.durationMin)} · combustible {formatEUR(c.fuel)}
                    {!avoidTolls && <> · peajes aprox. {formatEUR(c.tolls)}</>}
                  </p>
                </button>
              );
            })}
            <button className="btn-secondary w-full py-2.5 text-sm" onClick={handleSaveRoute} disabled={savedRoute}>
              {savedRoute ? "✓ Ruta guardada en tu cuenta" : "Guardar ruta seleccionada"}
            </button>
            {saveError && (
              <p role="alert" className="rounded-xl bg-amber-500/15 p-3 text-center text-xs text-amber-400">{saveError}</p>
            )}
            <p className="text-xs leading-relaxed text-white/55">
              Rutas calculadas con OpenStreetMap/OSRM. El coste de peaje es una estimación media
              por km (ajustable arriba): Alemania no cobra peaje a turismos, Francia ≈ 7-9 €/100 km
              de autopista y España depende del tramo.
            </p>
          </section>
        )}
      </div>

      <div className="lg:col-span-3">
        <div ref={mapRef} className="leaflet-map card" role="application" aria-label="Mapa de la ruta" />
      </div>
    </div>
  );
}
