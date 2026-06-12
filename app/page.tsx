import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ImportaCoche — Calcula el coste real de importar tu coche a España",
  description:
    "Pega un anuncio de mobile.de, calcula IVA, impuesto de matriculación y tasas, planifica la ruta de recogida y reserva tu cita ITV. Gratis y sin registro.",
};

const FEATURES = [
  {
    href: "/importar",
    title: "Calculadora de importación",
    desc: "Pega el enlace o el texto de un anuncio de mobile.de y obtén el desglose completo: IVA, IEDMT, tasas DGT, placas y gestoría.",
    icon: "🧮",
  },
  {
    href: "/ruta",
    title: "Planificador de ruta",
    desc: "Origen, destino y listo: rutas alternativas con kilómetros, tiempo estimado, coste de combustible y peajes.",
    icon: "🗺️",
  },
  {
    href: "/itv",
    title: "Cita previa ITV",
    desc: "Encuentra tu estación ITV por comunidad autónoma y reserva en el sistema oficial de cita previa de tu operador.",
    icon: "✅",
  },
];

const STEPS = [
  { n: "01", t: "Encuentra el coche", d: "Localiza el vehículo en mobile.de u otro portal europeo y pega el anuncio en nuestra calculadora." },
  { n: "02", t: "Calcula el coste total", d: "Impuestos, tasas y matrícula: sabrás el precio final en España antes de comprar." },
  { n: "03", t: "Planifica el viaje", d: "Calcula la ruta de recogida con combustible, peajes y tiempos de conducción." },
  { n: "04", t: "Matricula sin sorpresas", d: "Pasa la ITV de identificación con nuestra guía y reserva cita en tu estación oficial." },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, #59a3ff 0, transparent 40%), radial-gradient(circle at 80% 70%, #f59e0b 0, transparent 35%)",
          }}
        />
        <div className="container-page relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="badge bg-white/10 text-brand-100">Importación de vehículos · España</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Importa tu coche a España <span className="text-accent">sin sorpresas</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-100">
              Calcula al céntimo los impuestos y tasas de importación, planifica la ruta de
              recogida con peajes y combustible, y reserva tu cita ITV. Todo gratis, en un solo sitio.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/importar" className="btn-primary bg-accent text-slate-900 hover:bg-amber-400">
                Calcular mi importación
              </Link>
              <Link href="/ruta" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20">
                Planificar ruta
              </Link>
            </div>
          </div>
          <div className="hidden animate-float justify-center lg:flex" aria-hidden>
            <svg viewBox="0 0 200 120" className="w-full max-w-md drop-shadow-2xl">
              <rect x="10" y="60" width="180" height="34" rx="14" fill="#ffffff" opacity="0.95" />
              <path d="M45 60 L62 36 Q65 31 71 31 H125 Q131 31 134 36 L152 60 Z" fill="#ffffff" opacity="0.95" />
              <path d="M70 38 H96 V58 H56 Z" fill="#1d60f1" opacity="0.85" />
              <path d="M104 38 H124 Q127 38 129 41 L141 58 H104 Z" fill="#1d60f1" opacity="0.85" />
              <circle cx="55" cy="95" r="14" fill="#0f172a" />
              <circle cx="55" cy="95" r="6" fill="#94a3b8" />
              <circle cx="145" cy="95" r="14" fill="#0f172a" />
              <circle cx="145" cy="95" r="6" fill="#94a3b8" />
              <rect x="20" y="70" width="26" height="12" rx="3" fill="#f59e0b" />
            </svg>
          </div>
        </div>
      </section>

      {/* Herramientas */}
      <section className="container-page -mt-10 pb-8">
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Link
              key={f.href}
              href={f.href}
              className="card group p-7 animate-fade-up"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span className="text-3xl" aria-hidden>{f.icon}</span>
              <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-brand-700">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                Abrir herramienta
                <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="currentColor">
                  <path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="container-page py-16">
        <h2 className="section-title text-center">Cómo funciona</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          De un anuncio en mobile.de a tu matrícula española en cuatro pasos.
        </p>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="relative rounded-2xl border border-slate-200 bg-white p-6">
              <span className="text-4xl font-extrabold text-brand-100">{s.n}</span>
              <h3 className="mt-2 font-bold text-slate-900">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="container-page pb-4">
        <div className="card flex flex-col items-center gap-6 bg-gradient-to-r from-brand-700 to-brand-600 p-10 text-center text-white sm:p-14">
          <h2 className="text-2xl font-extrabold sm:text-3xl">¿Has encontrado ya tu coche?</h2>
          <p className="max-w-2xl text-brand-100">
            Pega el anuncio y en segundos sabrás cuánto cuesta de verdad traerlo a España:
            impuestos, tasas, matrícula temporal y definitiva.
          </p>
          <Link href="/importar" className="btn-primary bg-white text-brand-700 hover:bg-brand-50">
            Empezar ahora — es gratis
          </Link>
        </div>
      </section>
    </>
  );
}
