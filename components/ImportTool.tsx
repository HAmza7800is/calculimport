"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ExtractedVehicle } from "@/lib/adParser";
import { calculateImport, formatEUR, type FuelType, type ImportInput } from "@/lib/importCalc";
import { useUser } from "@/components/UserContext";

const CURRENT_YEAR = new Date().getFullYear();

export default function ImportTool() {
  const { user } = useUser();
  const [adUrl, setAdUrl] = useState("");
  const [adText, setAdText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ExtractedVehicle | null>(null);
  const [textOpen, setTextOpen] = useState(false);
  const [savedCalc, setSavedCalc] = useState(false);
  const [savedVehicle, setSavedVehicle] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [form, setForm] = useState<ImportInput>({
    price: 25000,
    co2: 130,
    firstRegYear: CURRENT_YEAR - 4,
    isFiscallyNew: false,
    fromEU: true,
    transportCost: 450,
    needsHomologation: false,
    useAgency: false,
    tempPlates: false,
    fuelType: "gasolina",
  });

  const result = useMemo(() => calculateImport(form), [form]);

  /** Enlace desde la portada: /importar#gestoria */
  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash !== "#gestoria") return;
    setForm((f) => ({ ...f, useAgency: true }));
    requestAnimationFrame(() => {
      document.getElementById("gestoria")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, []);

  function set<K extends keyof ImportInput>(key: K, value: ImportInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSavedCalc(false); // el cálculo cambió: permitir guardarlo de nuevo
  }

  async function handleExtract(urlOverride?: string) {
    const url = (urlOverride ?? adUrl).trim();
    setExtracting(true);
    setExtractError(null);
    setExtracted(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url || undefined, text: adText.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExtractError(data.error ?? "No se pudo analizar el anuncio.");
        // Si el portal bloquea la lectura, abrimos el campo de texto como alternativa
        if (data.fallback === "texto") setTextOpen(true);
        return;
      }
      const v: ExtractedVehicle = data.vehicle;
      setExtracted(v);
      setSavedVehicle(false);
      setForm((f) => ({
        ...f,
        price: v.price ?? f.price,
        co2: v.co2 ?? f.co2,
        firstRegYear: v.firstRegYear ?? f.firstRegYear,
        fuelType: (v.fuel as FuelType) ?? f.fuelType,
        isFiscallyNew:
          v.firstRegYear !== undefined && v.mileageKm !== undefined
            ? v.firstRegYear >= CURRENT_YEAR && v.mileageKm < 6000
            : f.isFiscallyNew,
      }));
      // En móvil, lleva al usuario directamente al precio final calculado
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setTimeout(() => {
          document.getElementById("resultado")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    } catch {
      setExtractError("Error de red al analizar el anuncio.");
    } finally {
      setExtracting(false);
    }
  }

  /** Guarda el cálculo actual en la cuenta del usuario. */
  async function handleSaveCalculation() {
    setSaveError(null);
    const res = await fetch("/api/saved/calculations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: extracted?.title ?? `Importación ${formatEUR(form.price)}`,
        inputJson: JSON.stringify(form),
        resultJson: JSON.stringify({ grandTotal: result.grandTotal, totalTaxes: result.totalTaxes, totalFees: result.totalFees }),
      }),
    });
    if (res.ok) setSavedCalc(true);
    else setSaveError("Inicia sesión para guardar tus cálculos");
  }

  /** Guarda el vehículo analizado en la cuenta del usuario. */
  async function handleSaveVehicle() {
    if (!extracted) return;
    setSaveError(null);
    const res = await fetch("/api/saved/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: extracted.title ?? "Vehículo analizado",
        sourceUrl: extracted.sourceUrl,
        dataJson: JSON.stringify(extracted),
      }),
    });
    if (res.ok) setSavedVehicle(true);
    else setSaveError("Inicia sesión para guardar vehículos");
  }

  /** Enlace a /rentabilidad con el vehículo pre-rellenado. */
  function profitHref(): string {
    const p = new URLSearchParams();
    if (extracted?.brand) p.set("brand", extracted.brand);
    if (extracted?.model) p.set("model", extracted.model);
    if (extracted?.firstRegYear) p.set("year", String(extracted.firstRegYear));
    if (extracted?.mileageKm) p.set("km", String(extracted.mileageKm));
    if (extracted?.powerPs) p.set("ps", String(extracted.powerPs));
    p.set("price", String(form.price));
    p.set("co2", String(form.co2));
    p.set("fuel", form.fuelType);
    return `/rentabilidad?${p.toString()}`;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {/* Columna izquierda: extractor + formulario */}
      <div className="space-y-6 lg:col-span-3">
        {/* Extractor */}
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">1 · Pega el anuncio</h2>
          <p className="mt-1 text-sm text-white/65">
            Compatible con mobile.de, AutoScout24, coches.net, Wallapop, Milanuncios, Kleinanzeigen,
            Leboncoin y más portales europeos. El analizador extrae precio, matriculación, kilómetros,
            potencia, combustible, cambio, CO₂ y equipamiento.
          </p>
          <div className="mt-4 space-y-3">
            <input
              type="url"
              inputMode="url"
              className="input-field"
              placeholder="https://suchen.mobile.de/fahrzeuge/details.html?id=…"
              value={adUrl}
              onChange={(e) => setAdUrl(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text").trim();
                if (/^https:\/\//i.test(pasted)) {
                  setAdUrl(pasted);
                  // Analiza automáticamente nada más pegar el enlace
                  setTimeout(() => handleExtract(pasted), 0);
                }
              }}
              aria-label="URL del anuncio"
            />
            <details
              className="rounded-xl border border-[#3b9dff]/20 p-3 text-sm"
              open={textOpen}
              onToggle={(e) => setTextOpen(e.currentTarget.open)}
            >
              <summary className="cursor-pointer font-medium text-white/80">
                ¿El portal bloquea la lectura? Pega aquí el texto del anuncio
              </summary>
              <textarea
                className="input-field mt-3 min-h-28"
                placeholder="Copia y pega aquí la descripción completa del anuncio…"
                value={adText}
                onChange={(e) => setAdText(e.target.value)}
                aria-label="Texto del anuncio"
              />
            </details>
            <button className="btn-primary w-full sm:w-auto" onClick={() => handleExtract()} disabled={extracting || (!adUrl.trim() && !adText.trim())}>
              {extracting ? "Analizando…" : "Analizar anuncio"}
            </button>
          </div>

          {extractError && (
            <p role="alert" className="mt-4 rounded-xl bg-amber-500/15 p-3 text-sm text-amber-300">
              {extractError}
            </p>
          )}

          {extracted && (
            <div className="mt-4 animate-fade-in rounded-xl bg-emerald-500/15 p-4 text-sm text-emerald-300">
              <p className="font-semibold">
                Detectado{extracted.title ? `: ${extracted.title}` : ""} · confianza {extracted.confidence}
              </p>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {extracted.price !== undefined && <li>Precio: {formatEUR(extracted.price)}</li>}
                {extracted.firstRegYear !== undefined && (
                  <li>1ª matriculación: {extracted.firstRegMonth ? `${extracted.firstRegMonth}/` : ""}{extracted.firstRegYear}</li>
                )}
                {extracted.mileageKm !== undefined && <li>{extracted.mileageKm.toLocaleString("es-ES")} km</li>}
                {extracted.fuel && <li>Combustible: {extracted.fuel}</li>}
                {extracted.powerPs !== undefined && <li>{extracted.powerPs} CV ({extracted.powerKw} kW)</li>}
                {extracted.co2 !== undefined && <li>CO₂: {extracted.co2} g/km</li>}
                {extracted.transmission && <li>Cambio: {extracted.transmission === "automatico" ? "automático" : "manual"}</li>}
                {extracted.portal && <li>Portal: {extracted.portal}</li>}
              </ul>
              {extracted.equipment && extracted.equipment.length > 0 && (
                <div className="mt-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Equipamiento detectado</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {extracted.equipment.map((eq) => (
                      <li key={eq} className="rounded-full bg-emerald-500/150/20 px-2.5 py-0.5 text-xs text-emerald-300">{eq}</li>
                    ))}
                  </ul>
                </div>
              )}
              {extracted.warnings.length > 0 && (
                <ul className="mt-2 list-disc pl-5 text-amber-300">
                  {extracted.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  className="btn-secondary px-3.5 py-1.5 text-xs"
                  onClick={handleSaveVehicle}
                  disabled={savedVehicle}
                >
                  {savedVehicle ? "✓ Vehículo guardado" : user ? "Guardar vehículo" : "Guardar vehículo (requiere sesión)"}
                </button>
                <Link href={profitHref()} className="btn-secondary px-3.5 py-1.5 text-xs">
                  Analizar rentabilidad →
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Formulario */}
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">2 · Ajusta los datos</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field" htmlFor="price">Precio del vehículo (€)</label>
              <input id="price" type="number" min={0} className="input-field" value={form.price}
                onChange={(e) => set("price", Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field" htmlFor="co2">Emisiones CO₂ WLTP (g/km)</label>
              <input id="co2" type="number" min={0} max={500} className="input-field" value={form.co2}
                onChange={(e) => set("co2", Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field" htmlFor="year">Año 1ª matriculación</label>
              <input id="year" type="number" min={1980} max={CURRENT_YEAR} className="input-field" value={form.firstRegYear}
                onChange={(e) => set("firstRegYear", Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field" htmlFor="fuel">Combustible</label>
              <select id="fuel" className="input-field" value={form.fuelType}
                onChange={(e) => set("fuelType", e.target.value as FuelType)}>
                <option value="gasolina">Gasolina</option>
                <option value="diesel">Diésel</option>
                <option value="hibrido">Híbrido</option>
                <option value="phev">Híbrido enchufable</option>
                <option value="electrico">Eléctrico</option>
              </select>
            </div>
            <div>
              <label className="label-field" htmlFor="transport">Transporte / viaje (€)</label>
              <input id="transport" type="number" min={0} className="input-field" value={form.transportCost}
                onChange={(e) => set("transportCost", Number(e.target.value))} />
            </div>
          </div>

          <fieldset className="mt-6 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Opciones</legend>
            {(
              [
                ["fromEU", "Procede de un país de la UE"],
                ["isFiscallyNew", "Nuevo a efectos fiscales (<6 meses o <6.000 km)"],
                ["needsHomologation", "Necesita homologación (sin CoC)"],
                ["tempPlates", "Quiero matrícula temporal (placas verdes)"],
                ["useAgency", "Contratar gestoría (opcional, +250 €)"],
              ] as [keyof ImportInput, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                id={key === "useAgency" ? "gestoria" : undefined}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border border-[#3b9dff]/20 p-3 text-sm font-medium text-white/80 transition-colors hover:border-[#3b9dff]/50${key === "useAgency" ? " scroll-mt-28" : ""}`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-600"
                  checked={Boolean(form[key])}
                  onChange={(e) => set(key, e.target.checked as never)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </section>
      </div>

      {/* Columna derecha: resultado */}
      <aside className="lg:col-span-2">
        <div id="resultado" className="card sticky top-24 overflow-hidden scroll-mt-24">
          <div className="bg-gradient-to-r from-brand-700 to-brand-600 p-6 text-white">
            <p className="text-sm font-medium text-brand-100">Coste total estimado en España</p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight">{formatEUR(result.grandTotal)}</p>
            <p className="mt-2 text-sm text-brand-100">
              Impuestos: {formatEUR(result.totalTaxes)} · Tasas y trámites: {formatEUR(result.totalFees)}
            </p>
          </div>
          <ul className="divide-y divide-slate-100 p-6">
            {result.lines.map((l) => (
              <li key={l.concept} className="flex items-start justify-between gap-4 py-2.5">
                <div>
                  <p className="text-sm font-medium text-white/90">{l.concept}</p>
                  {l.note && <p className="mt-0.5 text-xs text-white/55">{l.note}</p>}
                </div>
                {l.link ? (
                  <a
                    href={l.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir el trámite oficial en la sede de la DGT"
                    className="whitespace-nowrap text-sm font-semibold text-[#3b9dff] underline decoration-dotted underline-offset-4 transition-colors hover:text-brand-800"
                  >
                    {formatEUR(l.amount)}
                    <svg viewBox="0 0 20 20" className="ml-1 inline h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M11 3h6v6M17 3l-8 8M8 5H5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                ) : (
                  <p className="whitespace-nowrap text-sm font-semibold text-white">{formatEUR(l.amount)}</p>
                )}
              </li>
            ))}
          </ul>
          <div className="px-6 pb-3">
            <button className="btn-primary w-full py-2.5 text-sm" onClick={handleSaveCalculation} disabled={savedCalc}>
              {savedCalc ? "✓ Cálculo guardado en tu cuenta" : user ? "Guardar este cálculo" : "Guardar cálculo (requiere sesión)"}
            </button>
            {saveError && (
              <p role="alert" className="mt-2 text-center text-xs text-amber-400">
                {saveError} — <Link href="/cuenta" className="font-semibold underline">accede aquí</Link>
              </p>
            )}
          </div>
          <p className="px-6 pb-6 text-xs leading-relaxed text-white/55">
            Estimación orientativa con tasas oficiales DGT y tramos IEDMT vigentes. La base
            imponible definitiva la fija Hacienda según sus tablas de valoración. No constituye
            asesoramiento fiscal.
          </p>
        </div>
      </aside>
    </div>
  );
}
