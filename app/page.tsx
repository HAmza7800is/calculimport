import type { Metadata } from "next";
import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Route,
  Target,
  TrendingUp,
  User,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "ImportaCoche — Calcula el coste real de importar tu coche a España",
  description:
    "Calcula costes de importación, analiza rentabilidad, probabilidad de venta por ciudad, planifica rutas y reserva ITV. Cuenta gratuita para guardar cálculos y vehículos.",
  openGraph: {
    title: "ImportaCoche — Importar coche a España",
    description:
      "Calculadora de importación, rentabilidad, mercado, rutas e ITV.",
  },
};

const FEATURES: {
  href: string;
  title: string;
  desc: string;
  Icon: LucideIcon;
}[] = [
  {
    href: "/importar",
    title: "Calculadora de importación",
    desc: "Pega un enlace de mobile.de, AutoScout24 o coches.net. Calcula IVA, IEDMT y tasas DGT.",
    Icon: Calculator,
  },
  {
    href: "/rentabilidad",
    title: "Analizador de rentabilidad",
    desc: "Coste final importado frente al precio medio de venta en España.",
    Icon: TrendingUp,
  },
  {
    href: "/mercado",
    title: "Inteligencia comercial",
    desc: "Probabilidad de venta por ciudad, segmento y rango de precio.",
    Icon: Target,
  },
  {
    href: "/ruta",
    title: "Planificador de ruta",
    desc: "Kilómetros, tiempo, combustible y peajes sobre OpenStreetMap.",
    Icon: Route,
  },
  {
    href: "/itv",
    title: "Cita previa ITV",
    desc: "Tiempos de espera por ciudad y enlace al operador oficial.",
    Icon: BadgeCheck,
  },
  {
    href: "/cuenta",
    title: "Tu cuenta",
    desc: "Guarda cálculos, vehículos, rutas y historial de búsquedas.",
    Icon: User,
  },
];

const STEPS = [
  { n: "01", t: "Analiza el anuncio", d: "Pega el enlace del portal europeo." },
  { n: "02", t: "Calcula costes", d: "IVA, impuestos, tasas y matrícula." },
  { n: "03", t: "Valora rentabilidad", d: "Margen y precio de venta en España." },
  { n: "04", t: "Gestiona la ITV", d: "Cita, documentación y plazos por ciudad." },
] as const;

export default function HomePage() {
  return (
    <>
      <HomeHero />

      {/* Herramientas */}
      <section className="section-border py-14 lg:py-16" aria-labelledby="features-title">
        <div className="container-page">
          <h2 id="features-title" className="section-title">
            Herramientas
          </h2>
          <p className="mt-2 max-w-xl text-muted">
            Todo lo necesario para importar con datos reales.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ href, title, desc, Icon }) => (
              <Link
                key={href}
                href={href}
                className="card group flex flex-col p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Icon className="h-5 w-5 text-[#3b9dff]" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-4 text-base font-semibold text-white group-hover:text-[#3b9dff]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#3b9dff]">
                  Acceder
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-border py-14 lg:py-16" aria-labelledby="steps-title">
        <div className="container-page">
          <h2 id="steps-title" className="section-title">
            Proceso de importación
          </h2>

          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="border-l-2 border-[#3b9dff]/30 pl-4 lg:border-l-0 lg:pl-0">
                <span className="text-xs font-medium tabular-nums text-[#3b9dff]">{s.n}</span>
                <h3 className="mt-1 text-base font-semibold text-white">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-border py-14 lg:py-16" aria-labelledby="cta-title">
        <div className="container-page">
          <div className="card flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 id="cta-title" className="text-xl font-semibold text-white">
                Empieza con un anuncio
              </h2>
              <p className="mt-1.5 text-muted">
                Pega la URL y obtén el desglose de costes en segundos.
              </p>
            </div>
            <Link href="/importar" className="btn-primary shrink-0">
              Calcula ya tu importación
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
