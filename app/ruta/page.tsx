import type { Metadata } from "next";
import RoutePlanner from "@/components/RoutePlanner";

export const metadata: Metadata = {
  title: "Planificador de ruta para recoger tu coche",
  description:
    "Calcula la ruta óptima para traer tu coche importado: distancia, tiempo de conducción, coste de combustible y peajes, con rutas alternativas sobre OpenStreetMap.",
  alternates: { canonical: "/ruta" },
};

export default function RutaPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Planificador</span>
        <h1 className="section-title mt-3">Planifica el viaje de recogida</h1>
        <p className="mt-3 text-lg text-slate-600">
          Introduce origen y destino y compara rutas alternativas con kilómetros, tiempo estimado,
          combustible y peajes.
        </p>
      </header>
      <div className="mt-10">
        <RoutePlanner />
      </div>
    </div>
  );
}
