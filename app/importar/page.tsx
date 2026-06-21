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
    <div className="container-page py-8 sm:py-10">
      <header className="mb-8 max-w-2xl animate-fade-up [perspective:900px]">
        <span className="badge">Calculadora</span>
        <h1 className="section-title mt-3 inline-block origin-center animate-title-rotate [transform-style:preserve-3d]">
          ¿Cuánto cuesta importar este coche?
        </h1>
      </header>
      <ImportTool />
    </div>
  );
}
