import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

export default function Footer() {
  const { name, tagline, company } = SITE_CONFIG;
  return (
    <footer className="mt-16 border-t border-neutral-800 bg-black text-white/60">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-sm font-semibold text-white">{name}</p>
          <p className="mt-2 text-sm leading-relaxed">{tagline}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Herramientas</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-[#3b9dff]" href="/importar">Calculadora de importación</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/rentabilidad">Analizador de rentabilidad</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/mercado">Inteligencia comercial</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/ruta">Planificador de ruta</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/itv">Cita previa ITV</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Recursos</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-[#3b9dff]" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/blog/guia-completa-importar-coche-alemania">Guía de importación</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/cuenta">Tu cuenta</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/contacto">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{company.legalName}</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>{company.address}</li>
            <li>{company.email}</li>
            <li>{company.phone}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-neutral-800">
        <div className="container-page flex flex-col gap-1 py-4 text-xs text-white/40 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {name}. Las estimaciones son orientativas y no constituyen asesoramiento fiscal.</p>
          <p>Conexión segura · Tus datos no se comparten con terceros</p>
        </div>
      </div>
    </footer>
  );
}
