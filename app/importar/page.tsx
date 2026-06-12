import type { Metadata } from "next";
import ImportTool from "@/components/ImportTool";

export const metadata: Metadata = {
  title: "Calculadora de costes de importación de coches",
  description:
    "Calcula el coste real de importar un coche a España: IVA, impuesto de matriculación (IEDMT) por CO₂, tasas DGT, placas temporales y definitivas. Analiza anuncios de mobile.de automáticamente.",
  alternates: { canonical: "/importar" },
};

export default function ImportarPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Calculadora</span>
        <h1 className="section-title mt-3">¿Cuánto cuesta importar este coche?</h1>
        <p className="mt-3 text-lg text-slate-600">
          Pega el enlace de un anuncio de mobile.de, deja que lo analicemos y obtén el desglose
          completo de impuestos y tasas con datos oficiales.
        </p>
      </header>
      <div className="mt-10">
        <ImportTool />
      </div>
    </div>
  );
}
