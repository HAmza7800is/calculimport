"use client";

/**
 * Formularios de acceso: pestañas de "Iniciar sesión" y "Crear cuenta".
 * Tras autenticarse, refresca el contexto de usuario y redirige al perfil.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/UserContext";

type Mode = "login" | "register";

export default function AuthForms() {
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const { refresh } = useUser();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo completar la operación");
        return;
      }
      await refresh();
      router.push("/perfil");
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="card mx-auto w-full max-w-md p-8">
      {/* Pestañas */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1" role="tablist">
        {(["login", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => { setMode(m); setError(null); }}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              mode === m ? "bg-[#0a1528]/90 text-[#3b9dff] shadow" : "text-white/55 hover:text-white/80"
            }`}
          >
            {m === "login" ? "Iniciar sesión" : "Crear cuenta"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "register" && (
          <div>
            <label className="label-field" htmlFor="auth-name">Nombre</label>
            <input id="auth-name" name="name" required minLength={2} className="input-field" autoComplete="name" />
          </div>
        )}
        <div>
          <label className="label-field" htmlFor="auth-email">Email</label>
          <input id="auth-email" name="email" type="email" required className="input-field" autoComplete="email" />
        </div>
        <div>
          <label className="label-field" htmlFor="auth-password">Contraseña</label>
          <input
            id="auth-password"
            name="password"
            type="password"
            required
            minLength={8}
            className="input-field"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          {mode === "register" && (
            <p className="mt-1 text-xs text-white/55">Mínimo 8 caracteres.</p>
          )}
        </div>

        {error && <p role="alert" className="rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>}

        <button type="submit" className="btn-primary w-full" disabled={sending}>
          {sending ? "Un momento…" : mode === "login" ? "Entrar" : "Crear mi cuenta"}
        </button>
      </form>

      {mode === "login" && (
        <p className="mt-4 text-center text-sm text-white/55">
          ¿Has olvidado la contraseña?{" "}
          <Link href="/cuenta/recuperar" className="font-semibold text-[#3b9dff] hover:underline">
            Recupérala aquí
          </Link>
        </p>
      )}
    </div>
  );
}
