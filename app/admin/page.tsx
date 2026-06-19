import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";

export const metadata: Metadata = {
  title: "Panel de administración",
  robots: { index: false, follow: false },
};

/**
 * Panel de administración. El control de acceso se hace en el servidor:
 * si no hay sesión con rol ADMIN se redirige a la página de acceso.
 * (Las API de /api/admin/* repiten la comprobación por su cuenta.)
 */
export default async function AdminPage() {
  const admin = await getAdminUser();
  if (!admin) redirect("/cuenta");

  return (
    <div className="container-page py-12">
      <header className="animate-fade-up">
        <span className="badge">Administración</span>
        <h1 className="section-title mt-3">Panel de administración</h1>
        <p className="mt-2 text-white/65">
          Sesión: <span className="font-semibold">{admin.email}</span>
        </p>
      </header>
      <div className="mt-8">
        <AdminPanel />
      </div>
    </div>
  );
}
