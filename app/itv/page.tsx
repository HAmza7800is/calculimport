import type { Metadata } from "next";
import ItvFinder from "@/components/ItvFinder";
import { IMPORT_ITV_CHECKLIST } from "@/lib/itvData";

export const metadata: Metadata = {
  title: "Cita previa ITV por comunidad autónoma",
  description:
    "Encuentra tu estación ITV y reserva cita en el sistema oficial de tu comunidad autónoma. Incluye la documentación necesaria para la ITV de vehículos importados.",
  alternates: { canonical: "/itv" },
};

export default function ItvPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">ITV</span>
        <h1 className="section-title mt-3">Reserva tu cita ITV</h1>
        <p className="mt-3 text-lg text-slate-600">
          En España no existe un sistema único de citas: cada comunidad autónoma concesiona la ITV
          a un operador con su propia web de reserva. Busca tu zona y accede directamente al
          sistema oficial de cita previa.
        </p>
      </header>

      <div className="mt-10">
        <ItvFinder />
      </div>

      <section className="card mt-12 p-8">
        <h2 className="text-xl font-bold text-slate-900">
          Documentación para la ITV de un vehículo importado
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          La inspección previa a la matriculación es distinta de la ITV periódica. Lleva todo esto
          y aprobarás a la primera:
        </p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {IMPORT_ITV_CHECKLIST.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
              <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clipRule="evenodd" />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
