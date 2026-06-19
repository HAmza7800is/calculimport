"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

type Status = "idle" | "sending" | "ok" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "No se pudo enviar el mensaje.");
        return;
      }
      setStatus("ok");
    } catch {
      setStatus("error");
      setError("Error de red. Inténtalo de nuevo.");
    }
  }

  if (status === "ok") {
    return (
      <div className="animate-fade-in rounded-2xl bg-emerald-500/15 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-2 text-lg font-bold text-emerald-300">¡Mensaje enviado!</h3>
        <p className="mt-1 text-sm text-emerald-300">Te responderemos en menos de 24 horas laborables.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-field" htmlFor="c-name">Nombre *</label>
          <input id="c-name" name="name" required minLength={2} maxLength={100} className="input-field" autoComplete="name" />
        </div>
        <div>
          <label className="label-field" htmlFor="c-email">Correo electrónico *</label>
          <input id="c-email" name="email" type="email" required className="input-field" autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="label-field" htmlFor="c-subject">Asunto</label>
        <input id="c-subject" name="subject" maxLength={150} className="input-field" />
      </div>
      <div>
        <label className="label-field" htmlFor="c-message">Mensaje *</label>
        <textarea id="c-message" name="message" required minLength={10} maxLength={5000} rows={5} className="input-field" />
      </div>
      {/* Honeypot anti-spam, invisible para personas */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-white/55">
        Tus datos solo se usan para responder a tu consulta y no se ceden a terceros (RGPD).
      </p>
      {error && <p role="alert" className="rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>}
      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={status === "sending"}>
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
