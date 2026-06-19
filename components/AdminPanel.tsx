"use client";

/**
 * Panel de administración (solo rol ADMIN).
 *
 * Pestañas:
 *  - Estadísticas: contadores globales y últimas búsquedas.
 *  - Usuarios: cambiar rol y eliminar cuentas.
 *  - Esperas ITV: CRUD de tiempos de espera por ciudad (lo que se muestra
 *    en /itv); admite actualización masiva vía POST /api/admin/wait-times.
 *  - Mercado: CRUD de población/índice de demanda usado en /mercado y
 *    /rentabilidad.
 *  - Configuración: ajustes globales clave-valor (tabla Setting).
 */
import { useCallback, useEffect, useState } from "react";

type Tab = "stats" | "users" | "waits" | "market" | "content" | "settings";

const TABS: { id: Tab; label: string }[] = [
  { id: "stats", label: "Estadísticas" },
  { id: "users", label: "Usuarios" },
  { id: "waits", label: "Esperas ITV" },
  { id: "market", label: "Mercado" },
  { id: "content", label: "Contenido web" },
  { id: "settings", label: "Configuración" },
];

/** Ajustes de contenido editable desde el panel (textos de la portada y marca). */
const CONTENT_KEYS: { key: string; label: string; hint?: string }[] = [
  { key: "site.name", label: "Nombre del sitio" },
  { key: "site.tagline", label: "Descripción corta (footer)" },
  { key: "hero.title", label: "Título principal de la portada" },
  { key: "hero.subtitle", label: "Subtítulo de la portada" },
  { key: "site.contactEmail", label: "Email de contacto público" },
];

interface AdminUser {
  id: string; email: string; name: string; role: string; createdAt: string;
  _count: { calculations: number; vehicles: number; routes: number; favorites: number };
}
interface WaitRow { id: string; city: string; region: string; waitDays: number; saturation: string; source: string }
interface MarketRow { id: string; city: string; province: string; population: number; demandIndex: number }
interface SettingRow { key: string; value: string }
interface Stats {
  counters: Record<string, number>;
  lastSearches: { kind: string; query: string; createdAt: string }[];
}

const SATURATION_STYLES: Record<string, string> = {
  BAJA: "bg-emerald-500/15 text-emerald-400",
  MEDIA: "bg-amber-500/15 text-amber-400",
  ALTA: "bg-red-500/15 text-red-400",
};

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>("stats");
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [waits, setWaits] = useState<WaitRow[]>([]);
  const [market, setMarket] = useState<MarketRow[]>([]);
  const [settings, setSettings] = useState<SettingRow[]>([]);

  const [waitForm, setWaitForm] = useState({ city: "", region: "", waitDays: 15, saturation: "MEDIA" });
  const [marketForm, setMarketForm] = useState({ city: "", province: "", population: 100000, demandIndex: 50 });

  const load = useCallback(async (section: string) => {
    setError(null);
    const res = await fetch(`/api/admin/${section}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Error al cargar");
      return null;
    }
    return data;
  }, []);

  useEffect(() => {
    (async () => {
      if (tab === "stats") setStats(await load("stats"));
      if (tab === "users") setUsers((await load("users"))?.items ?? []);
      if (tab === "waits") setWaits((await load("wait-times"))?.items ?? []);
      if (tab === "market") setMarket((await load("market"))?.items ?? []);
      if (tab === "settings" || tab === "content") setSettings((await load("settings"))?.items ?? []);
    })();
  }, [tab, load]);

  async function api(section: string, method: string, body?: unknown, id?: string) {
    setError(null);
    const url = `/api/admin/${section}${id ? `?id=${encodeURIComponent(id)}` : ""}`;
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Operación fallida");
      return false;
    }
    return true;
  }

  return (
    <div>
      {/* Pestañas */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones de administración">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === t.id ? "bg-[#3b9dff] text-white" : "bg-[#0a1528]/80 text-white/65 shadow-card hover:bg-[#3b9dff]/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/15 p-3 text-sm text-red-400">{error}</p>}

      {/* ---------------- Estadísticas ---------------- */}
      {tab === "stats" && stats && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries({
              users: "Usuarios", calculations: "Cálculos guardados", vehicles: "Vehículos guardados",
              routes: "Rutas guardadas", favorites: "Favoritos", searches: "Búsquedas",
              appointments: "Citas registradas", cities: "Ciudades ITV",
            }).map(([key, label]) => (
              <div key={key} className="card p-5">
                <p className="text-3xl font-extrabold text-[#3b9dff]">{stats.counters[key] ?? 0}</p>
                <p className="mt-1 text-sm text-white/55">{label}</p>
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h3 className="font-bold text-white">Últimas búsquedas de los usuarios</h3>
            <ul className="mt-3 divide-y divide-slate-100 text-sm">
              {stats.lastSearches.map((s, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <span className="truncate text-white/80">{s.query}</span>
                  <span className="badge shrink-0">{s.kind}</span>
                </li>
              ))}
              {stats.lastSearches.length === 0 && <li className="py-2 text-white/45">Aún no hay actividad.</li>}
            </ul>
          </div>
        </div>
      )}

      {/* ---------------- Usuarios ---------------- */}
      {tab === "users" && (
        <div className="card mt-6 overflow-x-auto p-6">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[#3b9dff]/20 text-left text-xs uppercase tracking-wide text-white/45">
                <th className="pb-2">Usuario</th>
                <th className="pb-2">Rol</th>
                <th className="pb-2">Datos guardados</th>
                <th className="pb-2">Alta</th>
                <th className="pb-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5">
                    <p className="font-medium text-white/90">{u.name}</p>
                    <p className="text-xs text-white/45">{u.email}</p>
                  </td>
                  <td className="py-2.5">
                    <select
                      className="rounded-lg border border-[#3b9dff]/20 px-2 py-1 text-sm"
                      value={u.role}
                      onChange={async (e) => {
                        if (await api("users", "PUT", { id: u.id, role: e.target.value })) {
                          setUsers((await load("users"))?.items ?? []);
                        }
                      }}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="py-2.5 text-white/65">
                    {u._count.calculations + u._count.vehicles + u._count.routes + u._count.favorites} elementos
                  </td>
                  <td className="py-2.5 text-white/55">{new Date(u.createdAt).toLocaleDateString("es-ES")}</td>
                  <td className="py-2.5 text-right">
                    <button
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/15"
                      onClick={async () => {
                        if (confirm(`¿Eliminar a ${u.email} y todos sus datos?`) && (await api("users", "DELETE", undefined, u.id))) {
                          setUsers((await load("users"))?.items ?? []);
                        }
                      }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------------- Esperas ITV ---------------- */}
      {tab === "waits" && (
        <div className="mt-6 space-y-6">
          <div className="card p-6">
            <h3 className="font-bold text-white">Añadir o actualizar ciudad</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-5">
              <input className="input-field" placeholder="Ciudad" value={waitForm.city}
                onChange={(e) => setWaitForm((f) => ({ ...f, city: e.target.value }))} />
              <input className="input-field" placeholder="Comunidad autónoma" value={waitForm.region}
                onChange={(e) => setWaitForm((f) => ({ ...f, region: e.target.value }))} />
              <input className="input-field" type="number" min={0} placeholder="Días de espera" value={waitForm.waitDays}
                onChange={(e) => setWaitForm((f) => ({ ...f, waitDays: Number(e.target.value) }))} />
              <select className="input-field" value={waitForm.saturation}
                onChange={(e) => setWaitForm((f) => ({ ...f, saturation: e.target.value }))}>
                <option value="BAJA">Saturación baja</option>
                <option value="MEDIA">Saturación media</option>
                <option value="ALTA">Saturación alta</option>
              </select>
              <button className="btn-primary py-2.5"
                onClick={async () => {
                  if (await api("wait-times", "POST", waitForm)) {
                    setWaits((await load("wait-times"))?.items ?? []);
                    setWaitForm({ city: "", region: "", waitDays: 15, saturation: "MEDIA" });
                  }
                }}>
                Guardar
              </button>
            </div>
            <p className="mt-3 text-xs text-white/55">
              Para actualizaciones automáticas desde una fuente externa: <code className="rounded bg-white/10 px-1">POST /api/admin/wait-times</code> con <code className="rounded bg-white/10 px-1">{"{ items: [{ city, region, waitDays, saturation }] }"}</code>.
            </p>
          </div>
          <div className="card overflow-x-auto p-6">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-[#3b9dff]/20 text-left text-xs uppercase tracking-wide text-white/45">
                  <th className="pb-2">Ciudad</th><th className="pb-2">Comunidad</th>
                  <th className="pb-2">Espera media</th><th className="pb-2">Saturación</th>
                  <th className="pb-2">Origen</th><th className="pb-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {waits.map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 font-medium text-white/90">{w.city}</td>
                    <td className="py-2.5 text-white/65">{w.region}</td>
                    <td className="py-2.5 text-white/90">{w.waitDays} días</td>
                    <td className="py-2.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${SATURATION_STYLES[w.saturation] ?? ""}`}>{w.saturation}</span>
                    </td>
                    <td className="py-2.5 text-xs text-white/45">{w.source}</td>
                    <td className="py-2.5 text-right">
                      <button className="rounded-lg px-2 py-1 text-xs font-semibold text-[#3b9dff] hover:bg-[#3b9dff]/10"
                        onClick={() => setWaitForm({ city: w.city, region: w.region, waitDays: w.waitDays, saturation: w.saturation })}>
                        Editar
                      </button>
                      <button className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-500/15"
                        onClick={async () => {
                          if (await api("wait-times", "DELETE", undefined, w.id)) setWaits((await load("wait-times"))?.items ?? []);
                        }}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- Mercado ---------------- */}
      {tab === "market" && (
        <div className="mt-6 space-y-6">
          <div className="card p-6">
            <h3 className="font-bold text-white">Añadir o actualizar ciudad de mercado</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-5">
              <input className="input-field" placeholder="Ciudad" value={marketForm.city}
                onChange={(e) => setMarketForm((f) => ({ ...f, city: e.target.value }))} />
              <input className="input-field" placeholder="Provincia" value={marketForm.province}
                onChange={(e) => setMarketForm((f) => ({ ...f, province: e.target.value }))} />
              <input className="input-field" type="number" min={0} placeholder="Población" value={marketForm.population}
                onChange={(e) => setMarketForm((f) => ({ ...f, population: Number(e.target.value) }))} />
              <input className="input-field" type="number" min={0} max={100} placeholder="Demanda (0-100)" value={marketForm.demandIndex}
                onChange={(e) => setMarketForm((f) => ({ ...f, demandIndex: Number(e.target.value) }))} />
              <button className="btn-primary py-2.5"
                onClick={async () => {
                  if (await api("market", "POST", marketForm)) {
                    setMarket((await load("market"))?.items ?? []);
                    setMarketForm({ city: "", province: "", population: 100000, demandIndex: 50 });
                  }
                }}>
                Guardar
              </button>
            </div>
          </div>
          <div className="card overflow-x-auto p-6">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-[#3b9dff]/20 text-left text-xs uppercase tracking-wide text-white/45">
                  <th className="pb-2">Ciudad</th><th className="pb-2">Provincia</th>
                  <th className="pb-2">Población</th><th className="pb-2">Índice de demanda</th>
                  <th className="pb-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {market.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 font-medium text-white/90">{m.city}</td>
                    <td className="py-2.5 text-white/65">{m.province}</td>
                    <td className="py-2.5 text-white/65">{m.population.toLocaleString("es-ES")}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-[#3b9dff]/100" style={{ width: `${m.demandIndex}%` }} />
                        </div>
                        <span className="text-xs text-white/55">{m.demandIndex}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-right">
                      <button className="rounded-lg px-2 py-1 text-xs font-semibold text-[#3b9dff] hover:bg-[#3b9dff]/10"
                        onClick={() => setMarketForm({ city: m.city, province: m.province, population: m.population, demandIndex: m.demandIndex })}>
                        Editar
                      </button>
                      <button className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-500/15"
                        onClick={async () => {
                          if (await api("market", "DELETE", undefined, m.id)) setMarket((await load("market"))?.items ?? []);
                        }}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- Contenido web ---------------- */}
      {tab === "content" && (
        <div className="mt-6 space-y-6">
          <div className="card p-6">
            <h3 className="font-bold text-white">Textos de la portada y marca</h3>
            <p className="mt-1 text-sm text-white/55">
              Los cambios se reflejan en la home al recargar. Para colores y artículos del blog, edita los archivos indicados abajo.
            </p>
            <ul className="mt-4 space-y-4">
              {CONTENT_KEYS.map((field) => {
                const row = settings.find((s) => s.key === field.key);
                const value = row?.value ?? "";
                return (
                  <ContentFieldEditor
                    key={field.key}
                    label={field.label}
                    hint={field.hint}
                    keyName={field.key}
                    value={value}
                    onSave={async (v) => {
                      if (await api("settings", "PUT", { key: field.key, value: v })) {
                        setSettings((await load("settings"))?.items ?? []);
                      }
                    }}
                  />
                );
              })}
            </ul>
          </div>
          <div className="card p-6 text-sm text-white/65">
            <h3 className="font-bold text-white">Otros contenidos (archivos del proyecto)</h3>
            <ul className="mt-3 space-y-2 list-disc pl-5">
              <li><code className="rounded bg-white/10 px-1">lib/blogPosts.ts</code> — artículos del blog</li>
              <li><code className="rounded bg-white/10 px-1">lib/config.ts</code> — datos de empresa (dirección, teléfono)</li>
              <li><code className="rounded bg-white/10 px-1">tailwind.config.ts</code> — colores y animaciones</li>
              <li><code className="rounded bg-white/10 px-1">app/page.tsx</code> — secciones estáticas de la portada</li>
            </ul>
          </div>
        </div>
      )}

      {/* ---------------- Configuración ---------------- */}
      {tab === "settings" && (
        <div className="card mt-6 p-6">
          <h3 className="font-bold text-white">Ajustes globales</h3>
          <p className="mt-1 text-xs text-white/55">
            Pares clave-valor usados por la aplicación. Edita el valor y pulsa Guardar.
          </p>
          <ul className="mt-4 space-y-3">
            {settings.map((s) => (
              <SettingEditor
                key={s.key}
                setting={s}
                onSave={async (value) => {
                  if (await api("settings", "PUT", { key: s.key, value })) {
                    setSettings((await load("settings"))?.items ?? []);
                  }
                }}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ContentFieldEditor({
  label,
  hint,
  keyName,
  value,
  onSave,
}: {
  label: string;
  hint?: string;
  keyName: string;
  value: string;
  onSave: (value: string) => Promise<void>;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  const dirty = local !== value;
  return (
    <li className="space-y-1">
      <label className="text-sm font-medium text-white/80">{label}</label>
      {hint && <p className="text-xs text-white/45">{hint}</p>}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <code className="shrink-0 rounded bg-white/10 px-2 py-1 text-xs text-white/55 sm:w-40">{keyName}</code>
        <input className="input-field py-2" value={local} onChange={(e) => setLocal(e.target.value)} />
        <button className="btn-secondary shrink-0 px-4 py-2 text-sm" disabled={!dirty} onClick={() => onSave(local)}>
          Guardar
        </button>
      </div>
    </li>
  );
}

function SettingEditor({ setting, onSave }: { setting: SettingRow; onSave: (value: string) => Promise<void> }) {
  const [value, setValue] = useState(setting.value);
  const dirty = value !== setting.value;
  return (
    <li className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <code className="shrink-0 rounded bg-white/10 px-2 py-1 text-xs text-white/80 sm:w-56">{setting.key}</code>
      <input className="input-field py-2" value={value} onChange={(e) => setValue(e.target.value)} />
      <button className="btn-secondary shrink-0 px-4 py-2 text-sm" disabled={!dirty} onClick={() => onSave(value)}>
        Guardar
      </button>
    </li>
  );
}
