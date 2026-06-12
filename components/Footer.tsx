import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-white">ImportaCoche</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            La herramienta todo-en-uno para importar tu coche a España: costes reales, ruta de
            recogida y cita ITV.
          </p>
        </div>
        <div>
          <p className="font-semibold text-white">Herramientas</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/importar">Calculadora de importación</Link></li>
            <li><Link className="hover:text-white" href="/ruta">Planificador de ruta</Link></li>
            <li><Link className="hover:text-white" href="/itv">Cita previa ITV</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Recursos</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-white" href="/blog/guia-completa-importar-coche-alemania">Guía de importación</Link></li>
            <li><Link className="hover:text-white" href="/contacto">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">ImportaCoche S.L.</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>Calle de la Automoción 12, 28045 Madrid</li>
            <li>info@importacoche.es</li>
            <li>+34 910 000 000</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ImportaCoche. Las estimaciones son orientativas y no constituyen asesoramiento fiscal.</p>
          <p>Conexión segura · Tus datos no se comparten con terceros</p>
        </div>
      </div>
    </footer>
  );
}
