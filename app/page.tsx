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
      <section className="section-border py-20 lg:py-24" aria-labelledby="features-title">
        <div className="container-page">
          <h2
            id="features-title"
            className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            Herramientas
          </h2>
          <p className="mt-2 max-w-xl text-white/60">
            Todo lo necesario para importar con datos reales.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ href, title, desc, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col rounded-2xl border border-[#3b9dff]/20 bg-[#0a1528]/60 p-8 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3b9dff]/40 hover:shadow-[0_12px_40px_-8px_rgba(59,157,255,0.15)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b9dff]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#3b9dff]/30 bg-[#3b9dff]/10 text-[#3b9dff] transition-colors group-hover:bg-[#3b9dff]/20">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </div>
                <h3 className="mt-5 text-base font-semibold text-white group-hover:text-[#3b9dff]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{desc}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#3b9dff]">
                  Acceder
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Proceso */}
      <section className="section-border py-20 lg:py-24" aria-labelledby="steps-title">
        <div className="container-page">
          <h2 id="steps-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Proceso de importación
          </h2>

          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((s) => (
              <li key={s.n} className="border-l-2 border-[#3b9dff]/30 pl-5 lg:border-l-0 lg:pl-0">
                <span className="text-xs font-semibold tabular-nums tracking-wider text-[#3b9dff]">
                  {s.n}
                </span>
                <h3 className="mt-2 text-base font-semibold text-white">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="section-border py-20 lg:py-24" aria-labelledby="cta-title">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#3b9dff]/25 bg-[#0a1528]/70 p-10 backdrop-blur-sm sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 id="cta-title" className="text-2xl font-semibold text-white">
                Empieza con un anuncio
              </h2>
              <p className="mt-2 text-white/60">
                Pega la URL y obtén el desglose de costes en segundos.
              </p>
            </div>
            <Link
              href="/importar"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#3b9dff] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(59,157,255,0.35)] transition-all duration-200 hover:bg-[#5eb0ff] focus:outline-none focus:ring-2 focus:ring-[#3b9dff] focus:ring-offset-2 focus:ring-offset-black"
            >
              Calcula ya tu importación
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
