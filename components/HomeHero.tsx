import Link from "next/link";
import Image from "next/image";
import {
  Clock,
  FileText,
  Lock,
  Route,
  Search,
  ShieldCheck,
} from "lucide-react";

const HERO_IMAGE = "/hero-principal.png";
const HERO_CAR_IMAGE = "/golf-8r-black-side.png";

const QUICK_LINKS = [
  {
    href: "/importar#gestoria",
    label: "gestorías",
    hint: "Calculadora con gestoría opcional",
    Icon: FileText,
  },
  {
    href: "/ruta",
    label: "peajes",
    hint: "Planificador de ruta con peajes",
    Icon: Route,
  },
  {
    href: "/rentabilidad",
    label: "pérdidas",
    hint: "Analiza rentabilidad y evita pérdidas",
    Icon: Search,
  },
] as const;

const TRUST_ITEMS = [
  {
    href: "/importar",
    title: "Cálculo 100% preciso",
    desc: "Sin sorpresas, todo claro",
    Icon: ShieldCheck,
  },
  {
    href: "/importar",
    title: "Resultados al instante",
    desc: "Ahorra tiempo y dinero",
    Icon: Clock,
  },
  {
    href: "/cuenta",
    title: "Seguro y confidencial",
    desc: "Tus datos están protegidos",
    Icon: Lock,
  },
] as const;

export default function HomeHero() {
  return (
    <section aria-label="Calcula tu importación" className="relative overflow-hidden text-white">
      {/* Brillo azul inferior */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[45%] bg-[radial-gradient(ellipse_at_center_bottom,rgba(37,99,235,0.45)_0%,transparent_70%)]"
      />

      {/* Banner completo en móvil */}
      <div className="relative mx-auto w-full max-w-[1400px] lg:hidden">
        <Image
          src={HERO_IMAGE}
          alt="Calcula tu importación de vehículos a España"
          width={1024}
          height={512}
          priority
          quality={100}
          unoptimized
          sizes="100vw"
          className="block h-auto w-full"
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1400px] lg:grid-cols-2 lg:min-h-[min(85vh,700px)]">
        {/* Texto e interactivos */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-16">
          <Link
            href="/importar"
            className="group block rounded-lg [perspective:900px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b9dff]"
          >
            <h1 className="inline-block origin-center animate-title-rotate font-extrabold italic leading-[0.95] tracking-tight [transform-style:preserve-3d]">
              <span className="block text-4xl text-white sm:text-5xl lg:text-6xl">Calcula</span>
              <span className="block text-4xl text-[#3b9dff] sm:text-5xl lg:text-6xl">tu importación</span>
            </h1>
          </Link>

          <p className="mt-5 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            Sabe al instante lo que cuesta importar{" "}
            <Link
              href="/rentabilidad"
              className="font-semibold text-[#3b9dff] underline-offset-2 hover:underline"
            >
              tu coche
            </Link>
            .
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/importar"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3.5 text-[15px] font-semibold tracking-tight text-neutral-900 transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Calcula ya tu importación
            </Link>
            <Link
              href="/rentabilidad"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 px-6 py-3.5 text-[15px] font-semibold tracking-tight text-white transition-colors hover:border-white/50 hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              ¿Te sería rentable importar?
            </Link>
          </div>

          <ul className="mt-10 space-y-3" aria-label="Accesos rápidos">
            {QUICK_LINKS.map(({ href, label, hint, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  title={hint}
                  className="group flex items-center gap-4 rounded-xl border border-transparent px-2 py-2 transition-all duration-200 hover:border-[#3b9dff]/30 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b9dff]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#3b9dff]/50 bg-[#3b9dff]/10 text-[#3b9dff] transition-colors group-hover:border-[#3b9dff] group-hover:bg-[#3b9dff]/20">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-lg sm:text-xl">
                    <span className="font-bold italic text-[#3b9dff]">0</span>
                    <span className="font-medium text-white"> - {label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Golf 8R — solo escritorio */}
        <div className="relative hidden min-h-[400px] items-start justify-center lg:flex lg:px-8 lg:pt-14 xl:px-12">
          <div className="relative aspect-[16/10] w-full max-w-[560px] translate-y-6 xl:translate-y-10">
            <Image
              src={HERO_CAR_IMAGE}
              alt="Volkswagen Golf 8R negro"
              fill
              priority
              quality={100}
              unoptimized
              sizes="(min-width: 1024px) 50vw, 0px"
              className="object-contain object-top"
            />
          </div>
        </div>
      </div>

      {/* Barra de confianza */}
      <div className="relative z-10 border-t border-[#3b9dff]/20 bg-[linear-gradient(180deg,rgba(10,25,60,0.85)_0%,rgba(5,12,30,0.95)_100%)]">
        <div className="mx-auto grid max-w-[1400px] divide-y divide-[#3b9dff]/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {TRUST_ITEMS.map(({ href, title, desc, Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-start gap-4 px-6 py-5 transition-colors hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3b9dff] sm:px-8 sm:py-6"
            >
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#3b9dff]/40 bg-[#3b9dff]/10 text-[#3b9dff] transition-colors group-hover:bg-[#3b9dff]/20">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-bold text-white sm:text-base">{title}</span>
                <span className="mt-0.5 block text-xs text-white/60 sm:text-sm">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
