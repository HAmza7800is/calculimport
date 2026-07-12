import Link from "next/link";
import Image from "next/image";
import HeroPlateButton from "@/components/HeroPlateButton";
import {
  Clock,
  Lock,
  ShieldCheck,
} from "lucide-react";

const HERO_CAR_IMAGE = "/golf-8r-black-side.png";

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
    <section aria-label="Calcula tu importación" className="relative overflow-hidden bg-black text-white">
      <div className="relative z-10 mx-auto grid max-w-[1400px] grid-cols-1 lg:grid-cols-2 lg:min-h-[min(85vh,700px)]">
        <div className="order-2 flex flex-col justify-center px-6 py-10 sm:px-10 lg:order-1 lg:px-14 lg:py-16">
          <Link
            href="/importar"
            className="group inline-block rounded-lg [perspective:900px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b9dff] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <h1 className="title-animate font-extrabold italic leading-[0.95] tracking-tight">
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

          <div className="mt-8 flex w-full max-w-xl flex-col gap-4">
            <HeroPlateButton
              href="/importar"
              label="Calcula ya tu importación"
              variant="primary"
            />
            <HeroPlateButton
              href="/rentabilidad"
              label="¿Te sería rentable importar?"
              variant="secondary"
            />
          </div>
        </div>

        <div className="relative order-1 flex min-h-[200px] items-center justify-center self-stretch bg-black px-6 pb-4 pt-6 sm:min-h-[240px] lg:order-2 lg:min-h-full lg:items-start lg:px-8 lg:pb-0 lg:pt-2 xl:px-12">
          <div className="relative aspect-[16/10] w-full max-w-[560px] lg:-translate-y-12 xl:-translate-y-16">
            <Image
              src={HERO_CAR_IMAGE}
              alt="Volkswagen Golf 8R negro"
              fill
              priority
              quality={100}
              unoptimized
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain object-center lg:object-top"
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-neutral-800 bg-black">
        <div className="mx-auto grid max-w-[1400px] divide-y divide-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {TRUST_ITEMS.map(({ href, title, desc, Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-start gap-3 px-6 py-4 transition-colors duration-200 hover:bg-neutral-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3b9dff] sm:px-8 sm:py-5"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-700 bg-neutral-900 text-[#3b9dff]">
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
