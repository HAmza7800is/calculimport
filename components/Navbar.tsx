"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useUser } from "@/components/UserContext";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/importar", label: "Calculadora" },
  { href: "/rentabilidad", label: "Rentabilidad" },
  { href: "/mercado", label: "Mercado" },
  { href: "/ruta", label: "Rutas" },
  { href: "/itv", label: "Cita ITV" },
  { href: "/blog", label: "Blog" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user, loading } = useUser();

  const accountButton = loading ? null : user ? (
    <Link
      href="/perfil"
      className="flex items-center gap-2 rounded-xl border border-[#3b9dff]/30 bg-[#3b9dff]/10 px-3.5 py-2 text-sm font-semibold text-[#3b9dff] transition-colors hover:bg-[#3b9dff]/20"
    >
      <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-[#3b9dff] text-xs font-bold text-white">
        {user.name.charAt(0).toUpperCase()}
      </span>
      <span className="max-w-28 truncate">{user.name}</span>
    </Link>
  ) : (
    <Link
      href="/cuenta"
      className="rounded-xl bg-[#3b9dff] px-4 py-2 text-sm font-semibold text-white shadow-[0_0_16px_rgba(59,157,255,0.3)] transition-colors hover:bg-[#5eb0ff]"
    >
      Acceder
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#3b9dff]/20 bg-black/80 backdrop-blur-lg">
      <nav className="container-page flex h-16 items-center justify-between" aria-label="Principal">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#3b9dff]">
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-[#3b9dff] text-white">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="2">
              <path d="M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13M5 13h14M5 13v4a1 1 0 001 1h1a1 1 0 001-1v-1h8v1a1 1 0 001 1h1a1 1 0 001-1v-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          ImportaCoche
        </Link>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  pathname === l.href
                    ? "bg-[#3b9dff]/15 text-[#3b9dff]"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="ml-2">{accountButton}</li>
        </ul>

        <div className="flex items-center gap-2 lg:hidden">{accountButton}</div>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg text-white/70 hover:bg-white/5 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Abrir menú"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-[#3b9dff]/20 bg-black/95 lg:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 font-medium ${
                    pathname === l.href ? "bg-[#3b9dff]/15 text-[#3b9dff]" : "text-white/80 hover:bg-white/5"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
