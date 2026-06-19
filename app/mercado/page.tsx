import type { Metadata } from "next";
import MarketExplorer from "@/components/MarketExplorer";

export const metadata: Metadata = {
  title: "Inteligencia comercial: dónde vender tu coche importado",
  description:
    "Probabilidad de venta por ciudad y provincia según población, demanda histórica, tipo de vehículo y rango de precio. Decide dónde anunciar tu coche importado.",
  alternates: { canonical: "/mercado" },
};

export default function MercadoPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Inteligencia comercial</span>
        <h1 className="section-title mt-3">¿Dónde se vende más rápido?</h1>
        <p className="mt-3 text-lg text-white/65">
          Compara la probabilidad de venta en cada ciudad según el tipo de vehículo y su precio.
          El sistema está preparado para alimentarse de datos reales de demanda en futuras versiones.
        </p>
      </header>
      <div className="mt-10">
        <MarketExplorer />
      </div>
    </div>
  );
}
