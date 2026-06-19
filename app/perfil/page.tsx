"use client";

/**
 * Panel del usuario: datos de perfil + todo lo guardado en su cuenta
 * (cálculos, vehículos, rutas, favoritos, historial de búsquedas y citas).
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/UserContext";
import { formatEUR } from "@/lib/importCalc";

type TabId = "calculations" | "vehicles" | "routes" | "favorites" | "searches" | "appointments" | "ajustes";

const TABS: { id: TabId; label: string }[] = [
  { id: "calculations", label: "Cálculos" },
  { id: "vehicles", label: "Vehículos" },
  { id: "routes", label: "Rutas" },
  { id: "favorites", label: "Favoritos" },
  { id: "searches", label: "Búsquedas" },
  { id: "appointments", label: "Citas" },
  { id: "ajustes", label: "Mi perfil" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;

export default function PerfilPage() {
  const { user, loading, logout, refresh } = useUser();
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("calculations");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Redirige a /cuenta si no hay sesión.
  useEffect(() => {
    if (!loading && !user) router.replace("/cuenta");
  }, [loading, user, router]);

  const load = useCallback(async (t: TabId) => {
    if (t === "ajustes") return;
    setBusy(true);
    try {
      const res = await fetch(`/api/saved/${t}`);
      const data = await res.json();
      setItems(res.ok ? data.items : []);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (user) load(tab);
  }, [user, tab, load]);

  async function remove(id: string) {
    await fetch(`/api/saved/${tab}?id=${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileMsg(null);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string> = { name: String(fd.get("name") ?? "") };
    const newPassword = String(fd.get("newPassword") ?? "");
    if (newPassword) {
      payload.currentPassword = String(fd.get("currentPassword") ?? "");
      payload.newPassword = newPassword;
    }
    const res = await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setProfileMsg(res.ok ? "Perfil actualizado correctamente." : data.error ?? "Error al guardar");
    if (res.ok) refresh(); // actualiza el nombre mostrado en la barra de navegación
  }

  if (loading || !user) {
    return <div className="container-page py-24 text-center text-white/55">Cargando tu cuenta…</div>;
  }

  return (
    <div className="container-page py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 animate-fade-up">
        <div>
          <span className="badge">Tu cuenta</span>
          <h1 className="section-title mt-2">Hola, {user.name}</h1>
          <p className="mt-1 text-white/65">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn-secondary">Panel de administración</Link>
          )}
          <button className="btn-secondary" onClick={async () => { await logout(); router.push("/"); }}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* Pestañas */}
      <div className="mt-8 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id ? "bg-[#3b9dff] text-white" : "bg-[#0a1528]/80 text-white/65 shadow-card hover:text-[#3b9dff]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "ajustes" ? (
          <form onSubmit={saveProfile} className="card max-w-lg space-y-4 p-8">
            <h2 className="text-lg font-bold text-white">Datos del perfil</h2>
            <div>
              <label className="label-field" htmlFor="p-name">Nombre</label>
              <input id="p-name" name="name" defaultValue={user.name} required minLength={2} className="input-field" />
            </div>
            <hr className="border-[#3b9dff]/15" />
            <h3 className="font-semibold text-white/90">Cambiar contraseña (opcional)</h3>
            <div>
              <label className="label-field" htmlFor="p-cur">Contraseña actual</label>
              <input id="p-cur" name="currentPassword" type="password" className="input-field" autoComplete="current-password" />
            </div>
            <div>
              <label className="label-field" htmlFor="p-new">Nueva contraseña</label>
              <input id="p-new" name="newPassword" type="password" minLength={8} className="input-field" autoComplete="new-password" />
            </div>
            {profileMsg && <p className="rounded-xl bg-[#3b9dff]/10 p-3 text-sm text-brand-800">{profileMsg}</p>}
            <button type="submit" className="btn-primary">Guardar cambios</button>
          </form>
        ) : busy ? (
          <p className="text-white/55">Cargando…</p>
        ) : items.length === 0 ? (
          <div className="card p-10 text-center text-white/55">
            Aún no tienes nada guardado en esta sección.
            <p className="mt-2 text-sm">
              Usa los botones «Guardar» de la <Link href="/importar" className="font-semibold text-[#3b9dff]">calculadora</Link>,{" "}
              el <Link href="/ruta" className="font-semibold text-[#3b9dff]">planificador</Link> o la{" "}
              <Link href="/itv" className="font-semibold text-[#3b9dff]">sección ITV</Link>.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.id} className="card flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{itemTitle(tab, item)}</p>
                  <p className="mt-1 text-sm text-white/65">{itemSubtitle(tab, item)}</p>
                  <p className="mt-1 text-xs text-white/45">
                    {new Date(item.createdAt).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <button
                  onClick={() => remove(item.id)}
                  className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/15"
                  aria-label="Eliminar"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Título de cada tarjeta según el tipo de dato. */
function itemTitle(tab: TabId, item: Item): string {
  switch (tab) {
    case "calculations": return item.title;
    case "vehicles": return item.title;
    case "routes": return `${item.fromName} → ${item.toName}`;
    case "favorites": return item.label;
    case "searches": return item.query;
    case "appointments": return `${item.city} (${item.region})`;
    default: return "";
  }
}

/** Línea secundaria de cada tarjeta. */
function itemSubtitle(tab: TabId, item: Item): string {
  try {
    switch (tab) {
      case "calculations": {
        const r = JSON.parse(item.resultJson);
        return `Coste total: ${formatEUR(r.grandTotal)}`;
      }
      case "vehicles": {
        const v = JSON.parse(item.dataJson);
        return [v.price ? formatEUR(v.price) : null, v.firstRegYear, v.mileageKm ? `${v.mileageKm.toLocaleString("es-ES")} km` : null]
          .filter(Boolean)
          .join(" · ");
      }
      case "routes": {
        const d = JSON.parse(item.dataJson);
        return `${Math.round(d.distanceKm)} km · coste estimado ${formatEUR(d.totalCost ?? 0)}`;
      }
      case "favorites": return item.kind;
      case "searches": return item.kind;
      case "appointments": return item.notes ?? "";
      default: return "";
    }
  } catch {
    return "";
  }
}
