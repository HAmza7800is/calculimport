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
    <div className="space-y-8">
      {/* 1 · Enlace — lo primero que se ve */}
      <section
        aria-labelledby="import-url-title"
        className="rounded-2xl border-2 border-white/25 bg-[#0a1528]/90 p-6 sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3b9dff]">Paso 1</p>
        <h2 id="import-url-title" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Pega el enlace del anuncio
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-white/60 sm:text-base">
          mobile.de, AutoScout24, coches.net, Wallapop, Milanuncios, Kleinanzeigen, Leboncoin y más.
          Extraemos precio, matriculación, km, potencia, combustible y CO₂.
        </p>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-stretch">
          <input
            type="url"
            inputMode="url"
            className="input-field min-h-[3.5rem] flex-1 border-white/40 bg-black/60 text-base sm:text-lg"
            placeholder="https://suchen.mobile.de/fahrzeuge/details.html?id=…"
            value={adUrl}
            onChange={(e) => setAdUrl(e.target.value)}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text").trim();
              if (/^https:\/\//i.test(pasted)) {
                setAdUrl(pasted);
                setTimeout(() => handleExtract(pasted), 0);
              }
            }}
            aria-label="URL del anuncio"
          />
          <button
            type="button"
            className="inline-flex min-h-[3.5rem] shrink-0 items-center justify-center rounded-lg bg-white px-8 text-base font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 disabled:opacity-50 lg:min-w-[11rem]"
            onClick={() => handleExtract()}
            disabled={extracting || (!adUrl.trim() && !adText.trim())}
          >
            {extracting ? "Analizando…" : "Analizar"}
          </button>
        </div>

        <details
          className="mt-4 rounded-xl border border-[#3b9dff]/20 p-3 text-sm"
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
                    <li key={eq} className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs text-emerald-300">{eq}</li>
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
                type="button"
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

      {/* 2 · Precio final y desglose — lo más llamativo */}
      <section id="resultado" aria-labelledby="import-result-title" className="scroll-mt-24">
        <div className="overflow-hidden rounded-2xl border border-[#3b9dff]/25 bg-[#0a1528]/60 lg:grid lg:grid-cols-12">
          <div className="border-b border-[#3b9dff]/20 bg-[#0a1528]/90 p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <p id="import-result-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3b9dff]">
              Coste total estimado en España
            </p>
            <p className="mt-3 text-5xl font-extrabold tabular-nums tracking-tight text-white sm:text-6xl lg:text-[3.25rem] lg:leading-none">
              {formatEUR(result.grandTotal)}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/60">
              <span>
                <span className="font-semibold text-white/80">Impuestos:</span> {formatEUR(result.totalTaxes)}
              </span>
              <span>
                <span className="font-semibold text-white/80">Tasas y trámites:</span> {formatEUR(result.totalFees)}
              </span>
            </div>
            <button
              type="button"
              className="btn-primary mt-6 w-full py-3 text-sm sm:w-auto"
              onClick={handleSaveCalculation}
              disabled={savedCalc}
            >
              {savedCalc ? "✓ Cálculo guardado" : user ? "Guardar este cálculo" : "Guardar cálculo (requiere sesión)"}
            </button>
            {saveError && (
              <p role="alert" className="mt-2 text-xs text-amber-300">
                {saveError} — <Link href="/cuenta" className="font-semibold underline">accede aquí</Link>
              </p>
            )}
          </div>

          <div className="lg:col-span-7">
            <p className="border-b border-[#3b9dff]/15 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white/50">
              Desglose de costes
            </p>
            <ul className="divide-y divide-[#3b9dff]/10 px-6">
              {result.lines.map((l) => (
                <li key={l.concept} className="flex items-start justify-between gap-4 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-white">{l.concept}</p>
                    {l.note && <p className="mt-0.5 text-xs text-white/50">{l.note}</p>}
                  </div>
                  {l.link ? (
                    <a
                      href={l.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir el trámite oficial en la sede de la DGT"
                      className="whitespace-nowrap text-sm font-semibold tabular-nums text-[#3b9dff] underline decoration-dotted underline-offset-4 transition-colors hover:text-[#5eb0ff]"
                    >
                      {formatEUR(l.amount)}
                      <svg viewBox="0 0 20 20" className="ml-1 inline h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <path d="M11 3h6v6M17 3l-8 8M8 5H5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ) : (
                    <p className="whitespace-nowrap text-sm font-semibold tabular-nums text-white">{formatEUR(l.amount)}</p>
                  )}
                </li>
              ))}
            </ul>
            <p className="border-t border-[#3b9dff]/10 px-6 py-4 text-xs leading-relaxed text-white/45">
              Estimación orientativa con tasas DGT e IEDMT vigentes. No constituye asesoramiento fiscal.
            </p>
          </div>
        </div>
      </section>

      {/* 3 · Ajustes manuales */}
      <section aria-labelledby="import-form-title" className="card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">Paso 2</p>
        <h2 id="import-form-title" className="mt-2 text-xl font-bold text-white">
          Ajusta los datos
        </h2>
        <p className="mt-1 text-sm text-white/55">Modifica precio, CO₂, transporte u opciones si hace falta.</p>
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
  );
}
