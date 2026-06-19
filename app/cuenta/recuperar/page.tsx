"use client";

/**
 * Recuperación de contraseña — paso 1: solicitar el enlace.
 * En desarrollo, la API devuelve el enlace directamente para poder
 * probar el flujo completo sin servidor de correo.
 */
import { useState } from "react";
import Link from "next/link";

export default function RecuperarPage() {
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email") }),
      });
      const data = await res.json();
      setSent(true);
      if (data.resetUrl) setDevLink(data.resetUrl); // solo en desarrollo
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container-page py-16">
      <div className="card mx-auto w-full max-w-md p-8">
        <h1 className="text-xl font-bold text-white">Recuperar contraseña</h1>
        {sent ? (
          <div className="mt-4 space-y-4">
            <p className="rounded-xl bg-emerald-500/15 p-4 text-sm text-emerald-300">
              Si la cuenta existe, recibirás un enlace de recuperación válido durante 60 minutos.
            </p>
            {devLink && (
              <p className="rounded-xl bg-amber-500/15 p-4 text-xs text-amber-900">
                <strong>Modo desarrollo</strong> (sin servidor de correo):{" "}
                <Link href={devLink} className="break-all font-semibold underline">
                  abrir enlace de restablecimiento
                </Link>
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <p className="text-sm text-white/65">
              Escribe el email de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.
            </p>
            <div>
              <label className="label-field" htmlFor="rec-email">Email</label>
              <input id="rec-email" name="email" type="email" required className="input-field" autoComplete="email" />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={sending}>
              {sending ? "Enviando…" : "Enviar enlace"}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-white/55">
          <Link href="/cuenta" className="font-semibold text-[#3b9dff] hover:underline">← Volver al acceso</Link>
        </p>
      </div>
    </div>
  );
}
