"use client";

/**
 * Recuperación de contraseña — paso 2: establecer la nueva contraseña.
 * El token llega en la URL (?token=…) desde el enlace del email.
 */
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: fd.get("password") }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo restablecer la contraseña");
        return;
      }
      router.push("/cuenta?restablecida=1");
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  if (!token) {
    return (
      <p className="rounded-xl bg-red-500/15 p-4 text-sm text-red-400">
        Falta el token de restablecimiento. Solicita un enlace nuevo desde{" "}
        <Link href="/cuenta/recuperar" className="font-semibold underline">recuperar contraseña</Link>.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div>
        <label className="label-field" htmlFor="new-pass">Nueva contraseña</label>
        <input id="new-pass" name="password" type="password" required minLength={8} className="input-field" autoComplete="new-password" />
        <p className="mt-1 text-xs text-white/55">Mínimo 8 caracteres.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={sending}>
        {sending ? "Guardando…" : "Guardar nueva contraseña"}
      </button>
    </form>
  );
}

export default function RestablecerPage() {
  return (
    <div className="container-page py-16">
      <div className="card mx-auto w-full max-w-md p-8">
        <h1 className="text-xl font-bold text-white">Nueva contraseña</h1>
        <Suspense>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}
