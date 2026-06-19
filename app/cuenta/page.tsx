import type { Metadata } from "next";
import AuthForms from "@/components/AuthForms";

export const metadata: Metadata = {
  title: "Tu cuenta — Acceso y registro",
  description: "Crea tu cuenta gratuita o inicia sesión para guardar cálculos, vehículos, rutas y citas ITV.",
  alternates: { canonical: "/cuenta" },
  robots: { index: false },
};

export default async function CuentaPage({
  searchParams,
}: {
  searchParams: Promise<{ restablecida?: string }>;
}) {
  const { restablecida } = await searchParams;
  return (
    <div className="container-page py-16">
      <header className="mx-auto max-w-md text-center animate-fade-up">
        <span className="badge">Tu cuenta</span>
        <h1 className="section-title mt-3">Accede a ImportaCoche</h1>
        <p className="mt-3 text-white/65">
          Guarda tus cálculos, vehículos analizados, rutas y citas. Todo asociado a tu cuenta.
        </p>
        {restablecida === "1" && (
          <p className="mt-4 rounded-xl bg-emerald-500/15 p-3 text-sm font-medium text-emerald-300">
            Contraseña restablecida correctamente. Ya puedes iniciar sesión.
          </p>
        )}
      </header>
      <div className="mt-8">
        <AuthForms />
      </div>
    </div>
  );
}
