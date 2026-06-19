import type { Metadata } from "next";
import { Suspense } from "react";
import ProfitAnalyzer from "@/components/ProfitAnalyzer";

export const metadata: Metadata = {
  title: "Analizador de rentabilidad de importación",
  description:
    "Calcula si importar un coche es rentable: precio final importado con impuestos, precio medio de venta en España por plataformas, beneficio potencial, margen y probabilidad de venta por ciudad.",
  alternates: { canonical: "/rentabilidad" },
};

export default function RentabilidadPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Rentabilidad</span>
        <h1 className="section-title mt-3">¿Merece la pena importarlo?</h1>
        <p className="mt-3 text-lg text-white/65">
          Compara el coste final de importación con el precio medio de venta en España y descubre
          el beneficio potencial, el margen y en qué ciudades se vende más rápido.
        </p>
      </header>
      <div className="mt-10">
        <Suspense fallback={<div className="card p-10 text-center text-white/55">Cargando analizador…</div>}>
          <ProfitAnalyzer />
        </Suspense>
      </div>
    </div>
  );
}
