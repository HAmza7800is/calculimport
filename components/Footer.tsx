import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

export default function Footer() {
  const { name, tagline, company } = SITE_CONFIG;
  return (
    <footer className="mt-20 border-t border-[#3b9dff]/20 bg-[linear-gradient(180deg,rgba(10,25,60,0.85)_0%,rgba(5,12,30,0.95)_100%)] text-white/65">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-white">{name}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/50">{tagline}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Herramientas</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-[#3b9dff]" href="/importar">Calculadora de importación</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/rentabilidad">Analizador de rentabilidad</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/mercado">Inteligencia comercial</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/ruta">Planificador de ruta</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/itv">Cita previa ITV</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Recursos</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-[#3b9dff]" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/blog/guia-completa-importar-coche-alemania">Guía de importación</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/cuenta">Tu cuenta</Link></li>
            <li><Link className="hover:text-[#3b9dff]" href="/contacto">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">{company.legalName}</p>
          <ul className="mt-3 space-y-2 text-sm text-white/50">
            <li>{company.address}</li>
            <li>{company.email}</li>
            <li>{company.phone}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#3b9dff]/15">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} {name}. Las estimaciones son orientativas y no constituyen asesoramiento fiscal.</p>
          <p>Conexión segura · Tus datos no se comparten con terceros</p>
        </div>
      </div>
    </footer>
  );
}
